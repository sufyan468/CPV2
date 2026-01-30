import { Fragment, useState } from 'react';
import { Theme } from '@mui/material/styles';
import { Grid, IconButton, Tooltip, Typography } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useSelector } from 'react-redux';
import { compact } from 'lodash';
import moment from 'moment';
import {
	InfoContainer,
	LinkedTasks,
	Accordion,
	Button,
	Menu,
	DeleteModal,
} from '@/components';
import { CreateFilesType, OrganizationType, TaskType } from '@/utils/types';
import { formatPeriod, downloadFile, uploadFile } from '@/utils/helpers';
import { useFolderService } from '@/store/services/folder.service';
import { useFileService } from '@/store/services/file.service';
import { RootState } from '@/store/slices';
import { ManageAttachmentsModal } from './ManageAttachmentsModal';

interface DetailsInfoProps {
	task: TaskType;
	setTask: (_task: TaskType) => void;
}

//Todo for future use
const styles = {
	filesContainer: {
		borderRadius: '8px',
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
		padding: '8px 16px',
		cursor: 'pointer',
		height: 58,
	},
	// linksContainer: {
	// 	width: '100%',
	// 	alignItems: 'center',
	// 	padding: '1rem',
	// 	border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
	// 	borderRadius: '8px',
	// 	background: (theme: Theme) => theme.palette.common.white,
	// },
};

const DetailsInfo = ({ task, setTask }: DetailsInfoProps) => {
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const [openManageAttachmentsModal, setManageAttachmentsModal] =
		useState<boolean>(false);
	const [openDeleteModal, setOpenDeleteModal] = useState<boolean>(false);
	const [loading, setLoading] = useState<boolean>(false);
	const [selectedAttachmentId, setSelectedAttachmentId] = useState<string>('');
	const user = useSelector((state: RootState) => state.me.data);
	const isSuperAdmin = user?.isSuperAdmin;
	const { createFiles, deleteFile, isLoadingFile } = useFileService();
	const { getFolder } = useFolderService();
	const {
		assignedUsers,
		visibleToRoles,
		visibleToUsers,
		approver,
		period,
		startDate,
		dueDate,
		status,
		workflowStatus,
		priority,
		taskType,
		deliverableCategory,
		linkedTasks,
	} = task;

	const organization = task.organization as OrganizationType;

	const infoItems = [
		{
			label: 'Entity',
			value: organization.name,
		},
		{
			label: 'Assigned Users',
			value: assignedUsers,
			type: 'avatar',
		},
		{
			label: 'Assigned Approver',
			value: approver,
			type: 'avatar',
		},
		{
			label: 'Visible to Users',
			value: visibleToUsers,
			type: 'avatar',
		},
		{
			label: 'Visible to Roles',
			value: visibleToRoles?.map((role) => role.name),
			type: 'chip',
		},
		...(taskType === 'survey' || taskType === 'data'
			? [
					{
						label: 'Period',
						value: formatPeriod(period!),
						type: 'chip',
					},
			  ]
			: []),
		{
			label: 'Start Date',
			value: moment(startDate).format('MMM DD, YYYY'),
		},
		{
			label: 'Due Date',
			value: moment(dueDate).format('MMM DD, YYYY'),
		},
		{
			label: 'Status',
			value: status,
			type: 'chip',
		},
		...(taskType === 'deliverable'
			? [
					{
						label: 'Deliverable \n Category',
						value: deliverableCategory,
						type: 'chip',
					},
			  ]
			: []),
		...(task.status !== 'done'
			? [
					{
						label: 'Workflow',
						value: workflowStatus,
						type: 'chip',
					},
			  ]
			: []),
		{
			label: 'Priority',
			value: priority,
			type: 'chip',
		},
	];

	const handleSetAnchor = (target: HTMLElement, fileId: string) => {
		setAnchorEl(target);
		setSelectedAttachmentId(fileId);
	};

	const handleOpenManageAttachmentsModal = () => {
		setManageAttachmentsModal(true);
	};

	const handleCloseManageAttachmentsModal = () => {
		setManageAttachmentsModal(false);
	};

	const handleOpenDeleteFileModal = () => {
		setOpenDeleteModal(true);
	};

	const handleCloseDeleteFileModal = () => {
		setOpenDeleteModal(false);
	};

	const submitFiles = async (filesData: Record<string, any>, resetForm: () => void) => {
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
			organizations: [task.organization],
			task,
			...(task.folder && { folder: { id: task.folder.id } }),
		};

		const data = await createFiles(reqData as CreateFilesType);
		setLoading(false);
		if (data?.length) {
			resetForm();
			handleCloseManageAttachmentsModal();
			const folder = await getFolder(data[0].folder.id);
			setTask({ ...task, folder });
		}
	};

	const handleDeleteFile = async () => {
		await deleteFile(selectedAttachmentId);
		const folder = await getFolder(task.folder.id);
		setTask({ ...task, folder });
		handleCloseDeleteFileModal();
	};

	return (
		<Fragment>
			<Grid container direction="row" overflow="auto" height="100%" gap={2}>
				<Grid item xs={12} px={3}>
					<InfoContainer infoItems={infoItems} taskType={taskType} />
				</Grid>
				{isSuperAdmin && linkedTasks && compact(linkedTasks).length > 0 && (
					<Grid item xs={12} px={3}>
						<LinkedTasks heading="Linked Tasks" linkedTasks={compact(linkedTasks)} />
					</Grid>
				)}
				{(task.folder?.files || isSuperAdmin) && (
					<Grid item xs={12}>
						<Accordion title="Attachments">
							<Grid container gap={2}>
								{isSuperAdmin && (
									<Grid item xs={12}>
										<Button
											text="Upload Files"
											fullWidth
											onClick={handleOpenManageAttachmentsModal}
										/>
									</Grid>
								)}
								{task.folder?.files?.map((file) => (
									<Grid
										key={file.id}
										item
										container
										alignItems="center"
										justifyContent="space-between"
										sx={styles.filesContainer}
										onClick={() => downloadFile(file.fileUrl, file.name)}
									>
										<Grid item>
											<Tooltip title={file.name}>
												<Typography
													fontSize="14px"
													color="error.main"
													sx={{
														whiteSpace: 'nowrap',
														overflow: 'hidden',
														textOverflow: 'ellipsis',
														width: '200px',
													}}
												>
													{file.name}
												</Typography>
											</Tooltip>
										</Grid>
										{isSuperAdmin && (
											<Grid item>
												<IconButton
													onClick={(e) => {
														e.stopPropagation();
														handleSetAnchor(e.currentTarget, file.id);
													}}
												>
													<MoreVertIcon />
												</IconButton>
											</Grid>
										)}
									</Grid>
								))}
							</Grid>
						</Accordion>
					</Grid>
				)}
				<Grid item py={4} />
			</Grid>

			<Menu
				items={[
					{
						name: 'Delete',
						onClick: handleOpenDeleteFileModal,
					},
				]}
				anchorEl={anchorEl}
				handleClose={() => setAnchorEl(null)}
			/>

			<ManageAttachmentsModal
				open={openManageAttachmentsModal}
				title="Attachments"
				actionBtnTitle="Save"
				handleClose={handleCloseManageAttachmentsModal}
				submitFiles={submitFiles}
				loading={loading}
			/>

			<DeleteModal
				title="Delete File"
				entityName="fileName"
				open={openDeleteModal}
				loading={isLoadingFile}
				actionBtnTitle="Delete File"
				handleDelete={handleDeleteFile}
				handleClose={handleCloseDeleteFileModal}
			/>

			{/* <Box sx={{ borderTop: (theme: Theme) => `1px solid ${theme.borderColor.toolbar}` }}> 
			<Accordion title="Links">
					<Grid container wrap="nowrap" sx={styles.linksContainer} alignItems="center">
						<Grid container gap={2} flexGrow={1}>
							<Grid item>
								<Avatar
									alt="Remy Sharp"
									src="https://mui.com/static/images/avatar/1.jpg"
									sx={{ width: 50, height: 50 }}
								/>
							</Grid>
							<Grid item>
								<Typography
									fontSize="18px"
									lineHeight="22px"
									color={(theme: Theme) => theme.palette.error.main}
									sx={{ pb: '4px' }}
								>
									link Title
								</Typography>
								<Typography fontSize="14px" color="text.primary" lineHeight="21px">
									Lorem ipsum sit emit
								</Typography>
							</Grid>
						</Grid>
						<Grid item>
							<ChevronRightIcon
								sx={{ width: '24px', height: '24px', color: (theme: Theme) => theme.palette.text.secondary }}
							/>
						</Grid>
					</Grid>
				</Accordion>
			</Box> */}
		</Fragment>
	);
};

export default DetailsInfo;
