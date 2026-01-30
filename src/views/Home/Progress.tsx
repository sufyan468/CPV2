import React, { useEffect, useCallback, useState } from 'react';
import { Grid, Skeleton, Theme, Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { Chip } from '@/components';
import ProgressIcon from '@/assets/icons/Progress.svg';
import { RootState } from '@/store/slices';
import { getDefaultAccount, snakeCaseToLabel } from '@/utils/helpers';
import { useTaskService } from '@/store/services/task.service';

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
		textTransform: 'capitalize',
	},
	chip: {
		'& .MuiChip-label': {
			color: 'text.primary',
			fontSize: '10px',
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

const Progress = () => {
	const { data: user } = useSelector((state: RootState) => state.me);
	const account = getDefaultAccount(user as any);
	const { childProgress, isLoadingTasks } = useTaskService();
	const [progress, setProgress] = useState<Record<string, any>>({});

	const getChildProgress = useCallback(async () => {
		const result = await childProgress();
		setProgress(result);
	}, [childProgress]);

	useEffect(() => {
		getChildProgress();
	}, [getChildProgress]);

	const formatChipText = (values: Record<string, any>) => {
		const { usertaskcount, overdueusertaskcount } = values;
		if (Number(usertaskcount) > 0) {
			if (Number(overdueusertaskcount) > 0) {
				return `${usertaskcount} ${
					usertaskcount === '1' ? 'is' : 'are'
				} yours and ${overdueusertaskcount} ${
					overdueusertaskcount === '1' ? 'is' : 'are'
				} overdue`;
			}
			return `${usertaskcount} ${usertaskcount === '1' ? 'is' : 'are'} yours`;
		} else {
			return 'None are yours';
		}
	};

	const chipColor = (values: Record<string, any>) => {
		return {
			backgroundColor: values.overdueusertaskcount ? '#EFAFAB' : '#F1FFE1',
		};
	};

	return (
		<Grid container direction="column" sx={styles.container}>
			<Grid item>
				<Grid container gap={1} sx={styles.textContainer}>
					<Image src={ProgressIcon} alt="icon" height={20} width={20} />
					<Typography sx={styles.text}>
						{account?.organization.name} Team Progress
					</Typography>
				</Grid>
			</Grid>
			<Grid item>
				<Grid container spacing={1} p={3} rowSpacing={2}>
					{isLoadingTasks ? (
						<>
							{[...new Array(3)].map((_, index) => (
								<Grid key={`${index}`} item xs={12} md={6} lg={4}>
									<Skeleton variant="rectangular" width={'100%'} height={108} />
								</Grid>
							))}
						</>
					) : (
						<>
							{Object.entries(progress).map(([key, values], index) => (
								<Grid key={`${index}`} item xs={12} md={6} lg={4}>
									<Link href={'/tasks/all'}>
										<Grid container sx={styles.cardContainer}>
											<Grid item xs={6}>
												<Typography sx={styles.cardText} pb={1}>
													{snakeCaseToLabel(key)}
												</Typography>
												<Chip
													label={formatChipText(values)}
													customStyle={{ ...styles.chip, ...chipColor(values) }}
												/>
											</Grid>
											<Grid item xs={6} container alignItems="center">
												<Typography sx={styles.number}>{values.taskcount}</Typography>
											</Grid>
										</Grid>
									</Link>
								</Grid>
							))}
						</>
					)}
				</Grid>
			</Grid>
		</Grid>
	);
};

export default Progress;
