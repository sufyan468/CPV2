import React from 'react';
import { Grid } from '@mui/material';
import { Modal, Select } from '@/components';

type MoveFileModalPropsType = {
	open: boolean;
	handleClose: () => void;
	title: string;
	loading?: boolean;
	actionBtnTitle: string;
	actionHandler: () => void;
	validateData?: () => boolean;
	handleChange: () => void;
};

export const MoveFileModal = (props: MoveFileModalPropsType) => {
	const {
		open,
		handleClose,
		handleChange,
		actionHandler,
		validateData,
		loading,
		title,
		actionBtnTitle,
	} = props;

	return (
		<Modal
			title={title}
			open={open}
			handleClose={handleClose}
			actionBtnTitle={actionBtnTitle}
			validateData={validateData}
			actionHandler={actionHandler}
			loading={loading}
		>
			<Grid container spacing={2.8}>
				<Grid item xs={12}>
					<Select
						label="Select Folder"
						options={[]}
						optionKey="label"
						placeholder="Select Folder"
						name="selectedFolder"
						onChange={handleChange}
					/>
				</Grid>
			</Grid>
		</Modal>
	);
};
