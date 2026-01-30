import React, { Fragment, useState, ChangeEvent, FC } from 'react';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import router from 'next/router';
import { Divider, Grid, Typography, Box, Theme } from '@mui/material';
import {
	Button,
	DataTable,
	Chip,
	Pagination,
	Tabs,
	NoData,
	Loader,
	DeleteModal,
	Modal,
	AvatarGroup,
	Badge,
} from '@/components';
import { RootState } from '@/store/slices';
import { getChipColor, getWorkflow, snakeCaseToLabel } from '@/utils/helpers';
import { TASK_TABS_LABELS } from '@/utils/constants';
import { PaginationMetaType, TaskType } from '@/utils/types';

type TaskTableProps = {
	tasksData: TaskType[];
	selectedTab: number;
	setSelectedTab: (value: number) => void;
	isLoading: boolean;
	paginationMeta: PaginationMetaType;
	setPaginationMeta: (meta: PaginationMetaType) => void;
	onPageChange: (event: React.ChangeEvent<unknown>, page: number) => void;
	deleteTasks: (ids: string[]) => void;
	isDeleteModalOpen: boolean;
	handleDeleteModalOpen: () => void;
	handleDeleteModalClose: () => void;
	updateTasks: (value: boolean, ids: string[]) => void;
	handleActionModalOpen: () => void;
	handleActionModalClose: () => void;
	isActionModalOpen: boolean;
};

const styles = {
	container: {
		width: '100%',
		borderRadius: '8px',
		overFlowY: 'scroll',
		overflow: 'auto',
		backgroundColor: (theme: Theme) => theme.palette.common.white,
	},
	deleteButton: {
		p: '15px 20px',
		border: (theme: Theme) => `1px solid ${theme.palette.error.main}`,
		borderRadius: '4px',
		fontSize: '13px',
		color: '#A94943',
		fontWeight: '600',
		lineHeight: '16px',
	},
	actionButton: {
		p: '15px 20px',
		ml: 1,
		color: (theme: Theme) => theme.palette.text.primary,
		border: (theme: Theme) => `1px solid ${theme.borderColor.button}`,
		borderRadius: '4px',
		fontSize: '13px',
		fontWeight: '600',
		lineHeight: '16px',
	},
	selectedHeading: {
		color: (theme: Theme) => theme.textColor.primary,
		fontSize: '18px',
		lineHeight: '22px',
	},
	title: {
		color: '#49545B',
		fontSize: '14px',
		lineHeight: '21px',
	},
	dueDate: {
		fontSize: '14px',
		lineHeight: '21px',
		color: (theme: Theme) => theme.palette.text.secondary,
	},
};

const TasksTable: FC<TaskTableProps> = ({
	tasksData,
	setSelectedTab,
	selectedTab,
	isLoading,
	paginationMeta,
	setPaginationMeta,
	onPageChange,
	deleteTasks,
	isDeleteModalOpen,
	handleDeleteModalOpen,
	handleDeleteModalClose,
	updateTasks,
	handleActionModalOpen,
	handleActionModalClose,
	isActionModalOpen,
}) => {
	const { data: user } = useSelector((state: RootState) => state.me);
	const [selectedTasks, setSelectedTasks] = useState<object>({});
	const [actionType, setActionType] = useState('');

	const tasksHeader = [
		{
			id: 'title',
			label: 'Title',
			sort: false,
			maxWidth: 400,
		},
		{
			id: 'priority',
			label: 'Priority',
			sort: false,
		},
		...(TASK_TABS_LABELS[selectedTab] !== 'Upcoming'
			? [
					{
						id: 'status',
						label: 'Status',
						sort: false,
					},
			  ]
			: []),
		...(TASK_TABS_LABELS[selectedTab] !== 'Complete'
			? [
					{
						id: 'workflow',
						label: 'Workflow',
						sort: false,
					},
			  ]
			: []),
		...(TASK_TABS_LABELS[selectedTab] === 'Upcoming'
			? [{ id: 'start', label: 'Start', sort: false }]
			: []),
		{
			id: 'due',
			label: 'Due',
			sort: false,
		},
		{
			id: 'assignee',
			label: 'Assignee',
			sort: false,
		},
	];

	const handleTabChange = (event: ChangeEvent<{}>, newValue: number) => {
		setSelectedTab(newValue);
		setPaginationMeta({ ...paginationMeta, page: 1 });
		setSelectedTasks({});
	};

	const formattedTableData = () => {
		return (
			tasksData.length &&
			tasksData.map((task: any) => {
				return {
					id: task.id,
					title: <Typography sx={styles.title}>{task.name}</Typography>,
					priority: (
						<Chip
							label={task.priority}
							customStyle={{
								background: getChipColor(task.priority),
								'& .MuiChip-label': {
									padding: '8px',
								},
							}}
						/>
					),
					...(TASK_TABS_LABELS[selectedTab] !== 'Upcoming' && {
						status: (
							<Chip
								label={snakeCaseToLabel(task.status)}
								size="small"
								customStyle={{
									backgroundColor: getChipColor(task.status),
								}}
							/>
						),
					}),
					...(TASK_TABS_LABELS[selectedTab] !== 'Complete' && {
						workflow: task.workflowStatus && (
							<Chip
								label={getWorkflow(task.workflowStatus, task.taskType)!.name}
								size="small"
								customStyle={{
									background: getChipColor(task.workflowStatus),
									'& .MuiChip-label': {
										textTransform: 'none',
									},
								}}
							/>
						),
					}),
					...(TASK_TABS_LABELS[selectedTab] === 'Upcoming' && {
						start: (
							<Box sx={styles.dueDate}>{dayjs(task.startDate).format('MMM D, YYYY')}</Box>
						),
					}),
					due: <Box sx={styles.dueDate}>{dayjs(task.dueDate).format('MMM D, YYYY')}</Box>,
					assignee: task.assignedUsers && task.assignedUsers?.length > 0 && (
						<Grid container>
							<AvatarGroup data={task.assignedUsers} />
						</Grid>
					),
				};
			})
		);
	};

	const handleSelectedRows = (taskIds: Record<string, any>) => {
		setSelectedTasks(taskIds);
	};

	const handleDelete = () => {
		const ids = Object.keys(selectedTasks);
		deleteTasks(ids);
	};

	const handleUpdateStatus = () => {
		const ids = Object.keys(selectedTasks);
		const isArchived = actionType === 'archive';
		updateTasks(isArchived, ids);
		handleActionModalOpen();
		setSelectedTasks({});
	};

	const handleActionModal = (value: string) => {
		setActionType(value);
		handleActionModalOpen();
	};

	const handleRowClick = (index: number) => {
		router.push(`details/TC-${tasksData[index].friendlyId}`);
	};

	const handleChangePagination = (event: ChangeEvent<unknown>, page: number) => {
		setSelectedTasks({});
		onPageChange(event, page);
	};

	return (
		<Fragment>
			{Object.keys(selectedTasks).length > 0 && (
				<>
					<Grid
						container
						sx={{
							background: 'white',
							alignItems: 'center',
							p: '15px 24px',
							justifyContent: 'space-between',
						}}
					>
						<Grid item xs={12} md={6}>
							<Grid container gap="8px" alignItems="center">
								<Badge count={Object.keys(selectedTasks).length} />
								<Typography sx={styles.selectedHeading}>
									{Object.keys(selectedTasks).length === 1 ? 'Task' : 'Tasks'} Selected
								</Typography>
							</Grid>
						</Grid>
						<Grid item xs={12} md={6} textAlign="right" gap="8px">
							<Button
								text="Delete"
								variant="outlined"
								customStyles={styles.deleteButton}
								onClick={handleDeleteModalOpen}
							/>
							{TASK_TABS_LABELS[selectedTab] === 'Archived' ? (
								<Button
									text="Restore"
									variant="outlined"
									customStyles={styles.actionButton}
									onClick={() => handleActionModal('restore')}
								/>
							) : (
								<Button
									text="Archive"
									variant="outlined"
									customStyles={styles.actionButton}
									onClick={() => handleActionModal('archive')}
								/>
							)}
						</Grid>
					</Grid>
					<Divider />
				</>
			)}
			<Tabs
				padding={0}
				labels={TASK_TABS_LABELS}
				selectedTab={selectedTab}
				handleTabChange={handleTabChange}
				components={TASK_TABS_LABELS.map((label) => {
					return (
						<Box
							key={label}
							sx={{
								...styles.container,
								height: `calc(100vh - ${
									Object.keys(selectedTasks).length > 0 ? 394 : 316
								}px)`,
							}}
						>
							{isLoading ? (
								<Grid
									container
									height="calc(100vh - 330px)"
									justifyContent="center"
									alignItems="center"
								>
									<Loader backdrop={false} />
								</Grid>
							) : tasksData.length ? (
								<Grid mt={2} item xs={12} height="calc(100% - 20px)" overflow={'auto'}>
									<DataTable
										isRowClickable
										canEdit={false}
										isSelectable={user?.isSuperAdmin}
										headCells={tasksHeader}
										selected={selectedTasks}
										data={formattedTableData()}
										handleRowClick={handleRowClick}
										setSelected={handleSelectedRows}
									/>
								</Grid>
							) : (
								<Grid container height="100%">
									<NoData
										primaryText={`You don't have any ${label.toLocaleLowerCase()} tasks`}
										btnText="Add Task"
										canEdit={false}
										btnHandler={() => {}}
									/>
								</Grid>
							)}
						</Box>
					);
				})}
			/>
			{tasksData.length > 0 && (
				<Pagination
					totalPages={paginationMeta.pageCount}
					currentPage={paginationMeta.page}
					onChangeHandler={handleChangePagination}
				/>
			)}
			<DeleteModal
				actionBtnTitle="Delete Tasks"
				title="Delete Tasks"
				handleDelete={handleDelete}
				handleClose={handleDeleteModalClose}
				open={isDeleteModalOpen}
			>
				<Typography fontSize="14px">
					Are you sure you want to delete these tasks? This action cannot be undone.
				</Typography>
			</DeleteModal>
			<Modal
				actionBtnTitle={actionType}
				title={`${actionType} Tasks`}
				actionHandler={handleUpdateStatus}
				handleClose={handleActionModalClose}
				open={isActionModalOpen}
			>
				<Typography fontSize="14px">{`Are you sure you want to ${actionType} these tasks?`}</Typography>
			</Modal>
		</Fragment>
	);
};

export default TasksTable;
