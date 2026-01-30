import { useState, MouseEvent, ChangeEvent } from 'react';
import { Grid } from '@mui/material';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/slices';
import { Modal, Switch, Select, UploadFile, TreeView } from '@/components';
import { getDefaultOrganization, isSubmitButtonDisabled } from '@/utils/helpers';
import { FolderType, OrganizationType, TreeNode } from '@/utils/types';

type AddFilesModalPropsType = {
	open: boolean;
	title: string;
	loading?: boolean;
	folders: FolderType[];
	actionBtnTitle: string;
	handleClose: () => void;
	validateData?: () => boolean;
	isLoadingOrganizations?: boolean;
	organizationsOptions: OrganizationType[];
	organizationsTree: TreeNode[];
	handleCreateFiles: (filesData: Record<string, any>, resetForm: () => void) => void;
};

const InitialCreateFilesState = {
	pii: true,
	selectedFolder: '',
	entities: [] as string[],
	files: [] as File[],
};

export const AddFilesModal = (props: AddFilesModalPropsType) => {
	const {
		open,
		title,
		actionBtnTitle,
		folders,
		loading,
		handleClose,
		handleCreateFiles,
		organizationsOptions,
		organizationsTree,
		isLoadingOrganizations,
	} = props;
	const { data: user } = useSelector((state: RootState) => state.me);
	const [isTreeViewOpen, setIsTreeViewOpen] = useState<boolean>(false);
	const [treeViewAnchorEl, setTreeViewAnchorEl] = useState<null>(null);
	const userOrganization = getDefaultOrganization(user as Record<string, any>);

	const validationSchema = Yup.object({
		pii: Yup.boolean(),
		folder: Yup.object().notRequired(),
		entities: user?.isSuperAdmin
			? Yup.array()
			: Yup.array()
					.required('Entity is required')
					.min(1, 'Entity should have at least 1 element'),
		files: Yup.array().min(1, 'Please choose a file'),
	});

	const formik = useFormik({
		initialValues: user?.isSuperAdmin
			? InitialCreateFilesState
			: { ...InitialCreateFilesState, entities: [userOrganization.id] },
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: (values, { resetForm }) => {
			const filesData = {
				files: values.files,
				pii: values.pii,
				selectedFolder: values.selectedFolder,
				organizations: values.entities,
			};
			handleCreateFiles(filesData, resetForm);
		},
	});

	const handleSelectFiles = (filesData: Record<string, any>) => {
		formik.setFieldValue('files', [...formik.values.files, ...filesData.files]);
	};

	const handleCloseModal = () => {
		formik.resetForm();
		handleClose();
	};

	const handleResetTree = () => {
		formik.setFieldValue('entities', []);
	};

	const handleCloseTreeView = () => {
		setIsTreeViewOpen(false);
		setTreeViewAnchorEl(null);
	};

	const handleClickTreeView = (event: MouseEvent<HTMLElement>) => {
		setIsTreeViewOpen(true);
		setTreeViewAnchorEl(event.currentTarget as any);
	};

	const handleChangeFilters = (
		event: ChangeEvent<HTMLInputElement>,
		chip: string,
		selectedNodes?: string[],
	) => {
		formik.setFieldValue('entities', selectedNodes || []);
	};

	const removeSelectedTreeValue = (organizationId: string) => {
		const updatedFormikEntities = formik.values.entities.filter(
			(id, i) => id !== organizationId,
		);
		formik.setFieldValue('entities', updatedFormikEntities);
	};

	return (
		<Modal
			open={open}
			title={title}
			loading={loading}
			handleClose={handleCloseModal}
			actionBtnTitle={actionBtnTitle}
			actionHandler={formik.handleSubmit}
			disabledBtn={isSubmitButtonDisabled(formik.touched, formik.errors)}
		>
			<Grid container spacing={3}>
				<Grid item xs={12}>
					<UploadFile
						required
						name="files"
						label="Files"
						loading={loading}
						allowedImage={false}
						handleFiles={handleSelectFiles}
						files={formik.values.files}
						onChange={formik.handleChange}
						secondaryText="Maximum file size: 20mb"
						helperText={formik.touched.files && formik.errors.files}
						error={formik.touched.files && Boolean(formik.errors.files)}
					/>
				</Grid>
				{user?.isSuperAdmin && (
					<Grid item xs={12}>
						<Switch
							name="pii"
							label="Private"
							onChange={formik.handleChange}
							checked={formik.values.pii}
						/>
					</Grid>
				)}
				<Grid item xs={12}>
					<Select
						label="Folder"
						name="selectedFolder"
						options={folders || []}
						placeholder="Select Folder"
						onChange={formik.handleChange}
						value={formik.values.selectedFolder}
					/>
				</Grid>

				<Grid item xs={12}>
					<TreeView
						width={552}
						searchField={true}
						chip={'entities'}
						resetText="Reset Entities"
						open={isTreeViewOpen}
						data={organizationsTree}
						handleChange={handleChangeFilters}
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
						selectedNodes={formik.values.entities}
						selectBox
						options={organizationsOptions}
						handleReset={handleResetTree}
						removeSelectedTreeValue={removeSelectedTreeValue}
						placeholderText="Entities"
						errorText={
							(!user?.isSuperAdmin &&
								formik.touched.entities &&
								formik.errors.entities &&
								'Entity is required') ||
							''
						}
						inputLabel="Entities"
						required={!user?.isSuperAdmin}
						handleClickTreeView={handleClickTreeView}
					/>
				</Grid>
			</Grid>
		</Modal>
	);
};
