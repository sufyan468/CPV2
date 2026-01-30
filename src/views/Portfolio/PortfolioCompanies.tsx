import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Grid, Box, Typography } from '@mui/material';
import { debounce, groupBy, isEmpty, pick } from 'lodash';
import dayjs from 'dayjs';
import {
	idsToString,
	getCountries,
	getDefaultAccount,
	excludeFundsFromChips,
} from '@/utils/helpers';
import { PortfolioCard } from './PortfolioCard';
import { ManagePortfolioModal } from './ManagePortfolioModal';
import { useFundService } from '@/store/services/fund.service';
import { usePhaseService } from '@/store/services/phase.service';
import { usePortcoService } from '@/store/services/portco.service';
import { useIndustryService } from '@/store/services/industry.service';
import { useOrganizationService } from '@/store/services/organization.service';
import { INFINITE_SCROLL_TAKE, PAGINATION_INITIAL_STATE } from '@/utils/constants';
import { useInvestmentTypeService } from '@/store/services/investmentTypes.service';
import { Menu, NoData, DeleteModal, Loader, FilterChips } from '@/components';
import {
	GeneralPartnerType,
	PaginationMetaType,
	PortcoType,
	SelectOptionsType,
} from '@/utils/types';
import { RootState } from '@/store/slices';

const PORTCO_FILTER_CHIPS = [{ id: 'gp', name: 'General Partners', isSearch: true }];

type PortFolioCompaniesProps = {
	isPortcoModalOpen: boolean;
	setIsPortcoModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const PortfolioCompanies: FC<PortFolioCompaniesProps> = ({
	isPortcoModalOpen,
	setIsPortcoModalOpen,
}) => {
	const user = useSelector((state: RootState) => state.me.data);
	const { chips } = useSelector((state: RootState) => state.filterChips);

	const [phaseOptions, setPhaseOptions] = useState([]);
	const [industryOptions, setIndustryOptions] = useState([]);
	const [investmentTypeOptions, setInvestmentTypeOptions] = useState([]);
	const [generalPartnerOptions, setGeneralPartnerOptions] = useState([]);
	const [fundOptions, setFundOptions] = useState([]);
	const [selectedPortco, setSelectedPortco] = useState<PortcoType | null>(null);
	const [selectedPortcoId, setSelectedPortcoId] = useState<string>('');
	const [paginationMeta, setPaginationMeta] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);
	const loaderRef = useRef<HTMLDivElement | null>(null);
	const [portcos, setPortcos] = useState<PortcoType[]>([]);
	const [groupPortcos, setGroupPortcos] = useState<Record<string, any>>([]);
	const [openDeleteModal, setOpenDeleteModal] = useState(false);
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const [selectedFilterChip, setSelectedFilterChip] = useState<string>('');
	const [selectedFilterValues, setSelectedFilterValues] = useState<{
		[key: string]: string[];
	}>(
		pick(
			excludeFundsFromChips(chips),
			PORTCO_FILTER_CHIPS.map((chip) => chip.id),
		),
	);

	const { getPhases } = usePhaseService();
	const { getIndustries } = useIndustryService();
	const { getInvestmentTypes } = useInvestmentTypeService();
	const { searchOrganizations, isLoadingOrganizations } = useOrganizationService();
	const { getFundsByGPId } = useFundService();
	const { getPortcos, createPortco, updatePortco, deletePortco, isLoadingPortco } =
		usePortcoService();

	const isSuperAdmin = user?.isSuperAdmin;
	const isGP = getDefaultAccount(user!)?.organization.level === 'gp';
	const isUpdate = !isEmpty(selectedPortco);
	const isFilterSelected = !isEmpty(selectedFilterValues.gp);

	const searchGPsCallback = useCallback(
		async (value?: string) => {
			const data = await searchOrganizations(
				value?.length ? { search: value.toLowerCase(), level: 'gp' } : { level: 'gp' },
			);
			setGeneralPartnerOptions(data);
		},
		[searchOrganizations],
	);

	const handleGetFundsByGPId = useCallback(
		async (id: string) => {
			const funds = await getFundsByGPId(id);
			setFundOptions(funds);
		},
		[getFundsByGPId],
	);

	const getOptions = useCallback(async () => {
		searchGPsCallback();
		const phases = await getPhases();
		setPhaseOptions(phases);
		const industries = await getIndustries();
		setIndustryOptions(industries);
		const investmentTypes = await getInvestmentTypes();
		setInvestmentTypeOptions(investmentTypes);
	}, [getIndustries, getInvestmentTypes, getPhases, searchGPsCallback]);

	useEffect(() => {
		if (isPortcoModalOpen) {
			getOptions();
		}
	}, [getOptions, isPortcoModalOpen]);

	const submitPortco = async (data: PortcoType, resetForm: () => void) => {
		const reqData = {
			name: data.name.trim(),
			level: 'portco',
			address: data.address?.trim(),
			portco: {
				...(isUpdate && {
					id: portcos.find((portco) => portco.id === selectedPortcoId)?.portco.id,
				}),
				fund: data.portco.fund,
				homeOfficeAddress: data.portco.homeOfficeAddress?.trim(),
				investmentDate: data.portco.investmentDate ? data.portco.investmentDate : null,
				investmentAmount: data.portco.investmentAmount
					? data.portco.investmentAmount.trim()
					: null,
				...(data.portco.phase && { phase: { id: data.portco.phase } }),
				...(data.portco.industry && { industry: { id: data.portco.industry } }),
				...(data.portco.investmentType && {
					investmentType: { id: data.portco.investmentType },
				}),
				...(data.portco.status && { status: data.portco.status }),
			},
			countries: idsToString(data.countries as SelectOptionsType[]),
		};

		isUpdate
			? await updatePortco(selectedPortco.id as string, reqData as PortcoType)
			: await createPortco(reqData as PortcoType);

		setPortcos([]);
		handleGetPortcos(1);
		handleClosePortcoModal();
		resetForm();
	};

	const handleGetPortcos = useCallback(
		async (page: number) => {
			const result = await getPortcos({
				page,
				take: INFINITE_SCROLL_TAKE,
				level: 'portco',
				generalPartners: selectedFilterValues.gp || [],
			});
			setPortcos((prev) => [...prev, ...result.data]);
			setPaginationMeta(result.meta);
		},
		[getPortcos, selectedFilterValues.gp],
	);

	useEffect(() => {
		const groupPortcos: Record<string, any> = groupBy(
			portcos,
			'portco.fund.organization.id',
		);
		Object.entries(groupPortcos).forEach(
			([gpId, portcos]: [key: string, value: Record<string, any>]) => {
				groupPortcos[gpId] = groupBy(portcos, 'portco.fund.id');
			},
		);
		setGroupPortcos(groupPortcos);
	}, [portcos]);

	const handleGetGpName = (id: string) =>
		portcos.find((portco) => portco.portco.fund?.organization?.id === id)?.portco.fund
			?.organization?.name;

	const handleGetFundName = (id: string) => {
		return portcos.find((data) => data.portco.fund?.id === id)?.portco.fund?.name;
	};

	const handleInfiniteScroll = useCallback(
		(entries: IntersectionObserverEntry[]) => {
			const target = entries[0];
			if (target.isIntersecting && !isLoadingPortco && paginationMeta.hasNextPage) {
				setPaginationMeta((prev) => ({ ...prev, page: prev.page + 1 }));
			}
		},
		[isLoadingPortco, paginationMeta.hasNextPage],
	);

	useEffect(() => {
		handleGetPortcos(paginationMeta.page);
	}, [handleGetPortcos, paginationMeta.page]);

	useEffect(() => {
		let observerRefValue: HTMLDivElement | null = null;
		const options = {
			root: null,
			rootMargin: '0px',
			threshold: 1.0,
		};
		const observer = new IntersectionObserver(handleInfiniteScroll, options);
		if (loaderRef.current) {
			observer.observe(loaderRef.current);
			observerRefValue = loaderRef.current;
		}
		return () => {
			if (observerRefValue) {
				observer.unobserve(observerRefValue as HTMLDivElement);
			}
		};
	}, [handleInfiniteScroll]);

	const handleClosePortcoModal = () => {
		setIsPortcoModalOpen(false);
		setSelectedPortco(null);
		setSelectedPortcoId('');
	};

	const handleSetAnchor = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
	};

	const handleOpenDeleteModal = () => {
		setOpenDeleteModal(true);
	};

	const handleCloseDeleteModal = () => {
		setOpenDeleteModal(false);
	};

	const handleRemoveAnchor = () => {
		setAnchorEl(null);
	};

	const handleUpdatePortcoModal = () => {
		setIsPortcoModalOpen(true);
		const data = portcos.find((portco) => portco.id === selectedPortcoId);

		if (!isEmpty(data)) {
			setSelectedPortco({
				id: data.id,
				name: data.name,
				address: data?.address || '',
				generalPartner: data?.portco?.fund?.organization as GeneralPartnerType,
				portco: {
					fund: data.portco.fund,
					homeOfficeAddress: data.portco?.homeOfficeAddress || '',
					phase:
						data.portco.phase && typeof data.portco.phase === 'object'
							? data.portco.phase.id
							: '',
					industry:
						data.portco.industry && typeof data.portco.industry === 'object'
							? data.portco.industry.id
							: '',
					investmentType:
						data.portco.investmentType && typeof data.portco?.investmentType === 'object'
							? data.portco.investmentType.id
							: '',
					investmentDate: data.portco?.investmentDate || '',
					investmentAmount: data.portco?.investmentAmount || '',
					status: data.portco?.status || '',
				},
				countries: getCountries().filter(
					(item) => (data.countries as string)?.split(',').includes(item.id),
				) as {
					name: string;
					id: string;
				}[],
				dashboardsCount: 0,
				tasksCount: 0,
			});
		}
	};

	const handleDeletePortco = async () => {
		await deletePortco(selectedPortcoId);
		setPortcos([]);
		handleGetPortcos(1);
		handleCloseDeleteModal();
	};

	const handleChangeFilters = (selectedValues: { [key: string]: string[] }) => {
		setSelectedFilterValues(selectedValues);
		applyFilters();
	};

	const handleResetFilters = (chip: string) => {
		const updatedFilterValues = { ...selectedFilterValues, [chip]: [] };
		setSelectedFilterValues(updatedFilterValues);
		applyFilters();
	};

	const handleFiltersSelectedChip = (chip: string) => {
		setSelectedFilterChip(chip);
		searchGPsCallback();
	};

	const applyFilters = () => {
		setPortcos([]);
		setPaginationMeta({ ...paginationMeta, page: 1 });
	};

	if (!isPortcoModalOpen && !portcos.length && isLoadingPortco) {
		return <Loader />;
	}

	return (
		<>
			<Box height="100%">
				<Grid container height="100%">
					{(portcos.length > 0 || isFilterSelected) && (
						<>
							{!isGP && (
								<Grid item xs={12}>
									<FilterChips
										chips={PORTCO_FILTER_CHIPS}
										selectedChip={selectedFilterChip}
										selectedValues={selectedFilterValues}
										handleChange={handleChangeFilters}
										handleReset={handleResetFilters}
										handleSearch={debounce(searchGPsCallback, 500)}
										handleSelectedChip={handleFiltersSelectedChip}
										options={{ gp: generalPartnerOptions }}
									/>
								</Grid>
							)}
						</>
					)}
					{portcos.length ? (
						<Grid
							item
							xs={12}
							height={`calc(100% - ${isGP ? '78px' : '136px'})`}
							overflow={'auto'}
							p={3}
						>
							{Object.entries(groupPortcos).map(([gpId, funds]) => (
								<Grid container key={gpId}>
									<Grid item xs={12}>
										<Typography
											fontWeight={600}
											fontSize={24}
											color="text.primary"
											pb={2}
										>
											{handleGetGpName(gpId)}
										</Typography>
									</Grid>
									<Grid item xs={12}>
										{Object.entries(funds).map(
											([fundId, portcos]: [fundId: string, portcos: any]) => (
												<Grid container spacing={3} key={fundId}>
													<Grid item xs={12}>
														<Typography
															fontWeight={600}
															fontSize={18}
															color="text.primary"
														>
															{handleGetFundName(fundId)}
														</Typography>
													</Grid>
													<Grid item xs={12} pb={2}>
														<Grid container spacing={3}>
															{portcos.map(
																({
																	id,
																	name,
																	portco,
																	address,
																	dashboardsCount,
																	tasksCount,
																}: PortcoType) => (
																	<Grid item xs={12} sm={6} md={4} xl={3} key={portco.id}>
																		<PortfolioCard
																			organizationId={id!}
																			handleSetAnchorEl={(event) => {
																				handleSetAnchor(event);
																				setSelectedPortcoId(id as string);
																			}}
																			status={portco.status || ''}
																			industry={
																				portco.industry &&
																				typeof portco.industry === 'object'
																					? portco.industry.name
																					: ''
																			}
																			canEdit={isSuperAdmin}
																			phase={
																				portco.phase && typeof portco.phase === 'object'
																					? portco.phase.name
																					: ''
																			}
																			description={name}
																			detail={{
																				City: address || '',
																				'Home Office City':
																					portco.homeOfficeAddress || '',
																				'Investment Type':
																					portco.investmentType &&
																					typeof portco.investmentType === 'object'
																						? portco.investmentType.name
																						: '',
																				'Investment Date': portco.investmentDate
																					? dayjs(portco.investmentDate).format(
																							'MM/DD/YYYY',
																					  )
																					: '',
																			}}
																			links={{
																				Dashboards: dashboardsCount,
																				Tasks: tasksCount,
																			}}
																		/>
																	</Grid>
																),
															)}
														</Grid>
													</Grid>
												</Grid>
											),
										)}
									</Grid>
								</Grid>
							))}

							{isLoadingPortco && (
								<Box sx={{ textAlign: 'center', pt: 1 }}>
									<Loader backdrop={false} />
								</Box>
							)}
							<div ref={loaderRef} />
						</Grid>
					) : (
						<Grid
							item
							xs={12}
							height={
								!isFilterSelected ? '100%' : `calc(100% - ${isGP ? '78px' : '136px'})`
							}
						>
							<Grid container height="100%">
								<NoData
									primaryText={
										!isFilterSelected && isSuperAdmin
											? "You haven't added any portfolio companies"
											: 'No portfolio companies'
									}
									secondaryText={
										!isFilterSelected && isSuperAdmin
											? 'Create a portfolio company to get started'
											: ''
									}
									btnText={'Create Portfolio Company'}
									btnHandler={() => setIsPortcoModalOpen(true)}
									canEdit={!isFilterSelected && isSuperAdmin}
								/>
							</Grid>
						</Grid>
					)}
				</Grid>
			</Box>

			<Menu
				items={[
					{
						name: 'Manage',
						onClick: handleUpdatePortcoModal,
					},
					{
						name: 'Delete',
						onClick: handleOpenDeleteModal,
					},
				]}
				anchorEl={anchorEl}
				handleClose={handleRemoveAnchor}
			/>

			<ManagePortfolioModal
				open={isPortcoModalOpen}
				handleClose={handleClosePortcoModal}
				title="Manage Portfolio Company"
				btnTitle={`${isUpdate ? 'Update' : 'Save'} Portfolio Company`}
				submitPortco={submitPortco}
				phaseOptions={phaseOptions}
				loading={isLoadingPortco}
				industryOptions={industryOptions}
				investmentTypeOptions={investmentTypeOptions}
				generalPartnerOptions={generalPartnerOptions}
				fundOptions={fundOptions}
				isLoadingOrganizations={isLoadingOrganizations}
				handleSearchGPs={debounce(searchGPsCallback, 500)}
				handleGetFundsByGPId={handleGetFundsByGPId}
				selectedPortco={selectedPortco}
			/>
			<DeleteModal
				handleClose={handleCloseDeleteModal}
				open={openDeleteModal}
				handleDelete={handleDeletePortco}
				title="Delete Portfolio Company?"
				actionBtnTitle="Delete Portfolio Company"
				entityName="portfolio company"
			/>
		</>
	);
};

export default PortfolioCompanies;
