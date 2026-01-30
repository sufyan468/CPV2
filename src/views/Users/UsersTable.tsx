import React, { useCallback, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import dayjs from 'dayjs';
import { uniq } from 'lodash';
import { Avatar, Grid, Typography } from '@mui/material';
import {
	DataTable,
	Pagination,
	Menu,
	DeleteModal,
	Chip,
	Loader,
	ChipGroup,
} from '@/components';
import { PaginationMetaType, UserType } from '@/utils/types';
import { useUserService } from '@/store/services/user.service';
import { RootState } from '@/store/slices';
import { sortOrganizations, optimizeImg } from '@/utils/helpers';
import { GET_AUTH_ME } from '@/store/actions';
import { useAuthService } from '@/store/services/auth.service';

type UsersTablePropsType = {
	users: UserType[];
	isLoadingUsers: boolean;
	selectedUser: UserType | null;
	userPagination: PaginationMetaType;
	handleOpenManageUserModal: () => void;
	handleUserDelete: (userId: string) => void;
	handleUserPageNumber: (pageNumber: number) => void;
	setSelectedUserIndex: React.Dispatch<React.SetStateAction<number | null>>;
};

const userTableHeaderCells = [
	{
		id: 'Name',
		label: 'Name',
		sort: false,
	},
	{
		id: 'Title',
		label: 'Title',
		sort: false,
	},
	{
		id: 'Account',
		label: 'Account',
		sort: false,
	},
	{
		id: 'Phone Number',
		label: 'Phone Number',
		sort: false,
	},
	{
		id: 'Email',
		label: 'Email',
		sort: false,
	},
	{
		id: 'Status',
		label: 'Status',
		sort: false,
	},
	{
		id: 'Role',
		label: 'Role',
		sort: false,
	},
	{
		id: 'Last Login',
		label: 'Last Login',
		sort: false,
	},
];

const styles = {
	container: {
		borderRadius: '8px',
		height: '100%',
		backgroundColor: '#fff',
	},
};

const UsersTable = ({
	users,
	selectedUser,
	isLoadingUsers,
	userPagination,
	handleUserDelete,
	handleUserPageNumber,
	setSelectedUserIndex,
	handleOpenManageUserModal,
}: UsersTablePropsType) => {
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

	const { getLoggedInUserDetails } = useAuthService();
	const { deleteUser, isLoadingUsers: isLoading } = useUserService();

	const dispatch = useDispatch();
	const { impersonatedUserId } = useSelector((state: RootState) => state.auth);
	const { data: loggedInUser } = useSelector((state: RootState) => state.me);

	const handleSetAnchorEl = (target: HTMLElement, index: number) => {
		setAnchorEl(target);
		setSelectedUserIndex(index);
	};

	const handleCloseMenu = () => {
		setAnchorEl(null);
	};

	function formattedTableData() {
		return users.map((user) => {
			return {
				name: (
					<Grid item display="flex" alignItems="center">
						<Grid item display="flex">
							<Avatar
								alt="user"
								sx={{ width: 32, height: 32 }}
								src={optimizeImg(user.pictureUrl, 32)}
							/>
						</Grid>
						<Typography fontSize="14px" sx={{ padding: '8px' }}>
							{user.userName}
						</Typography>
					</Grid>
				),
				title: (
					<>
						<Grid item display="flex">
							<Typography fontSize="14px" sx={{ padding: '5px' }}>
								{user.title}
							</Typography>
						</Grid>
					</>
				),
				account: (
					<Grid item display="flex" alignItems="center" maxWidth={300}>
						<ChipGroup
							chips={
								user.userOrganizationRoles.length
									? sortOrganizations(user.userOrganizationRoles).map(
											(account) => account.organization.name,
									  )
									: []
							}
						/>
					</Grid>
				),
				phoneNumber: (
					<Grid item display="flex" alignItems="center" width={90}>
						{/* formats phone number e.g. (123)123-1234 -> (123) 123-1234 */}
						{user.phoneNumber?.replace(')', ') ')}
					</Grid>
				),
				email: user.email,
				status: (
					<Grid item display="flex" alignItems="center">
						<Chip label={user.invitationStatus} />
					</Grid>
				),
				role: (
					<Grid item display="flex" alignItems="center">
						<Grid item display="flex" alignItems="center" maxWidth={300}>
							<ChipGroup
								chips={uniq(
									user.userOrganizationRoles.map((userRole) => userRole.role.name),
								)}
							/>
						</Grid>
					</Grid>
				),
				lastLogin: user.lastLogin ? (
					dayjs(user.lastLogin, 'YYYY-MM-DD').format('MMM DD, YYYY')
				) : (
					<Typography fontSize="13px" sx={{ pl: { md: '0em', lg: '1.75em' } }}>
						-
					</Typography>
				),
			};
		});
	}

	const handleOpenDeleteModal = () => {
		setIsDeleteModalOpen(true);
	};

	const handleCloseDeleteModal = () => {
		setIsDeleteModalOpen(false);
		setSelectedUserIndex(null);
	};

	const handleDeleteUser = async (userId: string) => {
		const result = await deleteUser(userId);
		if (result.status === 200) {
			handleCloseDeleteModal();
			handleUserDelete(userId);
		}
	};

	const handleLoginAsUser = async () => {
		getAuthMe(selectedUser!.id);
	};

	const getAuthMe = useCallback(
		(impersonatedUserId?: string) => {
			dispatch(GET_AUTH_ME({ getLoggedInUserDetails, impersonatedUserId }));
		},
		[dispatch, getLoggedInUserDetails],
	);

	const menuItems = [
		{
			name: 'Manage User',
			onClick: handleOpenManageUserModal,
		},
		// Only show menu item "Login as" on first level. Like if a super admin tries to login as another super admin
		// then, to go into a non tc user profile, he needs to go back into his profile and then he can switch
		// also don't show Login as for loggedIn user itself.
		...(loggedInUser?.id !== (impersonatedUserId || selectedUser?.id)
			? [
					{
						name: 'Login as',
						onClick: handleLoginAsUser,
					},
			  ]
			: []),
		{
			name: 'Delete User',
			onClick: handleOpenDeleteModal,
		},
	];

	if (isLoadingUsers) {
		return <Loader />;
	}

	return (
		<>
			<Grid container sx={styles.container}>
				<Grid mt={2} item xs={12} flex="1" height="calc(100% - 93px)" overflow="auto">
					<DataTable
						isSelectable={false}
						selected={selectedUser}
						data={formattedTableData()}
						setAnchorEl={handleSetAnchorEl}
						headCells={userTableHeaderCells}
						canEdit={loggedInUser?.isSuperAdmin}
					/>
				</Grid>
				<Grid item xs={12}>
					<Pagination
						totalPages={userPagination.pageCount}
						currentPage={userPagination.page}
						onChangeHandler={(event: React.ChangeEvent<unknown>, page: number) =>
							handleUserPageNumber(page)
						}
					/>
				</Grid>
			</Grid>
			{loggedInUser?.isSuperAdmin && (
				<Menu items={menuItems} anchorEl={anchorEl} handleClose={handleCloseMenu} />
			)}

			<DeleteModal
				entityName="User"
				title="Delete User"
				loading={isLoading}
				open={isDeleteModalOpen}
				actionBtnTitle="Delete User"
				handleClose={handleCloseDeleteModal}
				handleDelete={() => handleDeleteUser(selectedUser?.id!)}
			/>
		</>
	);
};
export default UsersTable;
