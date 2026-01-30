import React, { FC, Fragment, useState } from 'react';
import router from 'next/router';
import moment from 'moment';
import { Box, Grid, Typography } from '@mui/material';
import { Chip, DataTable, Loader, Menu, NoData, Pagination } from '@/components';
import { formatPeriod } from '@/utils/helpers';
import { DashboardType, PaginationMetaType } from '@/utils/types';

type DashboardsTableProps = {
	canEdit?: boolean;
	dashboardsData: DashboardType[];
	isLoading?: boolean;
	onPageChange: (event: React.ChangeEvent<unknown>, page: number) => void;
	paginationMeta: PaginationMetaType;
	setIsDashboardModalOpen: (value: boolean) => void;
	setIsDeleteDashboardModalOpen: (value: boolean) => void;
	setDashboardData: (value: any) => void;
};

const tableHeaderCells = [
	{
		id: 'name',
		label: 'Name',
		sort: false,
	},
	{
		id: 'entity',
		label: 'Entity',
		sort: false,
	},
	{
		id: 'period',
		label: 'Period',
		sort: false,
	},
	{
		id: 'dateCreated',
		label: 'Date Created',
		sort: false,
	},
];

const DashboardsTable: FC<DashboardsTableProps> = ({
	canEdit,
	dashboardsData,
	isLoading,
	onPageChange,
	paginationMeta,
	setIsDashboardModalOpen,
	setIsDeleteDashboardModalOpen,
	setDashboardData,
}) => {
	const [selectedDashboardIndex, setSelectedDashboardIndex] = useState<number | null>(
		null,
	);
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

	const handleSetAnchor = (target: HTMLElement, index: number) => {
		setAnchorEl(target);
		setSelectedDashboardIndex(index);
	};

	const handleRemoveAnchor = () => {
		setAnchorEl(null);
	};

	const handleOpenManageDashboardModal = (dashboardData: DashboardType) => {
		setDashboardData(dashboardData);
		setIsDashboardModalOpen(true);
	};

	const handleOpenDeleteDashboardModal = (dashboardData: DashboardType) => {
		setDashboardData(dashboardData);
		setIsDeleteDashboardModalOpen(true);
	};

	const handleRowClick = (index: number) => {
		router.push(`/dashboards/${dashboardsData[index].friendlyId}`);
	};

	const formattedTableData = () => {
		return (
			dashboardsData.length > 0 &&
			dashboardsData.map((dashboard: DashboardType) => {
				return {
					name: (
						<Typography
							fontWeight={600}
							fontSize="14px"
							lineHeight="16.8px"
							color="text.primary"
						>
							{dashboard.name}
						</Typography>
					),
					entity: (
						<Typography fontSize="14px" lineHeight="16.8px" color="text.primary">
							{dashboard.fund?.name ?? dashboard.organization?.name}
						</Typography>
					),
					period: <Chip label={formatPeriod(dashboard.period)} />,
					dateCreated: (
						<Typography fontSize="14px" lineHeight="16.8px" color="#1A5360">
							{moment(dashboard.createdAt).format('MMM DD, YYYY')}
						</Typography>
					),
				};
			})
		);
	};

	return (
		<Fragment>
			{isLoading ? (
				<Grid
					container
					height="calc(100vh - 196px)"
					justifyContent="center"
					alignItems="center"
				>
					<Loader backdrop={false} />
				</Grid>
			) : dashboardsData.length > 0 ? (
				<Box height="calc(100vh - 270px)" overflow="auto">
					<DataTable
						canEdit={canEdit}
						data={formattedTableData()}
						handleRowClick={handleRowClick}
						headCells={tableHeaderCells}
						isRowClickable
						isSelectable={false}
						selected={selectedDashboardIndex}
						setSelected={setSelectedDashboardIndex}
						setAnchorEl={handleSetAnchor}
					/>
				</Box>
			) : (
				<Grid container height="calc(100vh - 196px)">
					<NoData
						btnText="Add Dashboard"
						canEdit={false}
						btnHandler={() => setIsDashboardModalOpen(true)}
						primaryText="You don't have any dashboards yet."
					/>
				</Grid>
			)}
			{dashboardsData.length > 0 && (
				<Pagination
					currentPage={paginationMeta.page}
					onChangeHandler={onPageChange}
					totalPages={paginationMeta.pageCount}
				/>
			)}
			<Menu
				items={[
					{
						name: 'Manage',
						onClick: () =>
							handleOpenManageDashboardModal(dashboardsData[selectedDashboardIndex!]),
					},
					{
						name: 'Delete',
						onClick: () =>
							handleOpenDeleteDashboardModal(dashboardsData[selectedDashboardIndex!]),
					},
				]}
				anchorEl={anchorEl}
				handleClose={handleRemoveAnchor}
			/>
		</Fragment>
	);
};

export default DashboardsTable;
