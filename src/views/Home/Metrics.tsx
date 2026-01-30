import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useDispatch, useSelector } from 'react-redux';
import { Grid, Theme, Typography, Skeleton } from '@mui/material';
import { Chip } from '@/components';
import MetricIcon from '@/assets/icons/Metric.svg';
import { useFundService } from '@/store/services/fund.service';
import { FundType } from '@/utils/types';
import { SET_CHIP_FILTER_VALUES } from '@/store/actions';
import { RootState } from '@/store/slices';

const styles = {
	container: {
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
	},
	textContainer: {
		padding: 3,
		backgroundColor: (theme: Theme) => theme.palette.common.white,
		borderBottom: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
	},
	text: {
		color: '#0D1D24',
		fontSize: '18px',
		lineHeight: '22px',
	},
	cardContainer: {
		padding: 3,
		borderRadius: '8px',
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
		backgroundColor: (theme: Theme) => theme.palette.common.white,
	},
	cardText: {
		fontSize: '14px',
		lineHeight: '21px',
		color: 'text.secondary',
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		display: '-webkit-box',
		WebkitLineClamp: '1',
		WebkitBoxOrient: 'vertical',
	},
	cardTextBold: {
		fontWeight: 600,
		fontSize: '28px',
		lineHeight: '33.6px',
	},
	chip: {
		'& .MuiChip-label': {
			color: '#4A573E',
			fontSize: '10px',
			lineHeight: '12px',
			textTransform: 'none',
		},
	},

	number: {
		fontSize: '24px',
		fontWeight: 'bold',
		lineHeight: '21px',
		color: '#000',
		alignText: 'center',
	},
};

const Metric = () => {
	const dispatch = useDispatch();
	const { chips } = useSelector((state: RootState) => state.filterChips);
	const { parentProgress, isLoadingFunds } = useFundService();
	const [funds, setFunds] = useState<FundType[]>([]);

	const getParentProgress = useCallback(async () => {
		const result = await parentProgress();
		setFunds(result);
	}, [parentProgress]);

	useEffect(() => {
		getParentProgress();
	}, [getParentProgress]);

	const calculateProgress = ({
		doneTaskCount,
		taskCount,
	}: {
		doneTaskCount: number;
		taskCount: number;
	}) => {
		if (taskCount === 0) return 0;
		return Math.round((doneTaskCount / taskCount) * 100);
	};

	if (isLoadingFunds)
		return <Skeleton variant="rectangular" width={'100%'} height={250} />;

	return (
		<>
			{funds.map((fund) => (
				<Grid container direction="column" sx={styles.container} key={fund.id} mb={2}>
					<Grid item>
						<Grid container gap={1} sx={styles.textContainer}>
							<Image src={MetricIcon} alt="icon" height={20} width={20} />
							<Typography sx={styles.text}>{fund.name} Progress</Typography>
						</Grid>
					</Grid>
					<Grid item>
						<Grid container spacing={1} p={3} rowSpacing={2}>
							{fund?.portcos?.map((portco: Record<string, any>) => (
								<Grid item key={`${fund.id}-${portco.id}`} xs={12} md={6} lg={3}>
									<Link
										onClick={() =>
											dispatch(
												SET_CHIP_FILTER_VALUES({
													chips: {
														...chips,
														...{ organization: portco.organization.id },
													},
												}),
											)
										}
										href={`/tasks/all?organizationId=${portco.organization.id}`}
									>
										<Grid container direction="column" gap={1} sx={styles.cardContainer}>
											<Grid item xs={6}>
												<Typography sx={styles.cardText} pb={1}>
													{portco.organization.name}
												</Typography>
											</Grid>

											<Grid item>
												<Grid
													container
													justifyContent="space-between"
													alignItems="center"
												>
													<Typography sx={styles.number}>
														{calculateProgress(portco.organization)} %
													</Typography>
													<Chip
														label={
															portco.organization.overDueTaskCount
																? `${portco.organization.overDueTaskCount} past due`
																: 'None past due'
														}
														customStyle={{
															...styles.chip,
															...{
																backgroundColor: portco.organization.overDueTaskCount
																	? '#EFAFAB'
																	: '#F1FFE1',
															},
														}}
													/>
												</Grid>
											</Grid>
										</Grid>
									</Link>
								</Grid>
							))}
						</Grid>
					</Grid>
				</Grid>
			))}
		</>
	);
};

export default Metric;
