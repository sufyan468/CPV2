import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ChevronLeft as ChevronLeftIcon } from '@mui/icons-material';
import { Box, Grid, Theme, Typography } from '@mui/material';
import { debounce, isEmpty } from 'lodash';
import Image from 'next/image';
import { useRouter } from 'next/router';
import ManageDashboardModal from '../ManageDashboardModal';
import DetailsInfo from './DetailsInfo';
import InfoIcon from '@/assets/icons/infoIcon.svg';
import { Button, DeleteModal, HTMLTitle, SecondaryHeader, Sidebar } from '@/components';
import { useDashboardService } from '@/store/services/dashboard.service';
import { useLookerTemplateService } from '@/store/services/lookerTemplate.service';
import { useOrganizationService } from '@/store/services/organization.service';
import { useRoleService } from '@/store/services/role.service';
import { useUserService } from '@/store/services/user.service';
import { RootState } from '@/store/slices';
import { formatPeriod, getDefaultAccount, getPeriodDateRange } from '@/utils/helpers';
import {
	CreateDashboardType,
	DashboardType,
	LookerTemplateType,
	OrganizationType,
	RoleType,
	UserType,
} from '@/utils/types';
import PrivateRoute from '@/components/PrivateRoute';

const DashboardDetail = () => {
	const router = useRouter();
	const { id } = router.query;
	const { data: user } = useSelector((state: RootState) => state.me);
	const [showSidebar, setShowSidebar] = useState(false);
	const [isDashboardModalOpen, setIsDashboardModalOpen] = useState<boolean>(false);
	const [isDeleteDashboardModalOpen, setIsDeleteDashboardModalOpen] =
		useState<boolean>(false);
	const [dashboard, setDashboard] = useState<DashboardType>({} as DashboardType);
	const [lookerDashboardLink, setLookerDashboardLink] = useState<string>('');
	const [lookerTemplatesData, setLookerTemplatesData] = useState<LookerTemplateType[]>(
		[],
	);
	const [organizationsOptions, setOrganizationsOptions] = useState<OrganizationType[]>(
		[],
	);
	const [usersOptions, setUsersOptions] = useState<UserType[]>([]);
	const [userRolesOptions, setUserRolesOptions] = useState<RoleType[]>([]);
	const { getDashboard, updateDashboard, deleteDashboard, isLoadingDashboards } =
		useDashboardService();
	const { getLookerTemplates, getLookerDashboardLink } = useLookerTemplateService();
	const { searchOrganizations, isLoadingOrganizations } = useOrganizationService();
	const { getUsersByOrganizationsIds, isLoadingUsers } = useUserService();
	const { searchRoles, isLoadingRoles } = useRoleService();

	const handleCloseDashboardModal = () => {
		setIsDashboardModalOpen(false);
	};

	const handleCloseDeleteDashboardModal = () => {
		setIsDeleteDashboardModalOpen(false);
	};

	const getLPName = (organization: OrganizationType) => {
		if (organization.level === 'lp') return organization.name;
		if (organization.level === 'gp') return organization.parentOrganization?.name || null;
		if (organization.level === 'portco')
			return organization.portco!.fund!.organization!.parentOrganization?.name || null;
		return null;
	};

	const getGPName = (organization: OrganizationType) => {
		if (organization.level === 'gp') return organization.name;
		if (organization.level === 'portco')
			return organization.portco!.fund!.organization!.name;
		return null;
	};

	const getFundName = (organization: OrganizationType) =>
		organization.level === 'portco' && organization.portco
			? organization.portco.fund!.name
			: null;

	const getPortcoName = (organization: OrganizationType) =>
		organization.level === 'portco' && organization.portco ? organization.name : null;

	const payloadForUserOrganization = useCallback((user: UserType) => {
		if (!user.isSuperAdmin && user.userOrganizationRoles.length > 0) {
			const { organization } = getDefaultAccount(user!)!;
			return {
				user_lp: getLPName(organization) || '%, NULL',
				user_investor: getGPName(organization) || '%, NULL',
				user_fund: getFundName(organization) || '%, NULL',
				user_investment: getPortcoName(organization) || '%, NULL',
			};
		} else {
			return {
				user_lp: '%, NULL',
				user_investor: '%, NULL',
				user_fund: '%, NULL',
				user_investment: '%, NULL',
			};
		}
	}, []);

	const payloadForDashboardOrganization = useCallback(
		(organization: OrganizationType, fundName?: string) => ({
			dashboard_lp: getLPName(organization),
			dashboard_investor: getGPName(organization),
			dashboard_fund: fundName ?? getFundName(organization),
			dashboard_investment: getPortcoName(organization),
		}),
		[],
	);

	const getLookerDashboardLinkCallback = useCallback(
		async (dashboardData: DashboardType) => {
			if (!isEmpty(dashboardData) && user) {
				const { lookerTemplateId, organization, fund, period } = dashboardData;
				const dashboardOrganization = (fund?.organization ??
					organization)! as OrganizationType;
				const { endDate } = getPeriodDateRange(period);
				const payload = {
					...payloadForUserOrganization(user),
					...payloadForDashboardOrganization(dashboardOrganization, fund?.name),
					looker_template_id: lookerTemplateId,
					user_id: user!.id,
					user_name: user!.userName,
					year: period.timePeriod === 'annually' ? `${period.year}` : null,
					period: period.timePeriod !== 'annually' ? formatPeriod(period) : null,
					report_end_date: `before ${endDate},${endDate}`,
				};
				const response = await getLookerDashboardLink(payload);
				if (response?.link) {
					setLookerDashboardLink(response.link);
				}
			}
		},
		[
			getLookerDashboardLink,
			payloadForDashboardOrganization,
			payloadForUserOrganization,
			user,
		],
	);

	const getLookerTemplatesCallback = useCallback(async () => {
		const { looker_templates } = await getLookerTemplates();
		setLookerTemplatesData(looker_templates);
	}, [getLookerTemplates]);

	const getDashboardCallback = useCallback(async () => {
		const data = await getDashboard(id as string);
		if (!isEmpty(data)) {
			getLookerTemplatesCallback();
			getLookerDashboardLinkCallback(data);
			setDashboard(data);
		}
	}, [getDashboard, getLookerDashboardLinkCallback, getLookerTemplatesCallback, id]);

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

	const getUsersByOrganizationIdCallback = useCallback(
		async (organizationId: string) => {
			const users = await getUsersByOrganizationsIds({
				organizations: [organizationId],
			});
			setUsersOptions([...users]);
		},
		[getUsersByOrganizationsIds],
	);

	useEffect(() => {
		if (id) {
			getDashboardCallback();
			getLookerTemplatesCallback();
		}
	}, [getDashboardCallback, getLookerTemplatesCallback, id]);

	useEffect(() => {
		if (isDashboardModalOpen) {
			searchOrganizationsCallback();
			searchRolesCallback();
		}
	}, [isDashboardModalOpen, searchOrganizationsCallback, searchRolesCallback]);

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

			const data = await updateDashboard(dashboard.id, reqData);

			if (data) {
				setDashboard({ ...dashboard, ...data });
				getLookerDashboardLinkCallback({ ...dashboard, ...data });
				handleCloseDashboardModal();
				resetForm();
			}
		},
		[dashboard, getLookerDashboardLinkCallback, updateDashboard],
	);

	const handleDeleteDashboard = async (dashboardId: string) => {
		const result = await deleteDashboard(dashboardId);
		if (result.status === 200) {
			handleCloseDeleteDashboardModal();
			handleBackClick();
		}
	};

	const handleBackClick = () => {
		router.back();
	};

	const details = [
		{ heading: 'Details', children: <DetailsInfo dashboard={dashboard} /> },
	];

	if (isEmpty(dashboard) && !isLoadingDashboards) {
		return <PrivateRoute />;
	}

	return (
		<>
			<HTMLTitle title={dashboard?.name} />
			<SecondaryHeader
				showPrimaryBtn={false}
				leftCustomElement={
					<Grid container sx={{ gap: '24px', alignItems: 'center' }}>
						<Grid item>
							<Grid container alignItems="center" gap="24px">
								<Grid item>
									<ChevronLeftIcon
										onClick={handleBackClick}
										sx={{
											height: '15px',
											width: '15px',
											cursor: 'pointer',
											fill: (theme: Theme) => theme.palette.text.secondary,
										}}
									/>
								</Grid>
								<Grid item>
									<Typography
										fontSize="24px"
										lineHeight="29px"
										fontWeight="600"
										color="black"
									>
										{dashboard?.name}
									</Typography>
								</Grid>
							</Grid>
						</Grid>
					</Grid>
				}
				rightCustomElement={
					user?.isSuperAdmin ? (
						<Grid container gap="8px">
							<Grid item>
								<Button
									text="Delete Dashboard"
									variant="outlined"
									color="error"
									onClick={() => setIsDeleteDashboardModalOpen(true)}
								/>
							</Grid>
							<Grid item>
								<Button
									text="Manage Dashboard"
									variant="contained"
									onClick={() => setIsDashboardModalOpen(true)}
								/>
							</Grid>
						</Grid>
					) : (
						<></>
					)
				}
			/>
			<Grid container wrap="nowrap" height="calc(100vh - 136px)">
				<Grid
					item
					sx={{
						width: showSidebar ? 'calc(100% - 368px)' : 'calc(100% - 62px)',
						transition: 'ease-in-out 300ms',
					}}
				>
					<iframe
						src={lookerDashboardLink}
						style={{ border: 'none', width: '100%', height: '100%' }}
					/>
				</Grid>
				<Sidebar
					details={details}
					icons={[{ data: <Image src={InfoIcon} alt="info" /> }]}
					setShowSidebar={setShowSidebar}
					showSidebar={showSidebar}
				/>
			</Grid>
			<ManageDashboardModal
				btnTitle="Update Dashboard"
				dashboardData={dashboard}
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
				title="Edit Dashboard"
			/>
			<DeleteModal
				actionBtnTitle="Delete Dashboard"
				handleClose={handleCloseDeleteDashboardModal}
				handleDelete={() => dashboard && handleDeleteDashboard(dashboard.id)}
				open={isDeleteDashboardModalOpen}
				title="Delete Dashboard?"
			>
				<Typography fontSize="14px" lineHeight="21px">
					Are you sure you want to delete{' '}
					<Box component="span" fontWeight="600" fontSize="13px" lineHeight="15.6px">
						{dashboard?.name}
					</Box>
					? This action cannot be undone.
				</Typography>
			</DeleteModal>
		</>
	);
};

export default DashboardDetail;
