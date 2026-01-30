import React from 'react';
import { Box, Typography, Theme } from '@mui/material';

export const NotesContent = () => {
	return (
		<Box>
			<Typography
				fontSize="18px"
				color={(theme: Theme) => theme.textColor.primary}
				mb="16px"
			>
				Notes
			</Typography>
		</Box>
	);
};
