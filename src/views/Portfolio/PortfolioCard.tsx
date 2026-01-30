import React from 'react';
import Link from 'next/link';
import {
	Grid,
	Card as MuiCard,
	CardContent,
	Typography,
	Box,
	IconButton,
	Tooltip,
	Theme,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Chip } from '@/components';

type CardPropsType = {
	organizationId: string;
	canEdit?: boolean;
	description: string;
	detail: Record<string, any>;
	links: Record<string, any>;
	status: string;
	industry: string;
	phase: string;
	handleSetAnchorEl: (_event: React.MouseEvent<HTMLElement>) => void;
};

const styles = {
	card: {
		boxShadow: 'none',
		position: 'relative',
		borderRadius: '8px',
		height: '100%',
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
	},
	cardMenuIcon: {
		height: '40px',
		width: '40px',
		position: 'absolute',
		top: '16px',
		right: '16px',
	},
	description: {
		fontSize: '18px',
		lineHeight: '21.6px',
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		display: '-webkit-box',
		WebkitLineClamp: '2',
		WebkitBoxOrient: 'vertical',
	},
	statusChip: {
		borderRadius: '4px',
	},
	inactive: { backgroundColor: (theme: Theme) => theme.chip.invited },
	exited: { backgroundColor: (theme: Theme) => theme.palette.error.main },
	dueDiligence: { backgroundColor: (theme: Theme) => theme.palette.text.primary },
	industry: {
		color: (theme: Theme) => theme.palette.text.secondary,
		border: (theme: Theme) => `1px solid ${theme.palette.text.secondary}`,
		backgroundColor: 'unset',
		height: '22px',
		'& .MuiChip-label': {
			padding: '8px 10px',
		},
	},
	phase: {
		color: (theme: Theme) => theme.palette.text.primary,
		backgroundColor: (theme: Theme) => theme.palette.secondary.main,
		'& .MuiChip-label': {
			padding: '2px 10px',
		},
	},
	border: {
		borderBottom: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
	},
};

export const PortfolioCard = (props: CardPropsType) => {
	const {
		organizationId,
		canEdit = true,
		handleSetAnchorEl,
		description = '',
		detail,
		links,
		status,
		industry,
		phase,
	} = props;

	const menuClickHandler = (event: React.MouseEvent<HTMLElement>) => {
		handleSetAnchorEl(event);
	};

	return (
		<MuiCard sx={styles.card}>
			<CardContent sx={{ padding: 0 }}>
				<Box sx={{ bgcolor: 'secondary.main', padding: 2 }}>
					<Grid container>
						<Grid item xs={10}>
							<Tooltip title={<Typography fontSize="14px">{description}</Typography>}>
								<Typography sx={styles.description}>{description}</Typography>
							</Tooltip>
						</Grid>
					</Grid>
					<Grid container gap={1} pt={2} alignItems="center">
						<Chip
							label={status}
							customStyle={() => ({
								...styles.statusChip,
								...(status === 'inactive' && styles.inactive),
								...(status === 'exited' && styles.exited),
								...(status === 'due_diligence' && styles.dueDiligence),
							})}
						/>
						{industry && (
							<>
								<Typography fontSize="12px" lineHeight="14.4px">
									•
								</Typography>
								<Chip label={industry} customStyle={styles.industry} />
							</>
						)}
					</Grid>
				</Box>
				<Box sx={{ padding: 2 }}>
					<Grid
						container
						justifyContent="space-between"
						alignItems="center"
						sx={{ ...styles.border, padding: '8px 0px' }}
					>
						<Chip label="Current Phase" customStyle={styles.phase} />
						<Typography fontSize="14px" lineHeight="21px">
							{phase}
						</Typography>
					</Grid>
					<Grid container sx={{ ...styles.border, padding: '16px 0px' }} gap={1}>
						{Object.entries(detail).map(([key, value], index) => (
							<Grid
								item
								container
								justifyContent="space-between"
								flexWrap="nowrap"
								gap={1}
								key={`${index}`}
							>
								<Typography fontWeight={600} fontSize="13px">
									{key}
								</Typography>
								<Typography fontSize="14px">{value}</Typography>
							</Grid>
						))}
					</Grid>
					<Grid container pt={2}>
						{Object.entries(links).map(([key, value], index) => (
							<Grid item xs={6} key={`${index}`}>
								<Link
									href={
										key === 'Tasks'
											? `/tasks/all?organizationId=${organizationId}`
											: `/dashboards?organizationId=${organizationId}`
									}
								>
									<Grid item container justifyContent="center" pb={1}>
										<Typography
											color={(theme: Theme) => theme.textColor.primary}
											fontSize="18px"
										>
											{value}
										</Typography>
									</Grid>
									<Grid item container justifyContent="center">
										<Typography
											color={(theme: Theme) => theme.textColor.primary}
											fontSize="12px"
										>
											{key}
										</Typography>
									</Grid>
								</Link>
							</Grid>
						))}
					</Grid>
				</Box>
			</CardContent>

			{canEdit && (
				<Grid
					container
					justifyContent="center"
					alignItems="center"
					sx={styles.cardMenuIcon}
					onClick={menuClickHandler}
				>
					<IconButton sx={{ cursor: 'pointer' }}>
						<MoreVertIcon />
					</IconButton>
				</Grid>
			)}
		</MuiCard>
	);
};
