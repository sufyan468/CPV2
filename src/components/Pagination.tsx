import { ChangeEvent } from 'react';
import { Box, Theme, Pagination as MuiPagination } from '@mui/material';

type PaginationPropsType = {
	totalPages: number;
	currentPage: number;
	onChangeHandler: (event: ChangeEvent<unknown>, page: number) => void;
};

const styles = {
	pagination: {
		'& ul': {
			justifyContent: 'center',
		},
		'& .MuiButtonBase-root': {
			color: '#1F2738',
			height: '24px',
			minWidth: '24px',
			fontSize: '14px',
			fontWeight: 600,
			lineHeight: '17.07px',
		},
		'& .Mui-selected': {
			color: '#fff',
		},
		'& .MuiSvgIcon-root': {
			height: '24px',
			width: '24px',
			color: '#789AC1',
		},
	},
};

export const Pagination = ({
	totalPages,
	currentPage,
	onChangeHandler,
}: PaginationPropsType) => {
	return (
		<Box
			py={3}
			sx={{ borderTop: (theme: Theme) => `1px solid ${theme.borderColor.toolbar}` }}
		>
			<MuiPagination
				count={totalPages}
				page={currentPage}
				onChange={onChangeHandler}
				shape="rounded"
				color="primary"
				sx={styles.pagination}
			/>
		</Box>
	);
};
