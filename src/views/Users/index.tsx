import React, { useState, useRef, useEffect, ChangeEvent, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Box } from '@mui/material';
import UsersTable from './UsersTable';
import { RootState } from '@/store/slices';
import UserRolesTable from './UserRolesTable';
import ManageUserModal from './ManageUserModal';
import ManageRoleModal from './ManageRoleModal';
import { PAGINATION_INITIAL_STATE } from '@/utils/constants';
import { useUserService } from '@/store/services/user.service';
import { useRoleService } from '@/store/services/role.service';
import { FilterChips, SecondaryHeader, Tabs } from '@/components';
import { RoleType, UserType, PaginationMetaType, TreeNode } from '@/utils/types';
import UserRolesPermissionTable from './UserRolePermissionTable';
import { useOrganizationService } from '@/store/services/organization.service';
import { pick } from 'lodash';
import { excludeFundsFromChips } from '@/utils/helpers';

const USERS_FILTER_CHIPS = [
	{ id: 'organization', name: 'Accounts', isSearch: true, isTreeView: true },
];

const Users = () => {
	const fileInputRef = useRef({} as HTMLInputElement);

	const { chips } = useSelector((state: RootState) => state.filterChips);
	const { data: user } = useSelector((state: RootState) => state.me);

	const [selectedTab, setSelectedTab] = useState(0);
	const [openUserModal, setOpenUserModal] = useState(false);
	const [openRoleModal, setOpenRoleModal] = useState(false);
	const [userRoles, setUserRoles] = useState<RoleType[]>([]);
	const [users, setUsers] = useState<UserType[]>([]);

	const [selectedUserIndex, setSelectedUserIndex] = useState<number | null>(null);
	const [selectedImage, setSelectedImage] = useState<string | null>(null);
	const [rolesPaginationData, setRolesPaginationData] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);
	const [paginationMeta, setPaginationMeta] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);
	const [selectedRole, setSelectedRole] = useState<RoleType | null>(null);
	const [selectedFilterChip, setSelectedFilterChip] = useState<string>('');
	const [selectedFilterValues, setSelectedFilterValues] = useState<{
		[key: string]: string[];
	}>(
		pick(
			excludeFundsFromChips(chips),
			USERS_FILTER_CHIPS.map((chip) => chip.id),
		),
	);
	const [organizationsTree, setOrganizationsTree] = useState<TreeNode[]>([]);

	const { getOrganizationsTree, isLoadingOrganizations } = useOrganizationService();

	const { getUsers: getUsersService, isLoadingUsers } = useUserService();
	const { getRoles } = useRoleService();

	const organizationsTreeCallback = useCallback(async () => {
		const organizationsTree = await getOrganizationsTree({ showFunds: false });
		setOrganizationsTree(organizationsTree);
	}, [getOrganizationsTree]);

	useEffect(() => {
		if (selectedFilterChip) {
			organizationsTreeCallback();
		}
	}, [organizationsTreeCallback, selectedFilterChip]);

	const getRolesApiCall = useCallback(
		async (pageNumber: number) => {
			const result = await getRoles(pageNumber);
			setUserRoles(result.data);
			setRolesPaginationData(result.meta);
		},
		[getRoles],
	);

	const getUsers = useCallback(
		async (filters?: Record<string, any>) => {
			const filter: Record<string, any> = { ...filters };
			const result = await getUsersService(filter);
			setUsers(result.data);
			setPaginationMeta(result?.meta);
		},
		[getUsersService],
	);

	useEffect(() => {
		getRolesApiCall(PAGINATION_INITIAL_STATE.page);
	}, [getRolesApiCall]);

	useEffect(() => {
		getUsers(selectedFilterValues);
	}, [selectedFilterValues, getUsers]);

	const updateRolesList = (newRole: RoleType) => {
		setUserRoles((prevState) => [newRole, ...prevState]);
	};

	const handleRoleDelete = (roleId: string) => {
		setUserRoles((prevRoles) => {
			const userRolesCopy = [...prevRoles];
			userRolesCopy.splice(
				userRolesCopy.findIndex((item) => item.id === roleId),
				1,
			);
			return userRolesCopy;
		});
	};

	const handleUserDelete = (userId: string) => {
		setUsers((prevUsers) => prevUsers.filter((user: UserType) => user.id !== userId));
	};

	const handleRoleUpdate = (updatedRole: RoleType) => {
		setUserRoles((prevRoles) => {
			const userRolesCopy = [...prevRoles];
			const updatedIndex = userRolesCopy.findIndex((role) => role.id === updatedRole.id);
			userRolesCopy[updatedIndex as number] = updatedRole;
			return userRolesCopy;
		});
	};

	const handleTabChange = (
		_event: React.SyntheticEvent<Element, Event>,
		newValue: number,
	) => {
		setSelectedTab(newValue);
	};

	const handleOpenAddUserModal = () => {
		setSelectedUserIndex(null);
		setOpenUserModal(true);
	};

	const handleOpenManageUserModal = () => {
		setOpenUserModal(true);
	};

	const handleRolesPageNumber = (pageNumber: number) => {
		getRolesApiCall(pageNumber);
	};

	const handleUserPageNumber = (pageNumber: number) => {
		setPaginationMeta((prevPaginationMeta) => ({
			...prevPaginationMeta,
			page: pageNumber,
		}));
		const filters = {
			...selectedFilterValues,
			page: pageNumber,
		};
		getUsers(filters);
	};

	const handleSelectedRole = (role: RoleType | null) => {
		setSelectedRole(role);
	};

	const handleCloseUserModal = () => {
		setSelectedImage(null);
		setOpenUserModal(false);
		setSelectedUserIndex(null);
	};

	const handleRoleOpen = () => {
		setOpenRoleModal(true);
	};

	const handleRoleClose = () => {
		setOpenRoleModal(false);
	};

	const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
		if (event.target.files && event.target.files[0]) {
			setSelectedImage(URL.createObjectURL(event.target.files[0]));
		}
	};

	const handleImageRemove = () => {
		setSelectedImage(null);
	};

	const handleClickImage = () => {
		fileInputRef.current.click();
	};

	const handleFiltersSelectedChip = (chip: string) => {
		setSelectedFilterChip(chip);
	};

	const handleChangeFilters = (selectedValues: { [key: string]: string[] }) => {
		setSelectedFilterValues(selectedValues);
	};

	const handleResetFilters = (chip: string) => {
		const updatedFilterValues = { ...selectedFilterValues, [chip]: [] };
		setSelectedFilterValues(updatedFilterValues);
	};

	return (
		<Box height="100%">
			<SecondaryHeader
				title={selectedTab === 0 ? 'Users' : 'User Roles'}
				primaryBtnText={selectedTab === 0 ? 'Add User' : 'Add User Role'}
				showPrimaryBtn={user?.isSuperAdmin}
				primaryBtnHandler={selectedTab === 0 ? handleOpenAddUserModal : handleRoleOpen}
				searchPlaceholder={selectedTab === 0 ? 'Search Users...' : 'Search User Roles...'}
			/>
			<FilterChips
				chips={USERS_FILTER_CHIPS}
				selectedChip={selectedFilterChip}
				selectedValues={selectedFilterValues}
				handleReset={handleResetFilters}
				handleChange={handleChangeFilters}
				handleSelectedChip={handleFiltersSelectedChip}
				options={{
					organization: organizationsTree,
				}}
				loading={isLoadingOrganizations}
			/>
			<Box height="calc(100vh - 190px)">
				<Tabs
					labels={['Users', 'User Roles']}
					selectedTab={selectedTab}
					padding={0}
					handleTabChange={handleTabChange}
					components={[
						<Box key="user" height="100%" sx={{ background: 'white' }}>
							<UsersTable
								users={users}
								isLoadingUsers={isLoadingUsers}
								selectedUser={users[selectedUserIndex as number]}
								userPagination={paginationMeta}
								handleUserDelete={handleUserDelete}
								setSelectedUserIndex={setSelectedUserIndex}
								handleUserPageNumber={handleUserPageNumber}
								handleOpenManageUserModal={handleOpenManageUserModal}
							/>
						</Box>,
						<Box key="userRoles" height="100%">
							{user?.isSuperAdmin ? (
								<UserRolesTable
									userRoles={userRoles}
									handleRoleDelete={handleRoleDelete}
									handleOpenRoleModal={handleRoleOpen}
									handleSelectedRole={handleSelectedRole}
									rolesPaginationData={rolesPaginationData}
									handleRolesPageNumber={handleRolesPageNumber}
								/>
							) : (
								<UserRolesPermissionTable
									userRoles={userRoles}
									rolesPaginationData={rolesPaginationData}
									handleRolesPageNumber={handleRolesPageNumber}
								/>
							)}
						</Box>,
					]}
				/>
			</Box>
			<ManageUserModal
				fileInputRef={fileInputRef}
				getUsers={getUsers}
				open={openUserModal}
				roles={userRoles}
				user={users[selectedUserIndex as number]}
				selectedImage={selectedImage}
				handleClose={handleCloseUserModal}
				handleClickImage={handleClickImage}
				handleImageRemove={handleImageRemove}
				handleImageChange={handleImageChange}
				selectedFilterValues={selectedFilterValues}
			/>
			<ManageRoleModal
				open={openRoleModal}
				selectedRole={selectedRole}
				handleClose={handleRoleClose}
				updateRolesList={updateRolesList}
				handleRoleUpdate={handleRoleUpdate}
				handleSelectedRole={handleSelectedRole}
			/>
		</Box>
	);
};

export default Users;
