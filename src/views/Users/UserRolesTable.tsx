import React, { useState } from 'react';
import { Grid, Box } from '@mui/material';
import { USER_LEVELS } from '@/utils/constants';
import { useRoleService } from '@/store/services/role.service';
import { PaginationMetaType, RoleType, SelectOptionsType } from '@/utils/types';
import { DataTable, Pagination, Menu, DeleteModal, Chip, Loader } from '@/components';

type UserRolesTablePropsType = {
	userRoles: RoleType[];
	rolesPaginationData: PaginationMetaType;
	handleRoleDelete: (roleId: string) => void;
	handleSelectedRole: (role: RoleType) => void;
	handleOpenRoleModal: () => void;
	handleRolesPageNumber: (pageNumber: number) => void;
};

const userRoleTableHeaderCells = [
	{
		id: 'User Role Name',
		label: 'User Role Name',
		sort: false,
	},
	{
		id: 'Applies To',
		label: 'Applies To',
		sort: false,
	},

	{
		id: 'created',
		label: 'Created',
		sort: false,
	},
];

const styles = {
	container: {
		borderRadius: '8px',
		backgroundColor: 'white',
		height: 'calc(100% - 90px)',
	},
};

const UserRolesTable = ({
	userRoles,
	handleRoleDelete,
	rolesPaginationData,
	handleSelectedRole,
	handleOpenRoleModal,
	handleRolesPageNumber,
}: UserRolesTablePropsType) => {
	const [selectedRole, setSelectedRole] = useState<RoleType | null>(null);
	const [selectedRoleIndex, setSelectedRoleIndex] = useState<number | null>(null);
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
	const { deleteRole, isLoadingRoles } = useRoleService();

	const handleDeleteRole = async (roleId: string) => {
		const result = await deleteRole(roleId);
		if (result) {
			setIsDeleteModalOpen(false);
			handleRoleDelete(roleId);
		}
	};

	const handleSetAnchorEl = (target: HTMLElement, index: number) => {
		setAnchorEl(target);
		setSelectedRoleIndex(index);
	};

	const handleOpenDeleteModal = () => {
		setSelectedRole(userRoles[selectedRoleIndex as number]);
		setIsDeleteModalOpen(true);
	};

	const handlePageHandler = (event: React.ChangeEvent<unknown>, page: number) => {
		handleRolesPageNumber(page);
	};

	const handleOpenManageModal = () => {
		setSelectedRole(userRoles[selectedRoleIndex as number]);
		handleSelectedRole(userRoles[selectedRoleIndex as number]);
		handleOpenRoleModal();
	};

	const handleCloseMenu = () => {
		setAnchorEl(null);
		setSelectedRoleIndex(null);
	};

	function formattedTableData() {
		return userRoles.map((userRole: RoleType) => {
			const levelLabels = userRole?.levels?.map((level) => {
				const filteredLevel: SelectOptionsType =
					USER_LEVELS.find(({ value }) => value === level) ?? {};
				return filteredLevel?.name;
			});

			return {
				name: userRole.name,
				appliesTo: (
					<Grid item display="flex" flexDirection="row" gap="8px" alignItems="center">
						{levelLabels?.length > 0 &&
							levelLabels.map((label, index) => <Chip label={label} key={index} />)}
					</Grid>
				),

				created: (
					<Grid item display="flex" alignItems="center" justifyContent="space-between">
						<Box>
							{new Date(userRole.createdAt).toLocaleString('en-US', {
								month: 'short',
								day: 'numeric',
								year: 'numeric',
							})}
						</Box>
					</Grid>
				),
			};
		});
	}

	if (isLoadingRoles) {
		return <Loader />;
	}

	return (
		<>
			<Grid container sx={styles.container}>
				<Grid mt={2} item xs={12} flex="1" height="100%" overflow="auto">
					<DataTable
						canEdit={true}
						isSelectable={false}
						data={formattedTableData()}
						setAnchorEl={handleSetAnchorEl}
						headCells={userRoleTableHeaderCells}
					/>
				</Grid>
				<Grid item xs={12} sx={{ background: 'white' }}>
					<Pagination
						totalPages={rolesPaginationData.pageCount}
						currentPage={rolesPaginationData.page}
						onChangeHandler={handlePageHandler}
					/>
				</Grid>
			</Grid>

			<Menu
				items={[
					{
						name: 'Manage',
						onClick: handleOpenManageModal,
					},
					{
						name: 'Delete',
						onClick: handleOpenDeleteModal,
					},
				]}
				anchorEl={anchorEl}
				handleClose={handleCloseMenu}
			/>

			<DeleteModal
				actionBtnTitle="Delete User Role"
				title="Delete User Role"
				handleDelete={() => {
					handleDeleteRole(selectedRole?.id as string);
				}}
				handleClose={() => setIsDeleteModalOpen(false)}
				open={isDeleteModalOpen}
				entityName={selectedRole?.name as string}
			/>
		</>
	);
};
export default UserRolesTable;
