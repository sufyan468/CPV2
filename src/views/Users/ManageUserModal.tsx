import * as Yup from 'yup';
import { filter, isEmpty, xor } from 'lodash';
import { useFormik, FieldArray, FormikProvider, FormikErrors } from 'formik';
import React, { ChangeEvent, useState, useEffect, useCallback } from 'react';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import { Grid, Avatar, Typography, IconButton, CircularProgress } from '@mui/material';
import {
	optimizeProfileImg,
	isSubmitButtonDisabled,
	sortOrganizations,
} from '@/utils/helpers';
import { useUserService } from '@/store/services/user.service';
import {
	FormikUserOrganizationRoleType,
	OrganizationType,
	RoleType,
	TreeNode,
	UserOrganizationRole,
	UserType,
} from '@/utils/types';
import uploadFileToFilestack from '@/store/services/filestack.service';
import { FILE_MAX_SIZE, PHONE_NUMBER_REGEX, URL_REGEX } from '@/utils/constants';
import {
	Modal,
	Button,
	Autocomplete,
	TextField,
	PhoneNumberInput,
	Switch,
} from '@/components';
import { useOrganizationService } from '@/store/services/organization.service';
import { TreeView } from '@/components/TreeView';

const initialUserValues = {
	email: '',
	userName: '',
	userTitle: '',
	phoneNumber: '',
	linkedInUrl: '',
	accounts: false,
	isSuperAdmin: false,
	userOrganizationRoles: [],
};

type ManageUserModalPropsType = {
	open: boolean;
	fileInputRef: any;
	getUsers: (selectedFilterValues: Record<string, any>) => Promise<void>;
	user: UserType | null;
	handleClose: () => void;
	selectedImage: string | null;
	handleClickImage: () => void;
	handleImageRemove: () => void;
	roles: Pick<RoleType, 'id' | 'name' | 'levels'>[];
	handleImageChange: (_event: React.ChangeEvent<HTMLInputElement>) => void;
	selectedFilterValues: Record<string, any>;
};

const ManageUserModal: React.FC<ManageUserModalPropsType> = ({
	fileInputRef,
	getUsers,
	open,
	roles,
	user,
	selectedImage,
	handleClose,
	handleClickImage,
	handleImageChange,
	handleImageRemove,
	selectedFilterValues,
}: ManageUserModalPropsType) => {
	const [progress, setProgress] = useState(0);
	const [pictureUrl, setPictureUrl] = useState('');
	const [treeViewAnchorEl, setTreeViewAnchorEl] = useState<null>(null);
	const [isTreeViewOpen, setIsTreeViewOpen] = useState<boolean>(false);
	const [isUploading, setIsUploading] = useState(false);
	const [expandedTreeNodes, setExpandedTreeNodes] = useState<string[]>([]);
	const [organizations, setOrganizations] = useState<OrganizationType[]>([]);
	const [organizationsTree, setOrganizationsTree] = useState<TreeNode[]>([]);
	const [selectedTreeValues, setSelectedTreeValues] = useState<string[]>([]);
	const { createUser, updateUser, isLoadingUsers } = useUserService();
	const { getOrganizationsTree, searchOrganizations, isLoadingOrganizations } =
		useOrganizationService();

	const handleClickTreeView = (event: React.MouseEvent<HTMLElement>) => {
		setIsTreeViewOpen(true);
		setTreeViewAnchorEl(event.currentTarget as any);
	};

	const handleCloseTreeView = () => {
		setIsTreeViewOpen(false);
		setTreeViewAnchorEl(null);
	};

	useEffect(() => {
		setPictureUrl(
			selectedImage ? selectedImage : user?.pictureUrl ? user.pictureUrl : '',
		);
	}, [user, selectedImage]);

	const validationSchema = Yup.object({
		userName: Yup.string().required('User name is required'),
		userTitle: Yup.string().required('Title is required'),
		email: Yup.string().email('Invalid email').required('Please enter your email'),
		phoneNumber: Yup.string()
			.matches(PHONE_NUMBER_REGEX, 'Invalid phone number format')
			.notRequired(),
		linkedInUrl: Yup.string()
			.matches(URL_REGEX, 'Please enter a correct URL')
			.notRequired(),
		isSuperAdmin: Yup.boolean().notRequired(),
		userOrganizationRoles: Yup.array().of(
			Yup.object().shape({
				role: Yup.object().when('isSuperAdmin', {
					is: (value: boolean) => [true].includes(value),
					then: (schema) => schema.notRequired(),
					otherwise: (schema) => schema.required('Role is required'),
				}),
			}),
		),
		accounts: Yup.string().when('isSuperAdmin', {
			is: (value: boolean) => [true].includes(value),
			then: (schema) => schema.notRequired(),
			otherwise: (schema) => schema.required('Account is required'),
		}),
	});

	const formik = useFormik({
		initialValues: isEmpty(user)
			? initialUserValues
			: {
					userName: user.userName,
					userTitle: user.title,
					email: user.email,
					phoneNumber: user.phoneNumber,
					url: user.pictureUrl,
					linkedInUrl: user.linkedInUrl,
					accounts: !!user.userOrganizationRoles.length,
					isSuperAdmin: user.isSuperAdmin,
					userOrganizationRoles: user.userOrganizationRoles,
			  },
		validationSchema: validationSchema,
		enableReinitialize: true,
		onSubmit: async (values, { resetForm }) => {
			const data = {
				userName: values.userName.trim(),
				email: values.email.toLowerCase(),
				phoneNumber: values.phoneNumber,
				linkedInUrl: values.linkedInUrl?.trim(),
				title: values.userTitle.trim(),
				invitationStatus: isEmpty(user) ? 'invited' : user.invitationStatus,
				pictureUrl: pictureUrl?.trim(),
				isActive: true,
				user_type: values.isSuperAdmin ? '' : 'lp',
				isSuperAdmin: values.isSuperAdmin,
				userOrganizationRoles: values.isSuperAdmin ? [] : values.userOrganizationRoles,
			};

			if (values.isSuperAdmin || values.userOrganizationRoles.length) {
				const result = isEmpty(user)
					? await createUser(data)
					: await updateUser(user.id, data);
				if (result) {
					resetForm();
					handleClose();
					//TODO: Need to bring in the states of the ManageUser from the parent component.
					//A component should do all the things with in itself. It should not be dependent on the parent component.
					//For now this can work but we need to refactor this.
					getUsers(selectedFilterValues);
					handleResetTree();
				}
			}
		},
	});

	const isAccountFieldValid = formik.values.userOrganizationRoles.length !== 0;
	const handleFileInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
		setIsUploading(true);
		handleImageChange(event);
		try {
			const file = event.target.files?.[0];
			if (!file) {
				throw new Error('No file selected');
			}
			await uploadFileToFilestack({
				file,
				onSuccess: (url: string) => {
					//TODO need to show notification when integration with complete user module
					// console.log(`File uploaded to Filestack: ${url}`);
					setPictureUrl(url);
				},
				onError: (error: Error) => {
					throw error;
				},
				progress: (progress: number) => {
					setProgress(progress);
				},
				maxSize: FILE_MAX_SIZE,
			});
		} finally {
			setIsUploading(false);
		}
	};

	const handleCloseModal = () => {
		handleClose();
		formik.resetForm();
		handleResetTree();
	};

	const addAccounts = (
		selectedNodes: string[],
		organizationId: string,
		insertFormik: <X = any>(index: number, value: X) => void,
	) => {
		const org = getSelectedAccountById(organizationId, selectedNodes);
		const userOrganizationRole = {
			organization: {
				id: org?.id,
				name: org?.name,
				level: org?.level,
			} as OrganizationType,
			role: null,
		};

		const sortedUserOrganizationRoles = sortOrganizations([
			...formik.values.userOrganizationRoles,
			userOrganizationRole,
		] as UserOrganizationRole[]);

		insertFormik(
			sortedUserOrganizationRoles.findIndex(
				(org) => org!.organization!.id === userOrganizationRole.organization.id,
			),
			userOrganizationRole,
		);
	};

	const handleChangeTreeView = (
		event: ChangeEvent<HTMLInputElement>,
		selectedNodes: string[] = [],
		pushFormik: <X = any>(index: number, value: X) => void,
	) => {
		const { id: organizationId } = event.target;
		if (!selectedTreeValues?.length) {
			addAccounts(selectedNodes, organizationId, pushFormik);
			formik.setFieldValue('accounts', true);
		} else if (selectedTreeValues?.length < selectedNodes.length) {
			const idsToAdd = xor(selectedNodes, selectedTreeValues);
			idsToAdd.forEach((id) => {
				addAccounts(selectedNodes, id, pushFormik);
			});
		} else if (!selectedNodes?.length) {
			formik.setFieldValue('userOrganizationRoles', []);
			formik.setFieldValue('accounts', false);
		} else {
			const idsToDelete = xor(selectedNodes, selectedTreeValues);
			const newOrganizationRoles = filter(formik.values.userOrganizationRoles, (item) => {
				return !idsToDelete.includes(item.organization.id);
			});
			formik.setFieldValue('userOrganizationRoles', newOrganizationRoles);
		}

		setExpandedTreeNodes([...expandedTreeNodes, organizationId]);
		setSelectedTreeValues([...selectedNodes]);
	};

	const getOrganizationsCallback = useCallback(async () => {
		const organizationsTree = await getOrganizationsTree({ showFunds: false });
		const organizations = await searchOrganizations({});
		setOrganizationsTree(organizationsTree);
		setOrganizations(organizations);
	}, [getOrganizationsTree, searchOrganizations]);

	const handleResetTree = () => {
		formik.setFieldValue('userOrganizationRoles', []);
		formik.setFieldValue('accounts', false);
		setSelectedTreeValues([]);
	};

	const getSelectedAccountById = (id: string, selectedNodes?: string[]) => {
		const filteredOrganizations = filter(organizations, (obj: OrganizationType) => {
			return selectedNodes?.includes(obj.id);
		}) as OrganizationType[];

		return filteredOrganizations.find((account) => {
			return id === account.id;
		});
	};

	const removeSelectedTreeValue = (
		organizationId: string,
		removeInFormik: <X = any>(index: number) => X | undefined,
	) => {
		const index = selectedTreeValues.indexOf(organizationId);
		const filteredTreeValues = [...selectedTreeValues];
		filteredTreeValues.splice(index, 1);

		setSelectedTreeValues && setSelectedTreeValues([...filteredTreeValues]);
		removeInFormik(index);
		if (!index) {
			formik.setFieldValue('accounts', false);
		}
	};

	useEffect(() => {
		if (!isEmpty(user)) {
			const selectedOrgIds = user.userOrganizationRoles.map((org) => {
				return org.organization.id;
			});
			setSelectedTreeValues([...(selectedOrgIds as string[])]);
		}
	}, [user]);

	useEffect(() => {
		if (!organizationsTree.length) {
			getOrganizationsCallback();
		}
	}, [organizationsTree.length, getOrganizationsCallback]);

	return (
		<Modal
			open={open}
			title={'Manage User'}
			loading={isLoadingUsers}
			actionBtnTitle={'Save User'}
			handleClose={handleCloseModal}
			actionHandler={formik.handleSubmit}
			disabledBtn={isSubmitButtonDisabled(formik.touched, formik.errors) || isUploading}
		>
			<Grid container spacing={2}>
				<Grid item xs={12} container gap={1} direction="column" alignItems="center">
					<input
						type="file"
						accept="image/*"
						onChange={handleFileInputChange}
						disabled={isUploading}
						ref={fileInputRef}
						style={{ display: 'none' }}
					/>
					{isUploading && <CircularProgress variant="determinate" value={progress} />}
					<Avatar
						sx={{
							width: 150,
							height: 150,
							margin: 'auto',
							position: 'relative',
							overflow: !pictureUrl ? 'unset' : 'hidden',
						}}
						alt="image"
						src={optimizeProfileImg(pictureUrl)}
					>
						<IconButton
							onClick={handleClickImage}
							sx={{
								position: 'absolute',
								backgroundColor: ({ palette }) => palette.primary.main,
								'&:hover': {
									backgroundColor: ({ palette }) => palette.primary.main,
								},
								color: '#fff',
								top: 0,
								right: 6,
							}}
						>
							<CameraAltIcon />
						</IconButton>
						{user?.userName[0].toUpperCase()}
					</Avatar>
					<Typography color="textSecondary" fontSize="12px">
						Allowed *.jpeg, *.jpg, *.png, *.gif
					</Typography>
					{pictureUrl && (
						<Button
							text="Remove Photo"
							variant="outlined"
							color="error"
							onClick={() => {
								handleImageRemove();
								setPictureUrl('');
							}}
						/>
					)}
				</Grid>
				<Grid item xs={12} md={6}>
					<TextField
						required
						type="text"
						id="userName"
						name="userName"
						label="User Name"
						placeholder="User Name"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.userName}
						error={formik.touched.userName && Boolean(formik.errors.userName)}
						helperText={formik.touched.userName && formik.errors.userName}
					/>
				</Grid>
				<Grid item xs={12} md={6}>
					<TextField
						required
						type="text"
						id="userTitle"
						name="userTitle"
						label="User Title"
						placeholder="User Title"
						value={formik.values.userTitle}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						error={formik.touched.userTitle && Boolean(formik.errors.userTitle)}
						helperText={formik.touched.userTitle && formik.errors.userTitle}
					/>
				</Grid>
				<Grid item xs={12} md={6}>
					<TextField
						required
						type="text"
						id="email"
						name="email"
						label="User Email"
						placeholder="User Email"
						value={formik.values.email}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						error={formik.touched.email && Boolean(formik.errors.email)}
						helperText={formik.touched.email && formik.errors.email}
					/>
				</Grid>
				<Grid item xs={12} md={6}>
					<TextField
						type="text"
						id="phoneNumber"
						name="phoneNumber"
						label="User Phone Number"
						placeholder="User Phone Number"
						onChange={(e) => {
							formik.handleChange(e);
							// Reset phone number validation after user clears the field
							!e.target.value.match(/\d/) && formik.setFieldValue('phoneNumber', '');
						}}
						onBlur={formik.handleBlur}
						value={formik.values.phoneNumber}
						error={formik.touched.phoneNumber && Boolean(formik.errors.phoneNumber)}
						helperText={formik.touched.phoneNumber && formik.errors.phoneNumber}
						InputProps={{
							inputComponent: PhoneNumberInput,
						}}
					/>
				</Grid>
				<Grid item xs={12} md={12}>
					<TextField
						type="text"
						id="linkedInUrl"
						name="linkedInUrl"
						label="LinkedIn URL"
						placeholder="LinkedIn URL"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.linkedInUrl}
						error={formik.touched.linkedInUrl && Boolean(formik.errors.linkedInUrl)}
						helperText={formik.touched.linkedInUrl && formik.errors.linkedInUrl}
					/>
				</Grid>
				<Grid item xs={12}>
					<Switch
						name="isSuperAdmin"
						label="Super Admin"
						onChange={formik.handleChange}
						checked={formik.values.isSuperAdmin}
					/>
				</Grid>
				{!formik.values.isSuperAdmin && (
					<FormikProvider value={formik}>
						<FieldArray
							validateOnChange={false}
							name="userOrganizationRoles"
							render={({ insert, remove }) => {
								return (
									<Grid container sx={{ margin: '10px 0px 0px 18px' }}>
										<Grid item xs={12}>
											<TreeView
												width={552}
												searchField={true}
												chip={'organization'}
												open={isTreeViewOpen}
												handleReset={handleResetTree}
												data={organizationsTree}
												handleChange={(
													event: ChangeEvent<HTMLInputElement>,
													_chip: string,
													selectedNodes?: string[],
												) => handleChangeTreeView(event, selectedNodes, insert)}
												anchorEl={treeViewAnchorEl}
												loading={isLoadingOrganizations}
												handleClose={handleCloseTreeView}
												anchorOrigin={{
													vertical: 'top',
													horizontal: 'center',
												}}
												transformOrigin={{
													vertical: 'bottom',
													horizontal: 'center',
												}}
												selectedNodes={selectedTreeValues}
												selectBox
												placeholderText="Search and select Accounts"
												errorText={
													(formik.touched.accounts &&
														!isAccountFieldValid &&
														'Account is required') ||
													''
												}
												inputLabel="Accounts"
												required={formik.values.isSuperAdmin ? false : true}
												handleClickTreeView={handleClickTreeView}
												options={organizations}
												removeSelectedTreeValue={(orgId: string) =>
													removeSelectedTreeValue(orgId, remove)
												}
											/>
										</Grid>

										{isAccountFieldValid && (
											<Grid item xs={12}>
												<Grid
													container
													direction="column"
													gap={2}
													sx={{
														margin: '10px 0px',
														height: '300px',
														overflowY: 'scroll',
														flexWrap: 'nowrap',
													}}
												>
													{formik.values.userOrganizationRoles.map(
														(userOrganizationRole: UserOrganizationRole, index) => {
															return (
																<Grid
																	container
																	spacing={2}
																	key={`userOrganizationRole-${index}`}
																>
																	<Grid item xs={6}>
																		<TextField
																			value={userOrganizationRole.organization.name}
																			label={'Account'}
																			required={formik.values.isSuperAdmin ? false : true}
																			disabled={true}
																		/>
																	</Grid>

																	<Grid item xs={6}>
																		<Autocomplete
																			required
																			label="Role"
																			id={`role-${index}`}
																			name={`userOrganizationRoles[${index}].role`}
																			placeholder="Role"
																			onBlur={formik.handleBlur}
																			value={userOrganizationRole.role}
																			onChange={formik.handleChange}
																			helperText={
																				formik.touched.userOrganizationRoles?.[index]
																					?.role &&
																				(
																					formik.errors
																						.userOrganizationRoles as FormikErrors<
																						FormikUserOrganizationRoleType[]
																					>
																				)?.[index]?.role &&
																				'Role is Required'
																			}
																			error={Boolean(
																				formik.touched.userOrganizationRoles?.[index]
																					?.role &&
																					(
																						formik.errors
																							.userOrganizationRoles as FormikErrors<
																							FormikUserOrganizationRoleType[]
																						>
																					)?.[index]?.role,
																			)}
																			options={roles.filter((role) =>
																				role.levels.includes(
																					userOrganizationRole.organization.level || '',
																				),
																			)}
																		/>
																	</Grid>
																</Grid>
															);
														},
													)}
												</Grid>
											</Grid>
										)}
									</Grid>
								);
							}}
						/>
					</FormikProvider>
				)}
			</Grid>
		</Modal>
	);
};

export default ManageUserModal;
