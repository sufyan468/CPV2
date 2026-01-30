import React, { ChangeEvent, FC, useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { Box, Grid, Theme, Typography } from '@mui/material';
import { debounce, isEmpty, pick } from 'lodash';
import DashboardsTable from './DashboardsTable';
import ManageDashboardModal from './ManageDashboardModal';
import { DeleteModal, FilterChips, SecondaryHeader } from '@/components';
import { useUserService } from '@/store/services/user.service';
import { useRoleService } from '@/store/services/role.service';
import { useOrganizationService } from '@/store/services/organization.service';
import { useDashboardService } from '@/store/services/dashboard.service';
import { useLookerTemplateService } from '@/store/services/lookerTemplate.service';
import { PAGINATION_INITIAL_STATE } from '@/utils/constants';
import { RootState } from '@/store/slices';
import {
	CreateDashboardType,
	DashboardFiltersType,
	DashboardType,
	EntityType,
	LookerTemplateType,
	PaginationMetaType,
	RoleType,
	TreeNode,
	TreeNodeWithLevelType,
	UserType,
} from '@/utils/types';

const styles = {
	container: {
		height: '100%',
		background: (theme: Theme) => theme.palette.background.default,
	},
};

const DASHBOARD_FILTER_CHIPS = [
	{ id: 'organization', name: 'Entities', isSearch: true, isTreeView: true },
];

type DashboardPropType = {};

const Dashboards: FC<DashboardPropType> = () => {
	const { data: user } = useSelector((state: RootState) => state.me);
	const { chips } = useSelector((state: RootState) => state.filterChips);
	const router = useRouter();

	const [isDashboardModalOpen, setIsDashboardModalOpen] = useState<boolean>(false);
	const [isDeleteDashboardModalOpen, setIsDeleteDashboardModalOpen] =
		useState<boolean>(false);
	const [lookerTemplatesData, setLookerTemplatesData] = useState<LookerTemplateType[]>(
		[],
	);
	const [dashboardsData, setDashboardsData] = useState<DashboardType[]>([]);
	const [organizationsOptions, setOrganizationsOptions] = useState<EntityType[]>([]);
	const [usersOptions, setUsersOptions] = useState<UserType[]>([]);
	const [userRolesOptions, setUserRolesOptions] = useState<RoleType[]>([]);
	const [dashboardData, setDashboardData] = useState<DashboardType | null>(null);
	const [paginationMeta, setPaginationMeta] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);
	const [selectedFilterValues, setSelectedFilterValues] = useState<{
		[key: string]: string[];
	}>(
		pick(
			chips,
			DASHBOARD_FILTER_CHIPS.map((chip) => chip.id),
		),
	);
	const [selectedFilterChip, setSelectedFilterChip] = useState<string>('');
	const [organizationsTree, setOrganizationsTree] = useState<TreeNode[]>([]);
	const [selectedNodesWithObject, setSelectedNodesWithObject] = useState<
		TreeNodeWithLevelType[]
	>([]);

	const { getLookerTemplates } = useLookerTemplateService();
	const {
		createDashboard,
		getDashboards,
		updateDashboard,
		deleteDashboard,
		isLoadingDashboards,
	} = useDashboardService();
	const { searchOrganizations, getOrganizationsTree, isLoadingOrganizations } =
		useOrganizationService();
	const { getUsersByOrganizationsIds, isLoadingUsers } = useUserService();
	const { searchRoles, isLoadingRoles } = useRoleService();

	const handleCloseDashboardModal = () => {
		setIsDashboardModalOpen(false);
		setDashboardData(null);
	};

	const handleCloseDeleteDashboardModal = () => {
		setIsDeleteDashboardModalOpen(false);
		setDashboardData(null);
	};

	const getDashboardsCallback = useCallback(
		async (filters: DashboardFiltersType) => {
			let filter = { ...filters };

			if (!isEmpty(selectedNodesWithObject)) {
				const { fundIds, organizationIds } = selectedNodesWithObject.reduce(
					(result, item) => ({
						...result,
						[item.level === 'fund' ? 'fundIds' : 'organizationIds']: [
							...result[item.level === 'fund' ? 'fundIds' : 'organizationIds'],
							item.id,
						],
					}),
					{ fundIds: [], organizationIds: [] },
				);
				filter = {
					...filter,
					organization: organizationIds,
					fund: fundIds,
				};
				filter.page = paginationMeta.page;
			}

			const result = await getDashboards(filter);
			setDashboardsData(result.data);
			setPaginationMeta(result.meta);
		},
		[getDashboards, paginationMeta.page, selectedNodesWithObject],
	);

	const getOrganizationsTreeCallback = useCallback(async () => {
		if (selectedFilterChip === 'organization') {
			const result = await getOrganizationsTree();
			setOrganizationsTree(result);
		}
	}, [getOrganizationsTree, selectedFilterChip]);

	const getLookerTemplatesCallback = useCallback(async () => {
		const { looker_templates } = await getLookerTemplates();
		setLookerTemplatesData(looker_templates);
	}, [getLookerTemplates]);

	const searchOrganizationsCallback = useCallback(
		async (value?: string, level?: string) => {
			const searchData = value?.length ? { search: value.toLowerCase() } : {};
			const data = await searchOrganizations({
				showFunds: true,
				...searchData,
				...(level && { level }),
			});
			setOrganizationsOptions(data);
		},
		[searchOrganizations],
	);

	const getUsersByOrganizationIdCallback = useCallback(
		async (organizationId: string) => {
			const users = await getUsersByOrganizationsIds({
				organizations: [organizationId],
			});
			setUsersOptions([...users]);
		},
		[getUsersByOrganizationsIds],
	);

	const searchRolesCallback = useCallback(
		async (value?: string) => {
			if (isDashboardModalOpen) {
				const users = await searchRoles(
					value?.length ? { search: value.toLowerCase() } : {},
				);
				setUserRolesOptions(users);
			}
		},
		[searchRoles, isDashboardModalOpen],
	);

	useEffect(() => {
		getOrganizationsTreeCallback();
	}, [getOrganizationsTreeCallback]);

	useEffect(() => {
		getLookerTemplatesCallback();
	}, [getLookerTemplatesCallback]);

	useEffect(() => {
		getDashboardsCallback({ ...selectedFilterValues, page: paginationMeta.page });
	}, [selectedFilterValues, getDashboardsCallback, paginationMeta.page]);

	useEffect(() => {
		if (isDashboardModalOpen) {
			searchOrganizationsCallback();
			searchRolesCallback();
		}
	}, [isDashboardModalOpen, searchOrganizationsCallback, searchRolesCallback]);

	const handlePageChange = (_event: ChangeEvent<unknown>, page: number) => {
		setPaginationMeta((prevMeta: PaginationMetaType) => ({
			...prevMeta,
			page: page,
		}));
	};

	const handleChangeFilters = useCallback(
		(selectedValues: { [key: string]: string[] }) => {
			setSelectedFilterValues(selectedValues);
			if (!selectedValues[DASHBOARD_FILTER_CHIPS[0].id].length) {
				setSelectedNodesWithObject([]);
			}
		},
		[],
	);

	useEffect(() => {
		if (router.query.organizationId) {
			handleChangeFilters({ organization: [router.query.organizationId as string] });
		}
	}, [handleChangeFilters, router.query.organizationId]);

	const handleResetFilters = useCallback(
		(chip: string) => {
			if (router.query.organizationId) router.replace('/dashboards');
			const updatedFilterValues = { [chip]: [] };
			setSelectedFilterValues(updatedFilterValues);
			setSelectedNodesWithObject([]);
		},
		[router],
	);

	const handleFiltersSelectedChip = (chip: string) => {
		setSelectedFilterChip(chip);
	};

	const handleSaveDashboard = useCallback(
		async (dashboardValues: CreateDashboardType, resetForm: () => void) => {
			const { lookerTemplate, entity, year, timePeriod, correspondingNumber, ...values } =
				dashboardValues;
			const reqData = {
				...values,
				lookerTemplateId: lookerTemplate?.id.toString(),
				[entity!.level === 'fund' ? 'fund' : 'organization']: { id: entity!.id },
				...(entity!.level === 'fund' ? { organization: null } : { fund: null }),
				period: {
					year: year && +year,
					timePeriod,
					correspondingNumber,
				},
			};

			const data = !isEmpty(dashboardData)
				? await updateDashboard(dashboardData?.id, reqData)
				: await createDashboard(reqData);

			if (data) {
				isEmpty(dashboardData)
					? setDashboardsData((prevData) => [data, ...prevData])
					: setDashboardsData((prevDashboards) => {
							const dashboardsCopy = [...prevDashboards];
							const updatedDashboardIndex = dashboardsCopy.findIndex(
								(dashboard) => dashboard.id === dashboardData.id,
							);
							dashboardsCopy.splice(updatedDashboardIndex, 1, data);
							return dashboardsCopy;
					  });
				handleCloseDashboardModal();
				handleResetFilters('organization');
				resetForm();
			}
		},
		[createDashboard, dashboardData, handleResetFilters, updateDashboard],
	);

	const handleDeleteDashboard = async (dashboardId: string) => {
		const result = await deleteDashboard(dashboardId);
		if (result.status === 200) {
			handleCloseDeleteDashboardModal();
			setDashboardsData((prevDashboards) => {
				const dashboardList = [...prevDashboards];
				dashboardList.splice(
					dashboardList.findIndex((item) => item.id === dashboardId),
					1,
				);
				return dashboardList;
			});
		}
	};

	return (
		<>
			<Grid container sx={styles.container}>
				<SecondaryHeader
					title="Dashboards"
					searchPlaceholder="Search dashboards"
					showPrimaryBtn={user?.isSuperAdmin}
					primaryBtnText="Add Dashboard"
					primaryBtnHandler={() => setIsDashboardModalOpen(true)}
				/>

				<Grid item xs={12}>
					<FilterChips
						chips={DASHBOARD_FILTER_CHIPS}
						selectedChip={selectedFilterChip}
						selectedValues={selectedFilterValues}
						selectedNodesWithObject={selectedNodesWithObject}
						setSelectedNodesWithObject={setSelectedNodesWithObject}
						handleReset={handleResetFilters}
						handleChange={handleChangeFilters}
						handleSelectedChip={handleFiltersSelectedChip}
						options={{
							organization: organizationsTree,
						}}
						loading={isLoadingOrganizations}
					/>
				</Grid>

				<Grid item xs={12} mt={1}>
					<DashboardsTable
						canEdit={user?.isSuperAdmin}
						dashboardsData={dashboardsData}
						isLoading={isLoadingDashboards}
						onPageChange={handlePageChange}
						paginationMeta={paginationMeta}
						setIsDashboardModalOpen={setIsDashboardModalOpen}
						setIsDeleteDashboardModalOpen={setIsDeleteDashboardModalOpen}
						setDashboardData={setDashboardData}
					/>
				</Grid>
			</Grid>
			<ManageDashboardModal
				btnTitle={`${isEmpty(dashboardData) ? 'Save' : 'Update'} Dashboard`}
				dashboardData={dashboardData}
				handleClose={handleCloseDashboardModal}
				handleSaveDashboard={handleSaveDashboard}
				handleSearchOrganizations={debounce(searchOrganizationsCallback, 500)}
				handleSearchRoles={debounce(searchRolesCallback, 500)}
				handleOrganizationUsers={getUsersByOrganizationIdCallback}
				loading={isLoadingDashboards}
				loadingOrganizations={isLoadingOrganizations}
				loadingRoles={isLoadingRoles}
				loadingUsers={isLoadingUsers}
				lookerTemplatesData={lookerTemplatesData}
				open={isDashboardModalOpen}
				organizationsOptions={organizationsOptions}
				usersOptions={usersOptions}
				userRolesOptions={userRolesOptions}
				title={`${isEmpty(dashboardData) ? 'Manage' : 'Edit'} Dashboard`}
			/>
			<DeleteModal
				actionBtnTitle="Delete Dashboard"
				open={isDeleteDashboardModalOpen}
				handleClose={handleCloseDeleteDashboardModal}
				handleDelete={() => dashboardData && handleDeleteDashboard(dashboardData.id)}
				title="Delete Dashboard?"
			>
				<Typography fontSize="14px" lineHeight="21px">
					Are you sure you want to delete{' '}
					<Box component="span" fontWeight="600" fontSize="13px" lineHeight="15.6px">
						{dashboardData?.name}
					</Box>
					? This action cannot be undone.
				</Typography>
			</DeleteModal>
		</>
	);
};

export default Dashboards;
