import React, { Fragment } from 'react';
import Image from 'next/image';
import {
	Checkbox,
	IconButton,
	Table,
	TableBody,
	TableCell,
	TableRow,
	Collapse,
	Grid,
} from '@mui/material';
import Download from '@/assets/icons/Download.svg';
import { FileRow, HeaderCell } from '@/utils/types';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

const styles = {
	backgroundColor: '#F9F9FB',
	tableCell: {
		backgroundColor: '#F9F9FB',
		paddingBottom: 0,
		paddingTop: 0,
		paddingRight: 0,
		paddingLeft: 0,
		borderBottom: 'none',
	},
	tableSubRowCell: {
		padding: 2,
	},
	tableContainer: {
		'& .MuiTableCell-root': {
			borderBottom: 'none',
		},
	},
	fileHover: {
		cursor: 'pointer',
	},
};

type ExpandableRowPropsType = {
	baseIndex: number;
	canEdit?: boolean;
	isSelectable: boolean;
	headCells: HeaderCell[];
	row: Record<string, any>;
	expandedFolders: string[];
	selected: Record<string, any>;
	handleDownload: (fileUrl: string, name: string) => void;
	showSubFiles: (folderId: string, showSubFiles: boolean) => void;
	handleFolderMenuAnchor: (_currentTarget: HTMLElement, index: number) => void;
	handleSelectRow: (_event: React.ChangeEvent<HTMLInputElement>, type: string) => void;
	handleFileMenuAnchor: (
		_currentTarget: HTMLElement,
		fileIndex: number,
		folderIndex?: number,
	) => void;
};

export const ExpandableRow = ({
	row,
	baseIndex,
	showSubFiles,
	selected = [],
	headCells = [],
	handleDownload,
	canEdit = true,
	expandedFolders,
	handleSelectRow,
	isSelectable = false,
	handleFileMenuAnchor,
	handleFolderMenuAnchor,
}: ExpandableRowPropsType) => {
	const handleOpenFolder = (folderId: string, expand: boolean) => {
		showSubFiles(folderId, expand);
	};

	return (
		<>
			<TableRow
				hover
				selected={!!selected[row.id]}
				sx={{ cursor: row.type === 'folder' ? 'pointer' : 'unset' }}
				onClick={() =>
					row.type === 'folder' &&
					handleOpenFolder(
						row.id,
						!expandedFolders.some((folderId) => folderId === row.id),
					)
				}
			>
				{isSelectable && (
					<TableCell padding="none" sx={{ padding: '10px' }}>
						<Checkbox
							id={row.id}
							checked={!!selected[row.id]}
							onChange={(event) => handleSelectRow(event, row.type)}
						/>
					</TableCell>
				)}

				{Object.entries(row).map(
					([key, value], index) =>
						key !== 'id' &&
						key !== 'type' &&
						key !== 'url' &&
						key !== 'files' &&
						key !== 'fileName' &&
						key !== 'subFiles' && (
							<Fragment key={`table-cell-${index}-${row.id}`}>
								{key === 'name' ? (
									<TableCell
										padding={
											headCells.find((headCell: HeaderCell) => key === headCell.id)
												?.paddingVariant || 'normal'
										}
										sx={{
											width:
												headCells.find((headCell: HeaderCell) => key === headCell.id)
													?.width || 'unset',
										}}
									>
										<Grid container alignItems={'center'}>
											<Grid
												item
												sx={row.type === 'file' ? styles.fileHover : {}}
												onClick={() =>
													row.type === 'file' && handleDownload(row.url, row.fileName)
												}
											>
												{value}
											</Grid>
											<Grid item>
												{row.type === 'folder' &&
													(expandedFolders.find((folderId) => folderId === row.id) ? (
														<IconButton
															aria-label="expand row"
															size="small"
															onClick={() => handleOpenFolder(row.id, false)}
														>
															<KeyboardArrowDownIcon />
														</IconButton>
													) : (
														<IconButton
															aria-label="expand row"
															size="small"
															onClick={() => handleOpenFolder(row.id, true)}
														>
															<KeyboardArrowRightIcon />
														</IconButton>
													))}
											</Grid>
										</Grid>
									</TableCell>
								) : key === 'download' ? (
									<TableCell padding="checkbox">
										<IconButton
											aria-label="download"
											size="small"
											sx={{ display: row.type === 'file' ? 'block' : 'none' }}
											onClick={() => handleDownload(row.url, row.fileName)}
										>
											<Image src={Download} alt="Download" />
										</IconButton>
									</TableCell>
								) : (
									<TableCell
										key={`table-cell-${index}`}
										padding={
											headCells.find((headCell: HeaderCell) => key === headCell.id)
												?.paddingVariant || 'normal'
										}
										sx={{
											width:
												headCells.find((headCell: HeaderCell) => key === headCell.id)
													?.width || 'unset',
										}}
									>
										{value}
									</TableCell>
								)}
							</Fragment>
						),
				)}
				{canEdit && (
					<TableCell padding="checkbox">
						<IconButton
							onClick={(event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
								row.type === 'file'
									? handleFileMenuAnchor(event.currentTarget, baseIndex)
									: handleFolderMenuAnchor(event.currentTarget, baseIndex);
							}}
						>
							<MoreVertIcon />
						</IconButton>
					</TableCell>
				)}
			</TableRow>
			<TableRow hover>
				<TableCell sx={styles.tableCell} colSpan={8}>
					<Collapse in={expandedFolders.includes(row.id)} timeout="auto" unmountOnExit>
						<Table aria-label="subFolder" sx={{ minWidth: 900 }}>
							<TableBody>
								{row?.files?.map((subFile: FileRow, index: number) => (
									<TableRow key={`table-row-sub-${subFile.id}`}>
										{isSelectable && (
											<TableCell padding="none" sx={{ padding: '10px', width: 30 }}>
												<Checkbox
													id={subFile.id}
													checked={!!selected[subFile.id]}
													onChange={(event) => handleSelectRow(event, 'file')}
												/>
											</TableCell>
										)}
										{Object.entries(subFile).map(
											([key, value], index) =>
												key !== 'id' &&
												key !== 'url' &&
												key !== 'fileName' &&
												key !== 'type' && (
													<Fragment key={`table-cell-subFiles-${index}-${row.id}`}>
														{key === 'name' ? (
															<TableCell
																padding={
																	headCells.find(
																		(headCell: HeaderCell) => key === headCell.id,
																	)?.paddingVariant || 'normal'
																}
																sx={{
																	width:
																		headCells.find(
																			(headCell: HeaderCell) => key === headCell.id,
																		)?.width || 'unset',
																}}
															>
																<Grid container alignItems={'center'} sx={{ ml: '20%' }}>
																	<Grid
																		sx={styles.fileHover}
																		item
																		onClick={() =>
																			handleDownload(subFile.url, subFile.fileName)
																		}
																	>
																		{value}
																	</Grid>
																</Grid>
															</TableCell>
														) : key === 'download' ? (
															<TableCell padding="checkbox">
																<IconButton
																	size="small"
																	onClick={() =>
																		handleDownload(subFile.url, subFile.fileName)
																	}
																>
																	<Image src={Download} alt="Download" />
																</IconButton>
															</TableCell>
														) : (
															<TableCell
																key={`table-cell-subFiles-${index}`}
																padding={
																	headCells.find(
																		(headCell: HeaderCell) => key === headCell.id,
																	)?.paddingVariant || 'normal'
																}
																sx={{
																	width:
																		headCells.find(
																			(headCell: HeaderCell) => key === headCell.id,
																		)?.width || 'unset',
																}}
															>
																{value}
															</TableCell>
														)}
													</Fragment>
												),
										)}
										{canEdit && (
											<TableCell padding="checkbox">
												<IconButton
													onClick={(
														event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
													) => {
														handleFileMenuAnchor(event.currentTarget, index, baseIndex);
													}}
												>
													<MoreVertIcon />
												</IconButton>
											</TableCell>
										)}
									</TableRow>
								))}
							</TableBody>
						</Table>
					</Collapse>
				</TableCell>
			</TableRow>
		</>
	);
};
