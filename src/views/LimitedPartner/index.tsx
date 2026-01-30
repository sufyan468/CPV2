import React, { useEffect, useState, useCallback } from 'react';
import { Grid, Box } from '@mui/material';
import { isEmpty } from 'lodash';
import { Menu, NoData, Pagination, Card, SecondaryHeader, Loader } from '@/components';
import { ManageLimitedPartnerModal } from '@/views/LimitedPartner/ManageLimitedPartnerModal';
import { PAGINATION_INITIAL_STATE } from '@/utils/constants';
import { idsToString, getCountries } from '@/utils/helpers';
import {
	CreateLimitedPartner,
	LimitedPartnerType,
	LimitedPartnerModal,
	PaginationMetaType,
	SelectOptionsType,
} from '@/utils/types';
import { useLimitedPartnerService } from '@/store/services/limitedPartner.service';
import { useImageUpload } from '@/hooks/useImageUpload';

const LimitedPartners = () => {
	const [imageUploading, setImageUploading] = useState<boolean>(false);
	const [imageUploadProgress, setImageUploadProgress] = useState<number>(0);
	const [limitedPartnerModal, setLimitedPartnerModal] = useState<boolean>(false);
	const [limitedPartners, setLimitedPartners] = useState<LimitedPartnerType[]>([]);
	const [selectedLimitedPartnerIndex, setSelectedLimitedPartnerIndex] =
		useState<number>(-1);
	const [selectedLimitedPartner, setSelectedLimitedPartner] =
		useState<LimitedPartnerModal | null>(null);
	const [paginationMeta, setPaginationMeta] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);
	const { handleImageUpload } = useImageUpload();

	const isUpdate = !isEmpty(selectedLimitedPartner);

	//TODO: Need to use that in future
	// const [openArchiveModal, setOpenArchiveModal] = useState(false);
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const {
		getLimitedPartners: getLimitedPartnersService,
		updateLimitedPartner,
		createLimitedPartner,
		isLoadingLimitedPartners,
	} = useLimitedPartnerService();

	const getLimitedPartners = useCallback(
		async (page: number) => {
			const result = await getLimitedPartnersService(page);
			setLimitedPartners(result.data);
			setPaginationMeta(result.meta);
		},
		[getLimitedPartnersService],
	);

	useEffect(() => {
		getLimitedPartners(PAGINATION_INITIAL_STATE.page);
	}, [getLimitedPartners]);

	const handlePageChange = (_event: React.ChangeEvent<unknown>, page: number) => {
		getLimitedPartners(page);
	};

	const handleOpenLimitedPartnerModal = () => {
		setLimitedPartnerModal(true);
	};

	const handleUpdateLimitedPartnerModal = () => {
		setLimitedPartnerModal(true);
		const lp = limitedPartners[selectedLimitedPartnerIndex as number];
		setSelectedLimitedPartner({
			id: lp.id,
			name: lp.name,
			address: lp.address,
			file: lp.imgUrl,
			countries: getCountries().filter(
				(item) => lp.countries?.split(',').includes(item.id),
			) as {
				name: string;
				id: string;
			}[],
			status: lp.status,
		});
	};

	const handleCloseLimitedPartnerModal = () => {
		setLimitedPartnerModal(false);
		setSelectedLimitedPartner(null);
		setSelectedLimitedPartnerIndex(-1);
	};

	const handleSetAnchor = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
	};

	//TODO: Need to use that in future
	// const handleOpenArchiveModal = () => {
	// 	setOpenArchiveModal(true);
	// };

	// const handleCloseArchiveModal = () => {
	// 	setOpenArchiveModal(false);
	// };

	const handleRemoveAnchor = () => {
		setAnchorEl(null);
	};

	const handleImageUploadProgress = (progress: number) => {
		setImageUploadProgress(progress);
	};

	const handleImageUploading = (loading: boolean) => {
		setImageUploading(loading);
	};

	const handleLimitedPartner = async (
		limitedPartner: LimitedPartnerModal,
		resetForm: () => void,
	) => {
		const imgUrl = await handleImageUpload(
			limitedPartner.file,
			handleImageUploading,
			handleImageUploadProgress,
		);
		const reqData = {
			name: limitedPartner.name.trim(),
			address: limitedPartner.address?.trim(),
			status: limitedPartner.status,
			level: 'lp',
			imgUrl,
			countries: idsToString(limitedPartner.countries as SelectOptionsType[]),
		};

		const data = isUpdate
			? await updateLimitedPartner(
					selectedLimitedPartner.id,
					reqData as CreateLimitedPartner,
			  )
			: await createLimitedPartner(reqData as CreateLimitedPartner);

		if (!isEmpty(data)) {
			getLimitedPartners(paginationMeta.page);
		}
		handleCloseLimitedPartnerModal();
		resetForm();
	};

	if (isLoadingLimitedPartners && !limitedPartnerModal) {
		return <Loader />;
	}

	return (
		<>
			<Box height="100%">
				{limitedPartners.length ? (
					<Grid container height={'100%'}>
						<Grid item xs={12}>
							<SecondaryHeader
								primaryBtnText="Add Limited Partner"
								primaryBtnHandler={handleOpenLimitedPartnerModal}
								title="Limited Partners"
								searchPlaceholder="Search limited partners..."
							/>
						</Grid>
						{/* TODO */}
						{/* <Grid item xs={12}>
							<FilterChips chips={['Filter', 'Status']} />
						</Grid> */}
						<Grid item xs={12} height="calc(100% - 151px)" overflow={'auto'} p={3}>
							<Grid container spacing={3}>
								{React.Children.toArray(
									limitedPartners.map((limitedPartner: LimitedPartnerType, index) => (
										<Grid item xs={12} sm={6} md={4} xl={3}>
											<Card
												handleSetAnchorEl={(event) => {
													handleSetAnchor(event);
													setSelectedLimitedPartnerIndex(index);
												}}
												statistics={[
													{
														name: 'General Partners',
														value: limitedPartner.gpCount,
													},
													{
														name: 'Portfolio Companies',
														value: limitedPartner.portfolioCount,
													},
													{
														name: 'ESG Score',
														value: 0,
													},
												]}
												status={limitedPartner.status}
												description={limitedPartner.name}
												imageUrl={limitedPartner.imgUrl}
											/>
										</Grid>
									)),
								)}
							</Grid>
						</Grid>
						<Grid item xs={12}>
							<Pagination
								totalPages={paginationMeta.pageCount}
								currentPage={paginationMeta.page}
								onChangeHandler={handlePageChange}
							/>
						</Grid>
					</Grid>
				) : (
					<Grid container height="100%">
						<NoData
							primaryText="You haven’t added any Limited Partners"
							secondaryText="Create a Limited Partner to get started"
							btnText="Create Limited Partner"
							btnHandler={handleOpenLimitedPartnerModal}
							canEdit={true}
						/>
					</Grid>
				)}
			</Box>
			<Menu
				items={[
					// {
					// 	name: 'View',
					// 	onClick: () => {},
					// },
					{
						name: 'Manage',
						onClick: handleUpdateLimitedPartnerModal,
					},
					// {
					// 	name: 'Archive',
					// 	onClick: handleOpenArchiveModal,
					// },
				]}
				anchorEl={anchorEl}
				handleClose={handleRemoveAnchor}
			/>

			<ManageLimitedPartnerModal
				open={limitedPartnerModal}
				title={'Manage Limited Partner'}
				imageUploadProgress={imageUploadProgress}
				handleLimitedPartner={handleLimitedPartner}
				handleClose={handleCloseLimitedPartnerModal}
				selectedLimitedPartner={selectedLimitedPartner}
				loading={isLoadingLimitedPartners || imageUploading}
				btnTitle={`${isUpdate ? 'Update' : 'Save'} Limited Partner`}
			/>

			{/* TODO: Need to use that in future */}
			{/* <ArchiveModal
				btnTitle="Archive Limited Partner"
				title="Archive Limited Partner?"
				handleArchived={() => {}}
				handleClose={handleCloseArchiveModal}
				open={openArchiveModal}
				isLoading={false}
				archivedEntity="Limited Partner"
			/> */}
		</>
	);
};

export default LimitedPartners;
