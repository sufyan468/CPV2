import React from 'react';
import Image from 'next/image';
import { Grid, Typography, Theme } from '@mui/material';
import { Button } from '@/components';
import PinIcon from '@/assets/icons/Pin.svg';
import EsgImage from '@/assets/icons/Chart.svg';

const styles = {
	container: {
		backgroundColor: (theme: Theme) => theme.palette.common.white,
		padding: 3,
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
		borderRadius: '4px',
		flexWrap: 'nowrap',
	},
	heading: { fontSize: '18px', lineHeight: '21.6px', color: 'text.primary' },
	text: { color: 'text.primary', fontSize: '13px', lineHeight: '15.6px' },
	chip: {
		backgroundColor: '#F5F5F5',
		padding: '2px 10px',
		'& .MuiChip-label': {
			color: '#151515',
			fontSize: '12px',
			lineHeight: '14.4px',
		},
	},
	btn: {
		color: 'text.secondary',
		borderColor: 'text.secondary',
		padding: '5px 20px',
		lineHeight: '15.6px',
	},
};

const EsgAssessment = () => {
	return (
		<Grid
			container
			sx={{ ...styles.container, height: '465px' }}
			direction="column"
			gap={3}
		>
			<Grid item>
				<Grid
					container
					justifyContent="space-between"
					alignItems="center"
					flexWrap="nowrap"
				>
					<Grid item>
						<Typography sx={styles.heading}>ESG Assessment 2022</Typography>
					</Grid>
					<Grid item>
						<Grid container alignItems="center" gap={1}>
							<Button
								text="Download Playbook"
								variant="outlined"
								customStyles={styles.btn}
							/>
							<Image src={PinIcon} height={30} width={30} alt="icon" />
						</Grid>
					</Grid>
				</Grid>
			</Grid>
			<Grid item sx={{ overflow: 'hidden' }}>
				<Image src={EsgImage} alt="icon" />
			</Grid>
		</Grid>
	);
};

export default EsgAssessment;
