import React, { ChangeEvent, useState, MouseEvent } from 'react';
import { Grid } from '@mui/material';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { useSelector } from 'react-redux';
import { Modal, Select, Switch, TextField, TreeView } from '@/components';
import { RootState } from '@/store/slices';
import { getDefaultOrganization, isSubmitButtonDisabled } from '@/utils/helpers';
import {
	FileType,
	FolderType,
	OrganizationType,
	TreeNode,
	UpdateFileType,
} from '@/utils/types';

type ManageFileModalPropsType = {
	open: boolean;
	title: string;
	folders: FolderType[];
	actionBtnTitle: string;
	selectedFile?: FileType | null;
	selectedFolder?: FolderType | null;
	handleClose: () => void;
	validateData?: () => boolean;
	isLoadingOrganizations?: boolean;
	organizationsOptions: OrganizationType[];
	organizationsTree: TreeNode[];
	handleUpdateFile: (fileData: UpdateFileType, resetForm: () => void) => void;
};

const InitialUpdateFileState = {
	name: '',
	pii: true,
	folder: '',
	entities: [] as OrganizationType[],
};

export const ManageFileModal = (props: ManageFileModalPropsType) => {
	const {
		open,
		title,
		actionBtnTitle,
		selectedFile,
		selectedFolder,
		folders,
		handleUpdateFile,
		handleClose,
		isLoadingOrganizations,
		organizationsTree,
		organizationsOptions,
	} = props;

	const { data: user } = useSelector((state: RootState) => state.me);
	const userOrganization = getDefaultOrganization(user as Record<string, any>);
	const [isTreeViewOpen, setIsTreeViewOpen] = useState<boolean>(false);
	const [treeViewAnchorEl, setTreeViewAnchorEl] = useState<null>(null);

	const validationSchema = Yup.object({
		name: Yup.string().required('File name is required'),
		pii: Yup.boolean(),
		folder: Yup.string().notRequired(),
		entities: user?.isSuperAdmin
			? Yup.array()
			: Yup.array()
					.required('Entity is required')
					.min(1, 'Entity should have at least 1 element'),
	});

	const formik = useFormik({
		initialValues: selectedFile
			? {
					name: selectedFile.name,
					folder: selectedFolder ? selectedFolder.id : '',
					pii: selectedFile.pii,
					entities:
						selectedFile.organizations && selectedFile.organizations.length > 0
							? selectedFile.organizations.map((organization) => organization.id)
							: !user?.isSuperAdmin
							  ? [userOrganization?.id]
							  : [],
			  }
			: InitialUpdateFileState,
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: (values, { resetForm }) => {
			const fileData = {
				folder: { id: values.folder || null },
				name: values.name,
				pii: values.pii,
				organizations: values.entities as string[],
			};
			handleUpdateFile(fileData, resetForm);
		},
	});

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
			handleClose={handleCloseModal}
			actionBtnTitle={actionBtnTitle}
			actionHandler={formik.handleSubmit}
			disabledBtn={isSubmitButtonDisabled(formik.touched, formik.errors)}
		>
			<Grid container spacing={3}>
				<Grid item xs={12}>
					<TextField
						name="name"
						label="File Name"
						placeholder="Name"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.name}
						helperText={formik.touched.name && formik.errors.name}
						error={formik.touched.name && Boolean(formik.errors.name)}
						required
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
						name="folder"
						options={folders || []}
						placeholder="Select Folder"
						onChange={formik.handleChange}
						value={formik.values.folder}
					/>
				</Grid>
				<Grid item xs={12}>
					<TreeView
						width={552}
						searchField={true}
						chip={'entities'}
						resetText="Reset Entities"
						open={isTreeViewOpen}
						handleReset={handleResetTree}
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
