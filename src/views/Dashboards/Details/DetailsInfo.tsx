import React, { FC } from 'react';
import { Grid } from '@mui/material';
import moment from 'moment';
import { InfoContainer } from '@/components';
import { formatPeriod } from '@/utils/helpers';
import { DashboardType } from '@/utils/types';

type DetailsInfoPropType = {
	dashboard: DashboardType;
};

const DetailsInfo: FC<DetailsInfoPropType> = ({ dashboard }) => {
	const { organization, fund, visibleToUsers, visibleToRoles, period, createdAt } =
		dashboard;
	const infoItems = [
		{
			label: 'Entity',
			value: fund?.name ?? organization?.name,
		},
		{
			label: 'Period',
			value: formatPeriod(period!),
			type: 'chip',
		},
		{
			label: 'Date Created',
			value: moment(createdAt).format('MMM DD, YYYY'),
		},
		{
			label: 'Visible to Users',
			value: visibleToUsers,
			type: 'avatar',
		},
		{
			label: 'Visible to Roles',
			value: visibleToRoles?.map((role) => role.name),
			type: 'chip',
		},
	];

	return (
		<Grid container overflow="auto" height="100%" p={3} gap={2}>
			<Grid xs={12}>
				<InfoContainer infoItems={infoItems} />
			</Grid>
		</Grid>
	);
};

export default DetailsInfo;
