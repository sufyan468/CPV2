import React, { ChangeEvent, useState } from 'react';
import * as Yup from 'yup';
import { useSelector } from 'react-redux';
import { useFormik } from 'formik';
import { Grid } from '@mui/material';
import { TextField, Modal, TreeView } from '@/components';
import { RootState } from '@/store/slices';
import { useOrganizationService } from '@/store/services/organization.service';
import { getDefaultOrganization, isSubmitButtonDisabled } from '@/utils/helpers';
import {
	CreateFolderType,
	FolderType,
	OrganizationType,
	TreeNode,
	UserType,
} from '@/utils/types';

type ManageFolderModalPropsType = {
	open: boolean;
	title: string;
	actionBtnTitle: string;
	handleClose: () => void;
	selectedFolder: FolderType | null;
	isLoadingOrganizations?: boolean;
	organizationsOptions: OrganizationType[];
	organizationsTree: TreeNode[];
	handleCreateFolder: (payload: CreateFolderType, resetForm: () => void) => void;
	handleUpdateFolder: (
		id: string,
		payload: CreateFolderType,
		resetForm: () => void,
	) => void;
};

const initialFolderState = {
	name: '',
	entities: [] as string[],
};

export const ManageFolderModal = (props: ManageFolderModalPropsType) => {
	const {
		title,
		open,
		selectedFolder,
		actionBtnTitle,
		handleClose,
		handleCreateFolder,
		handleUpdateFolder,
		organizationsOptions,
		organizationsTree,
	} = props;
	const { data: user } = useSelector((state: RootState) => state.me);
	const [isTreeViewOpen, setIsTreeViewOpen] = useState<boolean>(false);
	const [treeViewAnchorEl, setTreeViewAnchorEl] = useState<null>(null);

	const userOrganization = getDefaultOrganization(user as UserType);
	const { isLoadingOrganizations } = useOrganizationService();

	const validationSchema = Yup.object({
		name: Yup.string().required('Folder name is required'),
		entities: user?.isSuperAdmin
			? Yup.array()
			: Yup.array()
					.required('Entity is required')
					.min(1, 'Entity should have at least 1 element'),
	});

	const formik = useFormik({
		initialValues: selectedFolder
			? {
					...initialFolderState,
					name: selectedFolder.name,
					entities:
						selectedFolder.organizations?.map((organization) => organization.id) || [],
			  }
			: !user?.isSuperAdmin
			  ? {
						...initialFolderState,
						entities: [userOrganization.id] || [],
			    }
			  : initialFolderState,
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: async (values, { resetForm }) => {
			const folderData = {
				name: values.name.trim(),
				organizations: values.entities as unknown as string[],
			};
			if (selectedFolder) {
				await handleUpdateFolder(selectedFolder.id, folderData, resetForm);
			} else {
				await handleCreateFolder(folderData, resetForm);
			}
			handleCloseModal();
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

	const handleClickTreeView = (event: React.MouseEvent<HTMLElement>) => {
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
			title={selectedFolder ? title : 'Create Folder'}
			open={open}
			handleClose={handleCloseModal}
			actionBtnTitle={actionBtnTitle}
			actionHandler={formik.handleSubmit}
			disabledBtn={isSubmitButtonDisabled(formik.touched, formik.errors)}
		>
			<Grid container spacing={3}>
				<Grid item xs={12}>
					<TextField
						name="name"
						label="Folder Name"
						placeholder="Name"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.name}
						error={formik.touched.name && Boolean(formik.errors.name)}
						helperText={formik.touched.name && formik.errors.name}
						required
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
