import React from 'react';
import { Box, Typography, Grid, Avatar, Theme } from '@mui/material';

export const ActivityContent = () => {
	const activityLog = [1, 2, 3, 4, 5];
	return (
		<Box>
			<Typography
				fontSize="18px"
				color={(theme: Theme) => theme.textColor.primary}
				mb="16px"
			>
				Activity Log
			</Typography>
			<Grid
				container
				gap="24px"
				direction="column"
				sx={{
					maxWidth: '638px',
					borderLeft: (theme: Theme) => `1px solid ${theme.palette.primary.main}`,
				}}
			>
				{activityLog &&
					activityLog.map((item) => (
						<Grid
							container
							key={item}
							alignItems="start"
							p="16px"
							gap="8px"
							wrap="nowrap"
						>
							<Grid item>
								<Avatar
									alt="Remy Sharp"
									src="https://mui.com/static/images/avatar/1.jpg"
									sx={{ height: '32px', width: '32px' }}
								/>
							</Grid>
							<Grid item flexGrow={1}>
								<Grid container alignItems="center" gap="3px">
									<Typography
										fontSize="13px"
										lineHeight="16px"
										color={(theme: Theme) => theme.palette.text.primary}
										fontWeight="600"
									>
										Cody Miles{' '}
									</Typography>
									<Typography
										fontSize="13px"
										lineHeight="16px"
										color={(theme: Theme) => theme.palette.text.primary}
									>
										modified Task Summary
									</Typography>
								</Grid>
								<Typography
									mb={1}
									fontSize="12px"
									lineHeight="14px"
									color={(theme: Theme) => theme.borderColor.divider}
								>
									Aug 10, 2027 | 4:00 PM CDT
								</Typography>
								<Typography
									mt={1}
									fontSize="14px"
									fontWeight="400"
									color={(theme: Theme) => theme.palette.text.primary}
								>
									Lorem Ipsum is simply dummy text of the printing and typesetting
									industry. Lorem Ipsum has been the industrys standard dummy text
								</Typography>
							</Grid>
						</Grid>
					))}
			</Grid>
		</Box>
	);
};
