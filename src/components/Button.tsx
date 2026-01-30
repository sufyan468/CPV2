import React from 'react';
import { LoadingButton as MuiButton } from '@mui/lab';

type ButtonPropsType = {
	variant?: 'text' | 'outlined' | 'contained';
	text: string;
	loading?: boolean;
	customStyles?: Record<string, any>;
	onClick?: () => void;
	disabled?: boolean;
	color?: 'primary' | 'inherit' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
	size?: 'small' | 'medium' | 'large';
	fullWidth?: boolean;
	startIcon?: React.ReactNode;
};

const styles = {
	button: {
		textTransform: 'capitalize',
		lineHeight: '16px',
		padding: '15px 20px',
		fontWeight: 600,
		fontSize: '13px',
	},
};

export const Button = ({
	variant = 'contained',
	text = '',
	loading = false,
	customStyles,
	color,
	size = 'medium',
	fullWidth = false,
	...props
}: ButtonPropsType) => {
	return (
		<MuiButton
			sx={{ ...styles.button, ...customStyles }}
			variant={variant}
			loading={loading}
			color={color}
			size={size}
			fullWidth={fullWidth}
			disableElevation
			{...props}
		>
			{text}
		</MuiButton>
	);
};
