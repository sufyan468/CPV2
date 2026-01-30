import React, { ChangeEvent, ReactNode, useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import moment from 'moment';
import { isEmpty, pick } from 'lodash';
import { Grid, Typography, Box, Avatar, Theme, Tooltip } from '@mui/material';
import Doc from '@/assets/icons/Doc.svg';
import Folder from '@/assets/icons/Folder.svg';
import PII from '@/assets/icons/PII.svg';
import Pdf from '@/assets/icons/PdfDoc.svg';
import Photo from '@/assets/icons/photo.svg';
import Xls from '@/assets/icons/xls.svg';
import Ppt from '@/assets/icons/ppt.svg';
import { AddFilesModal } from './AddFilesModal';
import { DraggableDataTable } from './DraggableDataTable';
import { ManageFileModal } from './ManageFileModal';
import { ManageFolderModal } from './ManageFolderModal';
import { useFileService } from '@/store/services/file.service';
import { useFolderService } from '@/store/services/folder.service';
import { useOrganizationService } from '@/store/services/organization.service';
import {
	Button,
	Menu,
	Pagination,
	SecondaryHeader,
	DeleteModal,
	NoData,
	ChipGroup,
	FilterChips,
	EllipsisText,
} from '@/components';
import { PAGINATION_INITIAL_STATE } from '@/utils/constants';
import {
	formatBytes,
	optimizeImg,
	downloadFile,
	uploadFile,
	excludeFundsFromChips,
} from '@/utils/helpers';
import {
	CreateFilesType,
	CreateFolderType,
	FileType,
	FolderType,
	OrganizationType,
	PaginationMetaType,
	TreeNode,
	UpdateFileType,
} from '@/utils/types';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/slices';

const styles = {
	header: {
		height: '78px',
		padding: '0 24px',
		backgroundColor: '#fff',
		borderBottom: ({ borderColor }: Theme) => `1px solid ${borderColor.toolbar}`,
	},
	textField: {
		'& .MuiInputBase-root': {
			height: '46px',
			'&:hover fieldset': {
				borderColor: ({ palette: { primary } }: Theme) => primary.main,
			},
			borderRadius: '4px',
			'& fieldset': {
				borderColor: '#CDDEE7',
			},
		},
	},
	createFolderBtn: {
		backgroundColor: (theme: Theme) => theme.palette.common.white,
		border: (theme: Theme) => `1px solid ${theme.palette.text.secondary}`,
		color: (theme: Theme) => theme.palette.text.secondary,
		'&:hover': {
			background: (theme: Theme) => theme.palette.text.secondary,
			color: (theme: Theme) => theme.palette.common.white,
		},
	},

	fileName: {
		color: '#1A5360',
		fontSize: '14px',
		fontWeight: 600,
		pl: '8px',
		textDecoration: 'underline',
	},
	folderName: { color: '#49545B', fontWeight: 600, fontSize: '14px', pl: '8px' },
	icon: {
		width: '24px',
		height: '24px',
	},
};

const FILES_FILTER_CHIPS = [
	{ id: 'organization', name: 'Entities', isSearch: true, isTreeView: true },
];

const fileTableHeaderCells = [
	{
		id: 'name',
		label: 'Name',
		width: '30%',
	},
	{
		id: 'entities',
		label: 'Entities',
	},
	{
		id: 'fileSize',
		label: 'File Size',
		width: '100px',
	},
	{
		id: 'createDate',
		label: 'Upload / Create Date',
		width: '250px',
	},
	{
		id: 'createdBy',
		label: 'Uploaded / Created By',
		width: '260px',
	},
	{
		id: 'download',
		width: '30px',
	},
];

const selectedRowsInitialState = {
	files: [],
	folders: [],
};

const Files = () => {
	const { chips } = useSelector((state: RootState) => state.filterChips);
	const { data: user } = useSelector((state: RootState) => state.me);
	const [folders, setFolders] = useState([]);
	const [loading, setLoading] = useState<boolean>(false);
	const [openFolderModal, setOpenFolderModal] = useState(false);
	const [openAddFilesModal, setOpenAddFilesModal] = useState(false);
	const [isSelectedAll, isSetSelectedAll] = useState<boolean>(false);
	const [expandedFolders, setExpandedFolders] = useState<string[]>([]);
	const [openManageFileModal, setOpenManageFileModal] = useState(false);
	const [openDeleteFileModal, setOpenDeleteFileModal] = useState(false);
	const [selectedFile, setSelectedFile] = useState<FileType | null>(null);
	const [openDeleteFolderModal, setOpenDeleteFolderModal] = useState(false);
	const [selectedFolder, setSelectedFolder] = useState<FolderType | null>(null);
	const [fileMenuAnchor, setFileMenuAnchor] = useState<HTMLElement | null>(null);
	const [selectedFileIndex, setSelectedFileIndex] = useState<number | null>(null);
	const [folderMenuAnchor, setFolderMenuAnchor] = useState<HTMLElement | null>(null);
	const [selectedFolderIndex, setSelectedFolderIndex] = useState<number | null>(null);
	const [filesAndFolders, setFilesAndFolders] = useState<(FileType | FolderType)[]>([]);
	const [openDeleteFilesAndFoldersModal, setOpenDeleteFilesAndFoldersModal] =
		useState(false);
	const [selectedRows, setSelectedRows] = useState<{ [key: string]: string[] }>(
		selectedRowsInitialState,
	);
	const [organizationsOptions, setOrganizationsOptions] = useState<OrganizationType[]>(
		[],
	);
	const [organizationsTree, setOrganizationsTree] = useState<TreeNode[]>([]);
	const [selectedFilterValues, setSelectedFilterValues] = useState<{
		[key: string]: string[];
	}>(
		pick(
			excludeFundsFromChips(chips),
			FILES_FILTER_CHIPS.map((chip) => chip.id),
		),
	);
	const [selectedFilterChip, setSelectedFilterChip] = useState<string>('');
	const [paginationMeta, setPaginationMeta] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);

	const { createFolder, getFolders, updateFolder, deleteFolder } = useFolderService();
	const {
		getFilesAndFolders,
		createFiles,
		updateFile,
		deleteFile,
		deleteFilesAndFolders,
		isLoadingFile,
	} = useFileService();
	const { searchOrganizations, getOrganizationsTree, isLoadingOrganizations } =
		useOrganizationService();
	const isFilterSelected = !isEmpty(selectedFilterValues);

	const searchOrganizationsCallback = useCallback(
		async (value?: string, level?: string) => {
			const searchData = value?.length ? { search: value.toLowerCase() } : {};
			const data = await searchOrganizations({ ...searchData });
			setOrganizationsOptions(data);
		},
		[searchOrganizations],
	);

	const organizationsTreeCallback = useCallback(async () => {
		const organizationsTree = await getOrganizationsTree({ showFunds: false });
		setOrganizationsTree(organizationsTree);
	}, [getOrganizationsTree]);

	useEffect(() => {
		if (
			openAddFilesModal ||
			openFolderModal ||
			openManageFileModal ||
			selectedFilterChip
		) {
			searchOrganizationsCallback();
			organizationsTreeCallback();
		}
	}, [
		openAddFilesModal,
		openFolderModal,
		openManageFileModal,
		organizationsTreeCallback,
		searchOrganizationsCallback,
		selectedFilterChip,
	]);

	const getFilesAndFoldersApiCall = useCallback(
		async (filters?: Record<string, any>) => {
			const filter: Record<string, any> = { ...filters };
			const result = await getFilesAndFolders(filter);
			setFilesAndFolders(result?.data);
			setPaginationMeta(result?.meta);
		},
		[getFilesAndFolders],
	);

	useEffect(() => {
		getFilesAndFoldersApiCall(selectedFilterValues);
	}, [selectedFilterValues, getFilesAndFoldersApiCall]);

	const handleDeleteFile = async (id: string) => {
		const result = await deleteFile(id);
		if (result.status === 200) {
			const filesAndFoldersCopy = [...filesAndFolders];
			if (selectedFolder) {
				filesAndFoldersCopy[selectedFolderIndex as number]?.files?.splice(
					filesAndFoldersCopy.findIndex((item) => item.id === id),
					1,
				);
			} else {
				filesAndFoldersCopy.splice(selectedFileIndex as number, 1);
			}

			setFilesAndFolders(filesAndFoldersCopy);
			setSelectedFile(null);
			setSelectedFolder(null);
			setOpenDeleteFileModal(false);
		}
	};

	const getFoldersApiCall = useCallback(async () => {
		if (openAddFilesModal || openManageFileModal) {
			const result = await getFolders();
			setFolders(result);
		}
	}, [getFolders, openAddFilesModal, openManageFileModal]);

	useEffect(() => {
		getFoldersApiCall();
	}, [getFoldersApiCall]);

	const showSubFilesCallback = useCallback(
		async (folderId: string, open: boolean) => {
			if (open === true) {
				setExpandedFolders([...expandedFolders, folderId]);
			} else {
				const updatedExpandedFolders = expandedFolders.filter((id) => id !== folderId);
				setExpandedFolders(updatedExpandedFolders);
			}
		},
		[expandedFolders],
	);

	const getFileIcon = (fileType: string) => {
		let src = Doc; // Default icon source

		switch (fileType) {
			case 'text/csv':
			case 'application/vnd.ms-excel': //for xls
			case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': //for .xlsx
				src = Xls;
				break;
			case 'application/pdf':
				src = Pdf;
				break;
			case 'application/vnd.openxmlformats-officedocument.presentationml.presentation': //for .pptx
				src = Ppt;
				break;
			case 'text/plain': //for .txt
			case 'application/msword': //for .doc
			case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': // for .docx
				src = Doc;
				break;
			case 'image/jpeg':
			case 'image/png':
				src = Photo;
				break;
			default:
				src = Doc;
		}

		return <Image style={styles.icon} src={src} alt={'File'} />;
	};

	const renderOrganizationChipGroup = (entities: OrganizationType[]) => {
		const chips = entities.map((organization) => organization.name);
		return (
			<Grid item display="flex" alignItems="center">
				<ChipGroup chips={chips} />
			</Grid>
		);
	};

	const formattedTableData = useCallback(() => {
		return filesAndFolders?.map((item: Record<string, any>) =>
			item?.fileUrl
				? {
						id: item.id,
						fileName: item.name,
						name: (
							<Grid container alignItems="center" wrap="nowrap" spacing={1}>
								<Grid item>{getFileIcon(item.type)}</Grid>
								<Grid item>
									<Tooltip title={item.name}>
										<Typography sx={styles.fileName}>
											{
												(
													<EllipsisText
														text={item.name}
														customStyle={{ maxWidth: 300 }}
													/>
												) as ReactNode
											}
										</Typography>
									</Tooltip>
								</Grid>
								{item.pii && (
									<Grid item>
										<Image src={PII} alt="PII" />
									</Grid>
								)}
							</Grid>
						),
						entities: item.organizations?.length ? (
							<Grid container direction="column" spacing={0.5}>
								{renderOrganizationChipGroup(item.organizations)}
							</Grid>
						) : (
							<></>
						),
						fileSize: (
							<Grid container gap={1}>
								<Grid item>
									<Typography color="#49545B" fontSize="14px" noWrap>
										{formatBytes(item.size)}
									</Typography>
								</Grid>
							</Grid>
						),
						createDate: (
							<Typography fontSize="14px">
								{moment(item.createdAt).format('MMM DD, YYYY')}
							</Typography>
						),
						createdBy: (
							<Grid container alignItems="center" gap={1} wrap="nowrap">
								<Avatar
									src={optimizeImg(item.user.pictureUrl, 32)}
									sx={{ width: '32px', height: '32px' }}
								/>
								<Typography color="#49545B" fontSize="14px" noWrap>
									{item.user.userName}
								</Typography>
							</Grid>
						),
						type: 'file',
						download: true,
						url: item.fileUrl,
				  }
				: {
						id: item.id,
						name: (
							<Grid container alignItems="center" wrap="nowrap">
								<Image src={Folder} style={styles.icon} alt={'Folder'} />
								<Tooltip title={item.name}>
									<Typography sx={styles.folderName}>
										{
											(
												<EllipsisText text={item.name} customStyle={{ maxWidth: 300 }} />
											) as ReactNode
										}
									</Typography>
								</Tooltip>
							</Grid>
						),
						entities: item.organizations?.length ? (
							<Grid container direction="column" spacing={0.5}>
								{renderOrganizationChipGroup(item.organizations)}
							</Grid>
						) : (
							<></>
						),
						fileSize: <></>,
						createDate: (
							<Typography fontSize="14px">
								{moment(item.createdAt).format('MMM DD, YYYY')}
							</Typography>
						),
						createdBy: (
							<Grid container alignItems="center" gap={1} wrap="nowrap">
								<Avatar
									src={item.user?.pictureUrl}
									sx={{ width: '32px', height: '32px' }}
								/>
								<Typography color="#49545B" fontSize="14px" noWrap>
									{item.user?.userName}
								</Typography>
							</Grid>
						),
						type: 'folder',
						download: false,
						files:
							item.files?.map((item: FileType) => ({
								id: item.id,
								fileName: item.name,
								name: (
									<Grid container alignItems="center" wrap="nowrap">
										<Grid item>{getFileIcon(item.type)}</Grid>
										<Grid item>
											<Tooltip title={item.name}>
												<Typography sx={styles.fileName}>
													{
														(
															<EllipsisText
																text={item.name}
																customStyle={{ maxWidth: 200 }}
															/>
														) as ReactNode
													}
												</Typography>
											</Tooltip>
										</Grid>
										{item.pii && (
											<Grid item p={1}>
												<Image src={PII} alt="PII" />
											</Grid>
										)}
									</Grid>
								),
								entities: item.organizations?.length ? (
									<Grid container direction="column" spacing={0.5}>
										{renderOrganizationChipGroup(item.organizations)}
									</Grid>
								) : (
									<></>
								),
								fileSize: (
									<Grid container gap={1}>
										<Grid item>
											<Typography color="#49545B" fontSize="14px" noWrap>
												{formatBytes(item.size)}
											</Typography>
										</Grid>
									</Grid>
								),
								createDate: (
									<Typography fontSize="14px">
										{moment(item.createdAt).format('MMM DD, YYYY')}
									</Typography>
								),
								createdBy: (
									<Grid container alignItems="center" gap={1} wrap="nowrap">
										<Avatar
											src={item.user.pictureUrl}
											sx={{ width: '32px', height: '32px' }}
										/>
										<Typography color="#49545B" fontSize="14px" noWrap>
											{item.user.userName}
										</Typography>
									</Grid>
								),
								type: 'file',
								download: true,
								url: item.fileUrl,
							})) || [],
				  },
		);
	}, [filesAndFolders]);

	const handleOpenAddFilesModal = () => {
		setOpenAddFilesModal(true);
	};

	const handleCloseAddFilesModal = () => {
		setOpenAddFilesModal(false);
	};

	const handleOpenManageFileModal = () => {
		setOpenManageFileModal(true);
	};

	const handleCloseManageFileModal = () => {
		setSelectedFolder(null);
		setSelectedFile(null);
		setOpenManageFileModal(false);
	};

	const handleFileMenuAnchor = (
		currentTarget: HTMLElement,
		fileIndex: number,
		folderIndex?: number,
	) => {
		setFileMenuAnchor(currentTarget);
		setSelectedFileIndex(fileIndex);
		let file;
		if (!isNaN(folderIndex as number)) {
			setSelectedFolder(filesAndFolders[folderIndex as number]);
			file = filesAndFolders[folderIndex as number]?.files?.[fileIndex];
		} else {
			file = filesAndFolders[fileIndex];
		}
		setSelectedFile(file as FileType);
	};

	const handleCloseFileMenuAnchor = () => {
		setFileMenuAnchor(null);
	};

	const handleCreateFiles = async (
		filesData: Record<string, any>,
		resetForm: () => void,
	) => {
		setLoading(true);
		const uploadedFiles = await Promise.all(
			filesData.files.map(async (file: any) => {
				const url = await uploadFile(file);
				return {
					name: file.name,
					fileUrl: url,
					size: file.size.toString(),
					type: file.type,
				};
			}),
		);

		const reqData = {
			files: uploadedFiles,
			pii: filesData.pii,
			...(filesData.selectedFolder && { folder: { id: filesData.selectedFolder } }),
			...(filesData.organizations && { organizations: filesData.organizations }),
		};

		const data = await createFiles(reqData as CreateFilesType);
		setLoading(false);
		if (data?.length) {
			resetForm();
			handleCloseAddFilesModal();
			getFilesAndFoldersApiCall(selectedFilterValues);
		}
	};

	const handleUpdateFile = async (fileData: UpdateFileType, resetForm: () => void) => {
		const reqData = {
			name: fileData.name,
			pii: fileData.pii,
			folder: fileData.folder,
			...(fileData.organizations && { organizations: fileData.organizations }),
		};

		const data = await updateFile(selectedFile?.id as string, reqData as UpdateFileType);
		setLoading(false);
		if (data) {
			resetForm();
			handleCloseManageFileModal();
			getFilesAndFoldersApiCall(selectedFilterValues);
		}
	};

	const handleOpenDeleteFileModal = () => {
		setOpenDeleteFileModal(true);
	};

	const handleCreateFolder = async (
		folderData: CreateFolderType,
		resetForm: () => void,
	) => {
		const data = await createFolder(folderData);
		if (data) {
			resetForm();
			getFilesAndFoldersApiCall(selectedFilterValues);
		}
	};

	const handleUpdateFolder = async (
		id: string,
		folderData: CreateFolderType,
		resetForm: () => void,
	) => {
		const updatedFolder = await updateFolder(id, folderData);
		if (updatedFolder) {
			resetForm();
			getFilesAndFoldersApiCall(selectedFilterValues);
		}
	};

	const handleFolderMenuAnchor = (currentTarget: HTMLElement, index: number) => {
		setFolderMenuAnchor(currentTarget);
		setSelectedFolderIndex(index);
	};

	const handleCloseFolderMenuAnchor = () => {
		setFolderMenuAnchor(null);
		setSelectedFolderIndex(null);
	};

	const handleOpenDeleteFolderModal = () => {
		setSelectedFolder(filesAndFolders[selectedFolderIndex as number]);
		setOpenDeleteFolderModal(true);
	};

	const handleDeleteFolder = async (id: string) => {
		const result = await deleteFolder(id);
		if (result.status === 200) {
			const filesAndFoldersCopy = [...filesAndFolders];
			const index = filesAndFoldersCopy.findIndex((item) => item.id === id);
			filesAndFoldersCopy.splice(index as number, 1);
			setFilesAndFolders(filesAndFoldersCopy);
			setSelectedFolder(null);
			setOpenDeleteFolderModal(false);
		}
	};

	const handleOpenFolderModal = () => {
		setSelectedFolder(filesAndFolders[selectedFolderIndex as number]);
		setOpenFolderModal(true);
	};

	const handleCloseFolderModal = () => {
		setSelectedFolder(null);
		setOpenFolderModal(false);
	};

	const handleCloseDeleteFolderModal = () => {
		setSelectedFolder(null);
		setOpenDeleteFolderModal(false);
	};

	const handleSelectFileAndFolders = (
		event: ChangeEvent<HTMLInputElement>,
		type: string,
	) => {
		const { id, checked } = event.target;
		const updatedRows = { ...selectedRows };

		if (checked) {
			if (type === 'folder') {
				const filesInFolder = filesAndFolders.find((item) => item.id === id);
				if (filesInFolder) {
					updatedRows.files = [
						...(updatedRows.files || []),
						...(filesInFolder.files
							?.map((file) => file.id)
							.filter((id) => !updatedRows.files?.includes(id)) || []),
					];
				}
				updatedRows.folders = [...(updatedRows.folders || []), id];
			} else {
				updatedRows.files = [...(updatedRows.files || []), id];
			}
		} else {
			isSetSelectedAll(false);
			if (type === 'folder') {
				const folder = filesAndFolders.find((item) => item.id === id);
				if (folder) {
					updatedRows.files = updatedRows.files.filter(
						(fileId) => !folder.files?.some((file) => file.id === fileId),
					);
				}
				updatedRows.folders = updatedRows.folders.filter((value) => value !== id);
			} else {
				updatedRows.files = updatedRows.files.filter((value) => {
					const associatedFolder = filesAndFolders.find(
						(folder) => folder.files?.some((file) => file.id === id),
					);
					if (associatedFolder) {
						updatedRows.folders = updatedRows.folders?.filter(
							(folderId) => folderId !== associatedFolder.id,
						);
					}
					return value !== id;
				});
			}
		}
		setSelectedRows(updatedRows);
	};

	const handleSelectAllRows = (checked: boolean) => {
		isSetSelectedAll(checked);
		if (checked) {
			const updatedRows = { ...selectedRows };
			filesAndFolders.forEach((item) => {
				if (item.files) {
					const fileIds = item.files.map((file) => file.id);
					updatedRows.files = [
						...(updatedRows.files || []),
						...fileIds.filter((fileId) => !updatedRows.files?.includes(fileId)),
					];
					updatedRows.folders = [...(updatedRows.folders || []), item.id];
				} else {
					updatedRows.files = [...(updatedRows.files || []), item.id];
				}
			});
			setSelectedRows(updatedRows);
		} else {
			setSelectedRows(selectedRowsInitialState);
		}
	};

	const handleDeleteFilesAndFolders = async () => {
		const result = await deleteFilesAndFolders(selectedRows);
		if (result.status === 200) {
			setOpenDeleteFilesAndFoldersModal(false);
			setSelectedRows(selectedRowsInitialState);
			getFilesAndFoldersApiCall(selectedFilterValues);
		}
	};

	const handleChangePagination = (_event: ChangeEvent<unknown>, page: number) => {
		isSetSelectedAll(false);
		setSelectedRows(selectedRowsInitialState);
		setPaginationMeta((prevPaginationMeta) => ({
			...prevPaginationMeta,
			page: page,
		}));
		getFilesAndFoldersApiCall({ page });
	};

	const handleFiltersSelectedChip = (chip: string) => {
		setSelectedFilterChip(chip);
	};

	const handleChangeFilters = (selectedValues: { [key: string]: string[] }) => {
		setSelectedFilterValues(selectedValues);
	};

	const handleResetFilters = (chip: string) => {
		const updatedFilterValues = { [chip]: [] };
		setSelectedFilterValues(updatedFilterValues);
	};

	return (
		<>
			<Box height="100%" sx={{ backgroundColor: '#fff' }}>
				<Grid container height={'100%'}>
					<Grid item xs={12}>
						<SecondaryHeader
							showPrimaryBtn={false}
							primaryBtnHandler={handleOpenAddFilesModal}
							title="Files"
							searchPlaceholder="Search Files..."
							rightCustomElement={
								<Grid container gap={1}>
									{selectedRows.files?.length > 0 || selectedRows.folders?.length > 0 ? (
										<Button
											text="Delete"
											variant="outlined"
											color="error"
											customStyles={{
												borderColor: (theme: Theme) => theme.palette.error.main,
											}}
											onClick={() => setOpenDeleteFilesAndFoldersModal(true)}
										/>
									) : (
										<>
											<Button
												text="Create Folder"
												customStyles={styles.createFolderBtn}
												onClick={handleOpenFolderModal}
											/>
											<Button text="Add Files" onClick={handleOpenAddFilesModal} />
										</>
									)}
								</Grid>
							}
						/>
					</Grid>
					<Grid container>
						<FilterChips
							chips={FILES_FILTER_CHIPS}
							selectedChip={selectedFilterChip}
							selectedValues={selectedFilterValues}
							handleReset={handleResetFilters}
							handleChange={handleChangeFilters}
							handleSelectedChip={handleFiltersSelectedChip}
							options={{
								organization: organizationsTree,
							}}
							loading={isLoadingOrganizations}
						/>
					</Grid>
					{filesAndFolders?.length > 0 || isLoadingFile ? (
						<>
							<Grid item xs={12} height="calc(100% - 209px)" overflow={'auto'}>
								<DraggableDataTable
									canEdit={user?.isSuperAdmin}
									isSelectable={user?.isSuperAdmin}
									data={formattedTableData()}
									handleDownload={downloadFile}
									headCells={fileTableHeaderCells}
									expandedFolders={expandedFolders}
									showSubFiles={showSubFilesCallback}
									handleFileMenuAnchor={handleFileMenuAnchor}
									handleFolderMenuAnchor={handleFolderMenuAnchor}
									selected={selectedRows}
									setSelectedRows={handleSelectAllRows}
									handleSelectFileAndFolders={handleSelectFileAndFolders}
									isSelectedAll={isSelectedAll}
									isLoadingFile={isLoadingFile}
								/>
							</Grid>
							<Grid item xs={12}>
								<Pagination
									totalPages={paginationMeta.pageCount}
									currentPage={paginationMeta.page}
									onChangeHandler={handleChangePagination}
								/>
							</Grid>
						</>
					) : (
						<Grid container height="calc(100% - 209px)">
							<NoData
								canEdit={true}
								btnText={isFilterSelected ? '' : 'Upload File'}
								btnHandler={handleOpenAddFilesModal}
								primaryText={
									isFilterSelected ? 'No Files' : 'You haven’t added any files'
								}
								secondaryText={isFilterSelected ? '' : 'Upload a file to get started'}
							/>
						</Grid>
					)}
				</Grid>
			</Box>
			<ManageFolderModal
				title="Manage Folder"
				open={openFolderModal}
				actionBtnTitle="Save Folder"
				selectedFolder={selectedFolder}
				handleClose={handleCloseFolderModal}
				handleCreateFolder={handleCreateFolder}
				handleUpdateFolder={handleUpdateFolder}
				organizationsTree={organizationsTree}
				organizationsOptions={organizationsOptions}
				isLoadingOrganizations={isLoadingOrganizations}
			/>
			<AddFilesModal
				loading={loading}
				folders={folders}
				title={'Add Files'}
				open={openAddFilesModal}
				actionBtnTitle={'Add Files'}
				handleCreateFiles={handleCreateFiles}
				handleClose={handleCloseAddFilesModal}
				organizationsTree={organizationsTree}
				organizationsOptions={organizationsOptions}
				isLoadingOrganizations={isLoadingOrganizations}
			/>
			<ManageFileModal
				folders={folders}
				title={'Manage File'}
				actionBtnTitle={'Save'}
				open={openManageFileModal}
				selectedFile={selectedFile}
				selectedFolder={selectedFolder}
				handleUpdateFile={handleUpdateFile}
				handleClose={handleCloseManageFileModal}
				organizationsTree={organizationsTree}
				organizationsOptions={organizationsOptions}
				isLoadingOrganizations={isLoadingOrganizations}
			/>

			<Menu
				items={[
					{
						name: 'Manage',
						onClick: handleOpenManageFileModal,
					},
					{
						name: 'Delete',
						onClick: handleOpenDeleteFileModal,
					},
				]}
				anchorEl={fileMenuAnchor}
				handleClose={handleCloseFileMenuAnchor}
			/>

			<Menu
				items={[
					{
						name: 'Manage',
						onClick: handleOpenFolderModal,
					},

					{
						name: 'Delete',
						onClick: handleOpenDeleteFolderModal,
					},
				]}
				anchorEl={folderMenuAnchor}
				handleClose={handleCloseFolderMenuAnchor}
			/>

			<DeleteModal
				title="Delete File"
				entityName="fileName"
				open={openDeleteFileModal}
				actionBtnTitle="Delete File"
				handleDelete={() => {
					handleDeleteFile(selectedFile?.id as string);
				}}
				handleClose={() => setOpenDeleteFileModal(false)}
			>
				<Typography fontSize="14px">
					Are you sure you want to delete <b>{selectedFile?.name}</b>? This action cannot
					be undone.
				</Typography>
			</DeleteModal>

			<DeleteModal
				title="Delete Folder"
				open={openDeleteFolderModal}
				actionBtnTitle="Delete Folder"
				handleClose={handleCloseDeleteFolderModal}
				handleDelete={() => handleDeleteFolder(selectedFolder?.id as string)}
			>
				<Typography fontSize="14px">
					Are you sure you want to delete <b>{selectedFolder?.name}</b>? Deleting this
					folder will delete all files in this folder. This action cannot be undone.
				</Typography>
			</DeleteModal>

			<DeleteModal
				title="Confirm Deletion"
				entityName="filesAndFolders"
				open={openDeleteFilesAndFoldersModal}
				actionBtnTitle="Delete"
				handleDelete={handleDeleteFilesAndFolders}
				handleClose={() => setOpenDeleteFilesAndFoldersModal(false)}
			>
				<Typography fontSize="14px">
					Are you sure you want to delete these? This action cannot be undone.
				</Typography>
			</DeleteModal>
		</>
	);
};

export default Files;
