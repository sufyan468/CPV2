import React, { useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import { styled } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	IconButton,
	Theme,
} from '@mui/material';
import { Button } from './Button';
import { PREVENT_ENTER_BUTTON_INPUTS } from '@/utils/constants';

type BootstrapDialogTitlePropsType = {
	onClose: () => void;
	children: React.ReactNode;
	id: string;
	loading?: boolean;
};

type ModalPropsType = {
	open: boolean;
	handleClose: () => void;
	title: string;
	children: React.ReactNode;
	actionBtnTitle: string;
	actionHandler?: () => void;
	validateData?: () => boolean;
	saveButtonStyle?: any;
	loading?: boolean;
	fullScreen?: boolean;
	disabledBtn?: boolean;
};

const styles = {
	cancelBtn: {
		color: (theme: Theme) => theme.palette.text.secondary,
	},
};

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
	'& .MuiDialogContent-root': {
		padding: theme.spacing(3),
	},
	'& .MuiDialogActions-root': {
		padding: theme.spacing(2),
	},
}));

function BootstrapDialogTitle(props: BootstrapDialogTitlePropsType) {
	const { children, onClose, loading, ...other } = props;

	return (
		<DialogTitle
			color={'#49545B'}
			fontSize={'24px'}
			lineHeight="28.8px"
			fontWeight="600"
			textTransform={'capitalize'}
			sx={{ m: 0, p: { xs: 1, sm: 2 }, fontSize: { xs: '18px', sm: '24px' } }}
			{...other}
		>
			{children}
			{onClose ? (
				<IconButton
					aria-label="close"
					onClick={onClose}
					sx={{
						position: 'absolute',
						right: 8,
						top: { xs: 2, sm: 16 },
						color: (theme) => theme.palette.grey[500],
					}}
					disabled={loading}
				>
					<CloseIcon />
				</IconButton>
			) : null}
		</DialogTitle>
	);
}

BootstrapDialogTitle.propTypes = {
	children: PropTypes.node,
	onClose: PropTypes.func.isRequired,
};

export function Modal(props: ModalPropsType) {
	const {
		open,
		handleClose,
		title,
		children,
		actionBtnTitle,
		actionHandler,
		validateData,
		saveButtonStyle,
		loading,
		fullScreen = false,
		disabledBtn,
	} = props;

	const handleKeyPress = useCallback(
		(event: KeyboardEvent) => {
			const target = event.target as HTMLButtonElement;
			if (
				event.key === 'Enter' &&
				!PREVENT_ENTER_BUTTON_INPUTS.includes(target.name) &&
				open
			) {
				actionHandler && actionHandler();
			}
		},
		[open, actionHandler],
	);

	useEffect(() => {
		if (open) {
			document.addEventListener('keydown', handleKeyPress);
		}
		return () => {
			document.removeEventListener('keydown', handleKeyPress);
		};
	}, [open, handleKeyPress]);

	return (
		<BootstrapDialog
			fullWidth
			fullScreen={fullScreen}
			className="backdrop"
			maxWidth="sm"
			onClose={!loading ? handleClose : () => {}}
			aria-labelledby="customized-dialog-title"
			open={open}
			sx={{
				'& .MuiDialogContent-root': {
					padding: { xs: '16px', sm: '24px' },
				},
			}}
		>
			<BootstrapDialogTitle
				id="customized-dialog-title"
				onClose={handleClose}
				loading={loading}
			>
				{title}
			</BootstrapDialogTitle>
			<DialogContent dividers={true}>{children}</DialogContent>
			<DialogActions>
				<Button
					variant="text"
					text={'Cancel'}
					disabled={loading}
					onClick={handleClose}
					customStyles={styles.cancelBtn}
				/>
				<Button
					loading={loading}
					text={actionBtnTitle}
					onClick={actionHandler}
					customStyles={{ height: '38px', ...saveButtonStyle }}
					disabled={(validateData && validateData()) || loading || disabledBtn}
				/>
			</DialogActions>
		</BootstrapDialog>
	);
}
