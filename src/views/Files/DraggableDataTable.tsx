import React, { ChangeEvent, useEffect, useState } from 'react';
import {
	TableContainer,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableSortLabel,
	Checkbox,
	TableBody,
	Theme,
	Paper,
} from '@mui/material';
import { Loader } from '@/components';
import { ExpandableRow } from './ExpandableRow';
import { HeaderCell } from '@/utils/types';

const styles = {
	tableContainer: {
		height: '100%',
		overflow: 'auto',
		background: '#fff',
		padding: '0px 16px 0px 16px',
		borderRadius: 1,
		'& .MuiTableCell-root': {
			borderColor: ({ borderColor }: Theme) => borderColor.toolbar,
			fontSize: '12px',
			'& .MuiTableCell-root': {
				borderBottom: 'none',
			},
		},
	},
	headerTableCell: {
		py: 0,
		backgroundColor: '#F9F9FB',
		borderBottom: 'none',
		fontWeight: 600,
		paddingBottom: '10px',
		paddingTop: '10px',
	},
	nonSelectableHeaderTableCell: {
		py: 0,
		backgroundColor: '#F9F9FB',
		borderBottom: 'none',
		fontWeight: 600,
		padding: '10px',
		borderRadius: '8px 0px 0px 8px',
	},
	headerCellLabel: {
		whiteSpace: 'nowrap',
	},
	headerCheckbox: {
		paddingLeft: 2,
		color: (theme: Theme) => theme.palette.primary.main,
	},
	checkbox: {
		color: (theme: Theme) => theme.palette.primary.main,
	},
};

type DraggableDataTablePropsType = {
	canEdit?: boolean;
	isSelectable?: boolean;
	headCells: HeaderCell[];
	expandedFolders: string[];
	sortOrder?: 'asc' | 'desc';
	data: Record<string, any>[];
	sorting?: Record<string, any>;
	selected?: Record<string, any>;
	handleSelectFileAndFolders?: (
		event: ChangeEvent<HTMLInputElement>,
		type: string,
	) => void;
	sortHandler?: (_arg: string) => void;
	handleDownload: (fileUrl: string, name: string) => void;
	showSubFiles: (folderId: string, showSubFiles: boolean) => void;
	handleFolderMenuAnchor?: (_currentTarget: HTMLElement, index: number) => void;
	handleFileMenuAnchor?: (
		_currentTarget: HTMLElement,
		fileIndex: number,
		folderIndex?: number,
	) => void;
	setSelectedRows: (checked: boolean) => void;
	isSelectedAll: boolean;
	isLoadingFile: boolean;
};

export const DraggableDataTable = ({
	headCells = [],
	data = [],
	sorting = {},
	sortOrder = 'asc',
	sortHandler = () => {},
	selected = {},
	handleSelectFileAndFolders = () => {},
	handleFileMenuAnchor = () => {},
	handleFolderMenuAnchor = () => {},
	//TODO: Disabling all the selectable elements in DataTable as there is no information how to perform bulk op.
	isSelectable = false,
	canEdit,
	showSubFiles,
	expandedFolders,
	handleDownload,
	setSelectedRows,
	isSelectedAll,
	isLoadingFile,
}: DraggableDataTablePropsType) => {
	const [localData, setLocalData] = useState<Record<string, any>[]>([]);

	useEffect(() => {
		setLocalData(data);
	}, [data]);

	const handleSelectAllRows = ({
		target: { checked },
	}: ChangeEvent<HTMLInputElement>) => {
		setSelectedRows(checked);
	};

	if (isLoadingFile) return <Loader />;

	return (
		<TableContainer sx={styles.tableContainer} component={Paper}>
			<Table sx={{ minWidth: 900 }} stickyHeader>
				<TableHead>
					<TableRow>
						{isSelectable && (
							<TableCell
								padding="checkbox"
								sx={{ ...styles.headerTableCell, borderRadius: '8px 0 0 8px' }}
							>
								<Checkbox
									color="primary"
									indeterminate={
										Object.values(selected).flatMap((array) => array).length > 0 &&
										localData.length >
											Object.values(selected).flatMap((array) => array).length
									}
									checked={
										isSelectedAll ||
										(localData.length > 0 &&
											localData.every((item) =>
												Object.values(selected)
													.flatMap((array) => array)
													.includes(item.id.toString()),
											))
									}
									onChange={(event) => handleSelectAllRows(event)}
									sx={styles.headerCheckbox}
								/>
							</TableCell>
						)}
						{headCells.map((headCell: HeaderCell, index: number) => (
							<TableCell
								key={headCell.id}
								sx={
									!isSelectable && index === 0
										? {
												...styles.nonSelectableHeaderTableCell,
												width: headCell.width || 'unset',
										  }
										: !canEdit && index === headCells.length - 1
										  ? { ...styles.headerTableCell, borderRadius: '0 8px 8px 0' }
										  : { ...styles.headerTableCell, width: headCell.width || 'unset' }
								}
							>
								<TableSortLabel
									active={sorting[headCell.id]}
									direction={sorting[headCell.id] ? sortOrder : 'asc'}
									onClick={() => sortHandler(headCell.id)}
									sx={styles.headerCellLabel}
									hideSortIcon={!headCell.sort}
								>
									{headCell.label}
								</TableSortLabel>
							</TableCell>
						))}
						{canEdit && (
							<TableCell
								sx={{ ...styles.headerTableCell, borderRadius: '0 8px 8px 0' }}
							/>
						)}
					</TableRow>
				</TableHead>

				<TableBody>
					{localData?.map((row, index) => {
						return (
							<ExpandableRow
								row={row}
								key={row.id}
								canEdit={canEdit}
								baseIndex={index}
								selected={[selected.files, selected.folders]
									.flatMap((id) => id)
									.reduce((acc, id) => ({ ...acc, [id]: true }), {})}
								headCells={headCells}
								showSubFiles={showSubFiles}
								isSelectable={isSelectable}
								handleDownload={handleDownload}
								expandedFolders={expandedFolders}
								handleSelectRow={handleSelectFileAndFolders}
								handleFileMenuAnchor={handleFileMenuAnchor}
								handleFolderMenuAnchor={handleFolderMenuAnchor}
							/>
						);
					})}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
