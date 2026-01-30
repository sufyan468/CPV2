import React from 'react';
import { Grid } from '@mui/material';
import { useSelector } from 'react-redux';
import { SecondaryHeader } from '@/components';
import Metric from './Metrics';
import Progress from './Progress';
import NeedAttention from './NeedAttention';
import RecommendedResources from './RecommendedResources';
import Live from './Live';
import Guides from './Guides';
import { RootState } from '@/store/slices';

const Overview = () => {
	const { data: user } = useSelector((state: RootState) => state.me);
	const isSuperAdmin = user?.isSuperAdmin;

	return (
		<>
			<SecondaryHeader title="Home" showSearch={false} showPrimaryBtn={false} />
			<Grid container wrap="nowrap" height="calc(100% - 136px)" bgcolor="#F9F9FB">
				<Grid item xs={12}>
					<Grid container spacing={2} overflow="auto" p={3}>
						{/* <Grid item xs={6}>
							<EsgAssessment />
						</Grid> */}
						<Grid item xs={6}>
							<RecommendedResources />
						</Grid>
						{!isSuperAdmin && (
							<Grid item xs={6}>
								<NeedAttention />
							</Grid>
						)}
						<Grid item xs={6}>
							<Guides />
						</Grid>
						<Grid item xs={6}>
							<Live />
						</Grid>
						{/* <Grid item xs={6}>
							<Products />
						</Grid> */}
						{!isSuperAdmin && (
							<>
								<Grid item xs={12}>
									<Progress />
								</Grid>

								<Grid item xs={12}>
									<Metric />
								</Grid>
							</>
						)}
					</Grid>
				</Grid>
			</Grid>
		</>
	);
};

export default Overview;
