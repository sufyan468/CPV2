import React, { useEffect, useState, useCallback, useRef, FC } from 'react';
import { Box, Grid } from '@mui/material';
import { useSelector } from 'react-redux';
import { Card, DeleteModal, Loader, Menu, NoData } from '@/components';
import { FundType, GeneralPartnerType, PaginationMetaType } from '@/utils/types';
import { useFundService } from '@/store/services/fund.service';
import { PAGINATION_INITIAL_STATE } from '@/utils/constants';
import { debounce, groupBy, isEmpty } from 'lodash';
import { Typography } from '@mui/material';
import { useOrganizationService } from '@/store/services/organization.service';
import { ManageFundModal } from './ManageFundModal';
import { useImageUpload } from '@/hooks/useImageUpload';
import { RootState } from '@/store/slices';

type FundProps = {
	isFundModalOpen: boolean;
	setIsFundModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const Funds: FC<FundProps> = ({ isFundModalOpen, setIsFundModalOpen }) => {
	const [funds, setFunds] = useState<FundType[]>([]);
	const [groupFunds, setGroupFunds] = useState<Record<string, any>>([]);
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const [paginationMeta, setPaginationMeta] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);
	const loaderRef = useRef<HTMLDivElement | null>(null);
	const [openDeleteModal, setOpenDeleteModal] = useState(false);
	const [generalPartnerOptions, setGeneralPartnerOptions] = useState([]);
	const [selectedFund, setSelectedFund] = useState<FundType | null>(null);
	const [selectedFundId, setSelectedFundId] = useState<string>('');
	const [isImageUpload, setIsImageUpload] = useState(false);

	const { getFunds, createFund, updateFund, deleteFund, isLoadingFunds } =
		useFundService();
	const { searchOrganizations, isLoadingOrganizations } = useOrganizationService();
	const { handleImageUpload } = useImageUpload();

	const user = useSelector((state: RootState) => state.me.data);
	const isSuperAdmin = user?.isSuperAdmin;
	const isUpdate = !isEmpty(selectedFund);

	const handleSetAnchor = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
	};

	const handleRemoveAnchor = () => {
		setAnchorEl(null);
	};

	const handleImageUploading = (loading: boolean) => {
		setIsImageUpload(loading);
	};

	const searchGPs = useCallback(
		async (value?: string) => {
			const data = await searchOrganizations(
				value?.length ? { search: value.toLowerCase(), level: 'gp' } : { level: 'gp' },
			);
			setGeneralPartnerOptions(data);
		},
		[searchOrganizations],
	);

	useEffect(() => {
		if (isFundModalOpen) {
			searchGPs();
		}
	}, [isFundModalOpen, searchGPs]);

	const handleInfiniteScroll = useCallback(
		(entries: IntersectionObserverEntry[]) => {
			const target = entries[0];
			if (target.isIntersecting && !isLoadingFunds && paginationMeta.hasNextPage) {
				setPaginationMeta((prev) => ({ ...prev, page: prev.page + 1 }));
			}
		},
		[isLoadingFunds, paginationMeta.hasNextPage],
	);

	useEffect(() => {
		const groupFunds = groupBy(funds, 'organization.id');
		setGroupFunds(groupFunds);
	}, [funds]);

	const handleGetFunds = useCallback(
		async (page: number) => {
			const result = await getFunds(page);
			setFunds((prev) => [...prev, ...result.data]);
			setPaginationMeta(result.meta);
		},
		[getFunds],
	);

	useEffect(() => {
		handleGetFunds(paginationMeta.page);
	}, [handleGetFunds, paginationMeta.page]);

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

	const handleGetGpName = (id: string) => {
		return funds.find((fund) => fund?.organization?.id === id)?.organization?.name;
	};

	const submitFund = async (data: FundType, resetForm: () => void) => {
		const imgUrl = await handleImageUpload(data.file, handleImageUploading);
		const reqData = {
			name: data.name.trim(),
			imgUrl,
			organization: data.generalPartner,
			investmentAmount: data?.investmentAmount?.trim() || null,
		};

		isUpdate
			? await updateFund(selectedFund.id as string, reqData as FundType)
			: await createFund(reqData as FundType);

		setFunds([]);
		handleGetFunds(1);
		handleCloseFundModal();
		resetForm();
	};

	const handleUpdateFundModal = () => {
		setIsFundModalOpen(true);
		const data = funds.find((fund) => fund.id === selectedFundId);

		if (!isEmpty(data))
			setSelectedFund({
				id: data.id,
				name: data.name,
				file: data?.imgUrl || '',
				generalPartner: data.organization as GeneralPartnerType,
				investmentAmount: data.investmentAmount || '',
			});
	};

	const handleCloseFundModal = () => {
		setIsFundModalOpen(false);
		setSelectedFund(null);
		setSelectedFundId('');
	};

	const handleOpenDeleteModal = () => {
		setOpenDeleteModal(true);
	};

	const handleCloseDeleteModal = () => {
		setOpenDeleteModal(false);
	};

	const handleDeleteFund = async () => {
		await deleteFund(selectedFundId);
		setFunds([]);
		handleGetFunds(1);
		handleCloseDeleteModal();
	};

	if (isLoadingFunds) {
		return <Loader />;
	}

	return (
		<>
			<Box height="100%">
				{funds.length ? (
					<Grid container height={'100%'}>
						<Grid item xs={12} overflow={'auto'} p={3}>
							{Object.entries(groupFunds).map(([key, funds]) => (
								<Grid container key={key}>
									<Grid item xs={12}>
										<Typography
											fontWeight={600}
											fontSize={24}
											color="text.primary"
											pb={2}
										>
											{handleGetGpName(key)}
										</Typography>
									</Grid>
									<Grid item xs={12} pb={2}>
										<Grid container spacing={3}>
											{React.Children.toArray(
												funds.map((fund: FundType) => (
													<Grid item xs={12} sm={6} md={4} xl={3}>
														<Card
															handleSetAnchorEl={(event) => {
																handleSetAnchor(event);
																setSelectedFundId(fund.id as string);
															}}
															statistics={[
																{
																	name: 'Investment Amount',
																	value: fund.investmentAmount
																		? `${fund.investmentAmount} M`
																		: 0,
																},
																{
																	name: 'Portfolio Companies',
																	value: fund.portfolioCount as number,
																},
																{
																	name: 'ESG Score',
																	value: 0,
																},
															]}
															description={fund.name}
															imageUrl={fund.imgUrl || ''}
															canEdit={isSuperAdmin}
														/>
													</Grid>
												)),
											)}
										</Grid>
									</Grid>
								</Grid>
							))}
						</Grid>
						{isLoadingFunds && (
							<Box sx={{ textAlign: 'center', pt: 1 }}>
								<Loader backdrop={false} />
							</Box>
						)}
						<div ref={loaderRef} />
					</Grid>
				) : (
					<Grid container height="100%">
						<NoData
							primaryText={isSuperAdmin ? 'You haven’t added any funds' : 'No funds'}
							secondaryText={isSuperAdmin ? 'Create a fund to get started' : ''}
							btnText="Create Fund"
							btnHandler={() => setIsFundModalOpen(true)}
							canEdit={isSuperAdmin}
						/>
					</Grid>
				)}
			</Box>
			<Menu
				items={[
					{
						name: 'Manage',
						onClick: handleUpdateFundModal,
					},
					{
						name: 'Delete',
						onClick: handleOpenDeleteModal,
					},
				]}
				anchorEl={anchorEl}
				handleClose={handleRemoveAnchor}
			/>

			<DeleteModal
				handleClose={handleCloseDeleteModal}
				open={openDeleteModal}
				handleDelete={handleDeleteFund}
				title="Delete Fund?"
				actionBtnTitle="Delete Fund"
				entityName="fund"
			/>

			<ManageFundModal
				open={isFundModalOpen}
				handleClose={handleCloseFundModal}
				title="Manage Fund"
				btnTitle={`${isUpdate ? 'Update' : 'Save'} Fund`}
				submitFund={submitFund}
				loading={isLoadingFunds || isImageUpload}
				generalPartnerOptions={generalPartnerOptions}
				isLoadingOrganizations={isLoadingOrganizations}
				handleSearchOrganizations={debounce(searchGPs, 500)}
				selectedFund={selectedFund}
			/>
		</>
	);
};

export default Funds;
