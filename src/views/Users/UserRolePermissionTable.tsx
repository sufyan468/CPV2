import React from 'react';
import { Grid, Typography } from '@mui/material';
import { DataTable, Pagination } from '../../components';
import { PaginationMetaType, RoleType } from '@/utils/types';

type UserRolesPermissionTablePropsType = {
	handleOpenRolePermissionModal?: () => void;
	userRoles: RoleType[];
	rolesPaginationData: PaginationMetaType;
	handleRolesPageNumber: (pageNumber: number) => void;
};

const rolePermissionTableHeaderCells = [
	{
		id: 'userRoleName',
		label: 'User Role Name',
		sort: false,
	},
	// {
	// 	id: 'dashboardViewing',
	// 	label: 'Dashboard Viewing',
	// 	sort: false,
	// },
	// {
	// 	id: 'taskViewing',
	// 	label: 'Task Viewing',
	// 	sort: false,
	// },
	// {
	// 	id: 'taskEditing',
	// 	label: 'Task Editing',
	// 	sort: false,
	// },
	// {
	// 	id: 'taskDeleting',
	// 	label: 'Task Deleting',
	// 	sort: false,
	// },
	// {
	// 	id: 'taskCreation',
	// 	label: 'Task Creation',
	// 	sort: false,
	// },
	// {
	// 	id: 'userManagement',
	// 	label: 'User Management',
	// 	sort: false,
	// },
	// {
	// 	id: 'billingContact',
	// 	label: 'Billing Contact',
	// 	sort: false,
	// },
	// {
	// 	id: 'viewBtn',
	// 	label: '',
	// 	sort: false,
	// },
];

const styles = {
	container: {
		height: '100%',
		backgroundColor: '#fff',
	},
	text: {
		fontSize: '14px',
		lineHeight: '21px',
	},
	btn: {
		color: 'secondary.dark',
		borderColor: 'secondary.dark',
		'&:hover': {
			color: 'secondary.dark',
			borderColor: 'secondary.dark',
		},
	},
};

const UserRolesPermissionTable = ({
	userRoles,
	rolesPaginationData,
	handleRolesPageNumber,
}: UserRolesPermissionTablePropsType) => {
	const formattedTableData = () => {
		return userRoles.map((role) => {
			return {
				userRoleName: <Typography sx={styles.text}>{role.name}</Typography>,
				// dashboardViewing: <Typography sx={styles.text}>{role.viewDashboard ? 'Yes' : 'No'}</Typography>,
				// taskViewing: <Typography sx={styles.text}>{role.viewTask ? 'Yes' : 'No'}</Typography>,
				// taskEditing: <Typography sx={styles.text}>{role.editTask ? 'Yes' : 'No'}</Typography>,
				// taskDeleting: <Typography sx={styles.text}>{role.deleteTask ? 'Yes' : 'No'}</Typography>,
				// taskCreation: <Typography sx={styles.text}>{role.createTask ? 'Yes' : 'No'}</Typography>,
				// userManagement: <Typography sx={styles.text}>{role.manageUser ? 'Yes' : 'No'}</Typography>,
				// assignUserAsBillingContact: (
				// 	<Typography sx={styles.text}>{role.assignBillingContact ? 'Yes' : 'No'}</Typography>
				// ),
				// manageBtn: (
				// 	<Button
				// 		text="Manage Object Permissions"
				// 		variant="outlined"
				// 		customStyles={styles.btn}
				// 		onClick={handleOpenRolePermissionModal}
				// 	/>
				// ),
			};
		});
	};

	const handlePageHandler = (_event: React.ChangeEvent<unknown>, page: number) => {
		handleRolesPageNumber(page);
	};

	return (
		<Grid container sx={styles.container}>
			<Grid item xs={12} mt={2} flex="1" height="calc(100% - 93px)" overflow="auto">
				<DataTable
					headCells={rolePermissionTableHeaderCells}
					data={formattedTableData()}
					isSelectable={false}
					canEdit={false}
				/>
			</Grid>
			<Grid item xs={12}>
				<Pagination
					totalPages={rolesPaginationData.pageCount}
					currentPage={rolesPaginationData.page}
					onChangeHandler={handlePageHandler}
				/>
			</Grid>
		</Grid>
	);
};

export default UserRolesPermissionTable;
