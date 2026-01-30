import React, { useCallback, useEffect, useState } from 'react';
import { Grid, Box } from '@mui/material';
import { isEmpty } from 'lodash';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/slices';
import { ManageGeneralPartnerModal } from './ManageGeneralPartnerModal';
import { Menu, NoData, Pagination, Card, SecondaryHeader, Loader } from '@/components';

import {
	CreateGeneralPartner,
	GeneralPartnerModal,
	GeneralPartnerType,
	LimitedPartnerType,
	PaginationMetaType,
	SelectOptionsType,
} from '@/utils/types';
import { useGeneralPartnerService } from '@/store/services/generalPartner.service';
import { useImageUpload } from '@/hooks/useImageUpload';
import { PAGINATION_INITIAL_STATE } from '@/utils/constants';
import { idsToString, getCountries } from '@/utils/helpers';

const GeneralPartners = () => {
	const [imageUploading, setImageUploading] = useState<boolean>(false);
	const [imageUploadProgress, setImageUploadProgress] = useState<number>(0);
	const [generalPartnerModal, setGeneralPartnerModal] = useState<boolean>(false);
	const [generalPartners, setGeneralPartners] = useState<GeneralPartnerType[]>([]);
	const [selectedGeneralPartner, setSelectedGeneralPartner] =
		useState<GeneralPartnerModal | null>(null);
	const [selectedGeneralPartnerIndex, setSelectedGeneralPartnerIndex] =
		useState<number>(-1);
	const [paginationMeta, setPaginationMeta] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);
	const { data: user } = useSelector((state: RootState) => state.me);
	const {
		getGeneralPartners: getGeneralPartnersService,
		createGeneralPartner,
		updateGeneralPartner,
		isLoadingGeneralPartners,
	} = useGeneralPartnerService();
	const { handleImageUpload } = useImageUpload();
	const isUpdate = !isEmpty(selectedGeneralPartner);

	//TODO: Need to use that in future
	// const [openArchiveModal, setOpenArchiveModal] = useState(false);
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

	const getGeneralPartners = useCallback(
		async (page: number) => {
			const result = await getGeneralPartnersService(page);
			setGeneralPartners(result.data);
			setPaginationMeta(result.meta);
		},
		[getGeneralPartnersService],
	);

	useEffect(() => {
		getGeneralPartners(PAGINATION_INITIAL_STATE.page);
	}, [getGeneralPartners]);

	const handleCloseGeneralPartnerModal = () => {
		setGeneralPartnerModal(false);
		setSelectedGeneralPartner(null);
		setSelectedGeneralPartnerIndex(-1);
	};

	const handleOpenGeneralPartnerModal = () => {
		setGeneralPartnerModal(true);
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

	const handlePageChange = (_event: React.ChangeEvent<unknown>, page: number) => {
		getGeneralPartners(page);
	};

	const handleImageUploadProgress = (progress: number) => {
		setImageUploadProgress(progress);
	};

	const handleImageUploading = (loading: boolean) => {
		setImageUploading(loading);
	};

	const handleGeneralPartner = async (
		generalPartner: GeneralPartnerModal,
		resetForm: () => void,
	) => {
		const imgUrl = await handleImageUpload(
			generalPartner.file,
			handleImageUploading,
			handleImageUploadProgress,
		);
		const reqData = {
			name: generalPartner.name.trim(),
			address: generalPartner.address?.trim(),
			status: generalPartner.status,
			aum: generalPartner.aum,
			parentOrganization: generalPartner.limitedPartner,
			level: 'gp',
			imgUrl,
			countries: idsToString(generalPartner.countries as SelectOptionsType[]),
		};

		const data = isUpdate
			? await updateGeneralPartner(
					selectedGeneralPartner.id,
					reqData as CreateGeneralPartner,
			  )
			: await createGeneralPartner(reqData as CreateGeneralPartner);

		if (!isEmpty(data)) {
			getGeneralPartners(paginationMeta.page);
		}
		handleCloseGeneralPartnerModal();
		resetForm();
	};

	const handleUpdateGeneralPartnerModal = () => {
		setGeneralPartnerModal(true);
		const gp = generalPartners[selectedGeneralPartnerIndex as number];

		setSelectedGeneralPartner({
			id: gp.id,
			name: gp.name,
			address: gp.address,
			file: gp.imgUrl,
			aum: gp.aum as string,
			limitedPartner: gp.parentOrganization as LimitedPartnerType,
			countries: getCountries().filter(
				(item) => gp.countries?.split(',').includes(item.id),
			) as {
				name: string;
				id: string;
			}[],
			status: gp.status,
		});
	};

	if (isLoadingGeneralPartners && !generalPartnerModal) {
		return <Loader />;
	}

	return (
		<>
			<Box height="100%">
				{generalPartners.length ? (
					<Grid container height="100%">
						<Grid item xs={12}>
							<SecondaryHeader
								showPrimaryBtn={user?.isSuperAdmin}
								primaryBtnText="Add General Partner"
								primaryBtnHandler={handleOpenGeneralPartnerModal}
								title="General Partners"
								searchPlaceholder="Search general partners..."
							/>
						</Grid>
						{/* TODO */}
						{/* <Grid item xs={12}>
							<FilterChips chips={['Filter', 'Status']} />
						</Grid> */}
						<Grid item xs={12} height="calc(100% - 151px)" overflow={'auto'} p={3}>
							<Grid container spacing={3}>
								{React.Children.toArray(
									generalPartners.map((generalPartner: GeneralPartnerType, index) => (
										<Grid item xs={12} sm={6} md={4} xl={3}>
											<Card
												canEdit={user?.isSuperAdmin}
												handleSetAnchorEl={(event) => {
													handleSetAnchor(event);
													setSelectedGeneralPartnerIndex(index);
												}}
												showTags
												funds={generalPartner.funds}
												statistics={[
													{
														name: 'Funds',
														value: generalPartner?.funds?.length || 0,
													},
													{
														name: 'Portfolio Companies',
														value: generalPartner?.portfolioCount || 0,
													},
													{
														name: 'ESG Score',
														value: 0,
													},
												]}
												status={generalPartner.status}
												description={generalPartner.name}
												imageUrl={generalPartner.imgUrl}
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
							primaryText={
								user?.isSuperAdmin
									? 'You haven’t added any General Partners'
									: 'No general partners'
							}
							secondaryText="Create a General Partner to get started"
							btnText="Create General Partner"
							btnHandler={handleOpenGeneralPartnerModal}
							canEdit={!!user?.isSuperAdmin}
						/>
					</Grid>
				)}
			</Box>
			<Menu
				items={[
					//TODO: Need to use that in future
					// {
					// 	name: 'View',
					// 	onClick: () => {},
					// },
					{
						name: 'Manage',
						onClick: handleUpdateGeneralPartnerModal,
					},
					// {
					// 	name: 'Archive',
					// 	onClick: handleOpenArchiveModal,
					// },
				]}
				anchorEl={anchorEl}
				handleClose={handleRemoveAnchor}
			/>
			<ManageGeneralPartnerModal
				open={generalPartnerModal}
				title={'Manage General Partner'}
				imageUploadProgress={imageUploadProgress}
				handleGeneralPartner={handleGeneralPartner}
				handleClose={handleCloseGeneralPartnerModal}
				selectedGeneralPartner={selectedGeneralPartner}
				loading={isLoadingGeneralPartners || imageUploading}
				btnTitle={`${isUpdate ? 'Update' : 'Save'} General Partner`}
			/>
			{/* TODO: Need to use that in future */}
			{/* <ArchiveModal
				btnTitle="Archive General Partner"
				title="Archive General Partner?"
				handleArchived={() => {}}
				handleClose={handleCloseArchiveModal}
				open={openArchiveModal}
				isLoading={false}
				archivedEntity="General Partner"
			/> */}
		</>
	);
};

export default GeneralPartners;
