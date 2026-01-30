import React, { ChangeEvent, FC, useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { Box, Button, Grid, Theme, Typography, ButtonGroup } from '@mui/material';
import { groupBy, debounce, uniqBy, compact, pick, isEmpty } from 'lodash';
import { DragDropContext, Droppable, DropResult } from 'react-beautiful-dnd';
import { useDispatch, useSelector } from 'react-redux';
import { FilterChips, SecondaryHeader } from '@/components';
import Swimlane from './Swimlane';
import TasksTable from './TasksTable';
import ManageTaskModal from './ManageTaskModal';
import {
	DATA_TYPE_SURVEYS,
	PAGINATION_INITIAL_STATE,
	SWIMLANES,
	TASK_TABS_LABELS,
	TASK_TYPE_OPTIONS,
	SURVEY_DATA_WORKFLOW_OPTIONS,
	TASK_FILTER_CHIPS,
	DELIVERABLE_TASK_WORKFLOW_OPTIONS,
	GENERAL_TASK_WORKFLOW_OPTIONS,
	TASK_PRIORITY_OPTIONS,
} from '@/utils/constants';
import { TASK_STATUS } from '@/utils/enums';
import {
	TaskFiltersType,
	CreateTaskType,
	TaskType,
	PaginationMetaType,
	SurveysInitialStateType,
	SurveyType,
	OrganizationType,
	PhaseType,
	UserType,
	RoleType,
	TreeNode,
	OrganizationTreePayloadType,
} from '@/utils/types';
import useNotification from '@/hooks/useNotification';
import { RootState } from '@/store/slices';
import { useRoleService } from '@/store/services/role.service';
import { useTaskService } from '@/store/services/task.service';
import { useUserService } from '@/store/services/user.service';
import { usePhaseService } from '@/store/services/phase.service';
import { useSurveyService } from '@/store/services/survey.service';
import { useOrganizationService } from '@/store/services/organization.service';
import { GET_PHASES, SET_CURRENT_PHASE } from '@/store/actions';
import VerticalColumns from '@/assets/icons/vertical-columns.svg';
import HorizontalColumns from '@/assets/icons/horizontal-columns.svg';

type TasksProps = {
	phase?: string;
};

const styles = {
	itemContainer: {
		justifyContent: 'start',
		padding: '24px',
		background: '#F9F9FB',
	},
	viewButtons: {
		height: '39px',
		width: '47px',
		'&:hover': {
			background: (theme: Theme) => theme.borderColor.searchField,
		},
	},
};

const Tasks: FC<TasksProps> = ({ phase }) => {
	const [sendNotification] = useNotification();
	const dispatch = useDispatch();
	const router = useRouter();
	const { data: user } = useSelector((state: RootState) => state.me);
	const { taskSubMenuItems, currentPhase } = useSelector(
		(state: RootState) => state.phase,
	);
	const { chips } = useSelector((state: RootState) => state.filterChips);
	const [layout, setLayout] = useState<String>('board');
	const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
	const [loadingLinkedTaskOptions, setLoadingLinkedTaskOptions] =
		useState<boolean>(false);
	const [tasksData, setTasksData] = useState<TaskType[]>([]);
	const [boardTasksData, setBoardTasksData] = useState<Record<string, TaskType[]>>({});
	const [selectedTab, setSelectedTab] = useState<number>(0);
	const [userRolesOptions, setUserRolesOptions] = useState<RoleType[]>([]);
	const [usersOptions, setUsersOptions] = useState<UserType[]>([]);
	const [linkedTasksOptions, setLinkedTasksOptions] = useState<TaskType[]>([]);
	const [phasesOptions, setPhasesOptions] = useState<PhaseType[]>([]);
	const [selectedTreeValues, setSelectedTreeValues] = useState<string[]>([]);
	const [organizationsOptions, setOrganizationsOptions] = useState<OrganizationType[]>(
		[],
	);
	const [surveysData, setSurveysData] = useState<SurveysInitialStateType>({
		surveyTypeSurveys: [],
		dataTypeSurveys: [],
	});
	const [paginationMeta, setPaginationMeta] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
	const [isActionModalOpen, setIsActionModalOpen] = useState(false);
	const [selectedFilterChip, setSelectedFilterChip] = useState<string>('');
	const [organizationsTree, setOrganizationsTree] = useState<TreeNode[]>([]);
	const [assignedRolesOptions, setAssignedRolesOptions] = useState<RoleType[]>([]);
	const [selectedFilterValues, setSelectedFilterValues] = useState<{
		[key: string]: string[];
	}>(
		pick(
			chips,
			TASK_FILTER_CHIPS.map((filter) => filter.id),
		),
	);

	const { getPhases } = usePhaseService();
	const { getSurveys } = useSurveyService();
	const { searchOrganizations, getOrganizationsTree, isLoadingOrganizations } =
		useOrganizationService();
	const { searchUsers, getUsersByOrganizationsIds, isLoadingUsers } = useUserService();
	const { searchRoles, isLoadingRoles, getAssignedRolesByOrganizationIds } =
		useRoleService();
	const {
		getTasks,
		searchTasks,
		isLoadingTasks,
		createTask,
		moveTask,
		deleteTasks: deleteTasksService,
		updateTasks: updateTasksService,
	} = useTaskService();

	const getTaskStatusOfCurrentLayout = useCallback(() => {
		let filter: any = {};
		switch (layout) {
			case 'board':
				filter.status = [TASK_STATUS.TODO, TASK_STATUS.IN_PROGRESS, TASK_STATUS.DONE];
				filter.pagination = false;
				break;
			case 'list':
				switch (TASK_TABS_LABELS[selectedTab]) {
					case 'Complete':
						filter.status = [TASK_STATUS.DONE];
						break;
					case 'Upcoming':
						filter.isUpcoming = true;
						break;
					case 'Archived':
						filter.isArchived = true;
						break;
					default:
						filter.status = [TASK_STATUS.TODO, TASK_STATUS.IN_PROGRESS];
						break;
				}

				filter.page = paginationMeta.page;

				break;
			default:
				break;
		}
		return filter;
	}, [layout, paginationMeta.page, selectedTab]);

	const getTasksCallback = useCallback(
		async (filters?: Record<string, any>) => {
			let filter: TaskFiltersType = { ...filters };

			if (phase && phase !== 'all') {
				filter.phase = taskSubMenuItems.find(
					(item: PhaseType) => item.name.toLowerCase() === phase,
				)?.id;
			}

			const taskStatus = getTaskStatusOfCurrentLayout();

			const result = await getTasks({ ...taskStatus, ...filter });

			switch (layout) {
				case 'board':
					setBoardTasksData(groupBy(result, 'status'));
					break;
				case 'list':
					setTasksData(result.data);
					setPaginationMeta(result.meta);
					break;
				default:
					break;
			}
		},
		[phase, getTaskStatusOfCurrentLayout, getTasks, layout, taskSubMenuItems],
	);

	const getOrganizationsTreeCallback = useCallback(
		async (showFunds: OrganizationTreePayloadType) => {
			const result = await getOrganizationsTree(showFunds);
			setOrganizationsTree(result);
		},
		[getOrganizationsTree],
	);

	const getSurveysCallback = useCallback(async () => {
		const { surveys } = await getSurveys();
		if (surveys.length) {
			const sortedSurveys = surveys.sort((a: SurveyType, b: SurveyType) => {
				return a.name.localeCompare(b.name);
			});

			const data = sortedSurveys.reduce(
				(data: SurveysInitialStateType, survey: SurveyType) => {
					if (DATA_TYPE_SURVEYS.includes(survey.name)) {
						data.dataTypeSurveys.push(survey);
					} else {
						data.surveyTypeSurveys.push(survey);
					}
					return data;
				},
				{ dataTypeSurveys: [], surveyTypeSurveys: [] },
			);
			setSurveysData(data);
		}
	}, [getSurveys]);

	const searchUsersCallback = useCallback(
		async (value?: string) => {
			const users = await searchUsers(
				value?.length ? { search: value.toLowerCase() } : {},
			);
			setUsersOptions([...users]);
		},
		[searchUsers],
	);

	const searchTasksCallback = useCallback(
		async (value?: string) => {
			setLoadingLinkedTaskOptions(true);
			const tasks = await searchTasks(
				value?.length ? { search: value.toLowerCase() } : {},
			);
			setLinkedTasksOptions(tasks);
			setLoadingLinkedTaskOptions(false);
		},
		[searchTasks],
	);

	const searchRolesCallback = useCallback(
		async (value?: string) => {
			if (isTaskModalOpen) {
				const users = await searchRoles(
					value?.length ? { search: value.toLowerCase() } : {},
				);
				setUserRolesOptions(users);
			}
		},
		[searchRoles, isTaskModalOpen],
	);

	const getPhasesCallback = useCallback(async () => {
		const phasesResult = await getPhases();
		setPhasesOptions(phasesResult);
	}, [getPhases]);

	const handlePageChange = (_event: ChangeEvent<unknown>, page: number) => {
		setPaginationMeta((prevMeta: PaginationMetaType) => ({
			...prevMeta,
			page: page,
		}));
	};

	const handleOpen = () => {
		setIsTaskModalOpen(true);
	};

	const handleClose = () => {
		setIsTaskModalOpen(false);
	};

	const handleCreateTask = useCallback(
		async (taskValues: CreateTaskType, resetForm: () => void) => {
			const { year, timePeriod, correspondingNumber, name, ...values } = taskValues;
			const taskData = {
				...values,
				name: name.trim(),
				survey: values.survey && values.survey['id'].toString(),
				phase: values.phase && { id: values.phase },
				linkedTasks: compact(values.linkedTasks),
				...(values.taskType !== 'general' && {
					period: {
						year: year && +year,
						timePeriod,
						correspondingNumber,
					},
				}),
			};
			const data = await createTask(taskData as TaskType);

			if (data) {
				getTasksCallback();
				dispatch(GET_PHASES({ getPhases }));
				handleClose();
				resetForm();
				setSelectedTreeValues([]);
			}
		},
		[createTask, dispatch, getPhases, getTasksCallback],
	);

	const onDragEnd = async (result: DropResult) => {
		const { source, destination, draggableId } = result;
		const sourceSwimlane = SWIMLANES[source.droppableId].id;

		// Only tasks of type "general" can be moved across columns if user is not super admin
		if (
			!user?.isSuperAdmin &&
			boardTasksData[sourceSwimlane].find(
				(task: TaskType) =>
					task.id === draggableId &&
					task.taskType !== 'general' &&
					destination?.droppableId !== source.droppableId,
			)
		) {
			sendNotification({
				msg: 'Only tasks of type "general" can be moved across columns',
				variant: 'warning',
			});
			return;
		}

		if (!destination) return;

		if (
			source.droppableId === destination.droppableId &&
			source.index === destination.index
		)
			return;

		const destinationSwimlane = SWIMLANES[destination.droppableId].id;
		const data = await moveTask({
			id: draggableId,
			targetIndex: destination.index,
			status: destinationSwimlane,
		});

		if (data.length > 0) {
			// Get the tasks of the destination swimlane
			const tasks = boardTasksData[destinationSwimlane] || [];

			// If the task is moved across swimlanes
			if (source.droppableId !== destination.droppableId) {
				const sourceTasks = boardTasksData[sourceSwimlane];
				const task = sourceTasks.splice(source.index, 1)[0];
				const updatedTask = data.find((item: TaskType) => item.id === task.id);
				if (updatedTask) {
					task.workflowStatus = updatedTask.workflowStatus;
				}
				tasks.splice(destination.index, 0, task);
				setBoardTasksData({
					...boardTasksData,
					[destinationSwimlane]: tasks,
					[sourceSwimlane]: sourceTasks,
				});
			} else {
				// If the task is moved within the same swimlane
				tasks.splice(destination.index, 0, tasks.splice(source.index, 1)[0]);
				setBoardTasksData({ ...boardTasksData, [destinationSwimlane]: tasks });
			}
		}
	};

	const deleteTasks = async (selectedTaskIds: string[]) => {
		const data = {
			ids: selectedTaskIds,
		};
		await deleteTasksService(data);
		dispatch(GET_PHASES({ getPhases }));
		const filteredTasksData = tasksData.filter(
			(task) => !selectedTaskIds.includes(task.id.toString()),
		);
		setIsDeleteModalOpen(false);
		setTasksData(filteredTasksData);
	};

	const updateTasks = async (value: boolean, selectedTaskIds: string[]) => {
		const payload = {
			isArchived: value,
			ids: selectedTaskIds,
		};
		await updateTasksService(payload);

		const updatedTasksData = tasksData.filter(
			(task) => !selectedTaskIds.includes(task.id.toString()),
		);
		setIsActionModalOpen(false);
		setTasksData(updatedTasksData);
	};

	const handleDeleteModalOpen = () => {
		setIsDeleteModalOpen(true);
	};

	const handleDeleteModalClose = () => {
		setIsDeleteModalOpen(false);
	};

	const handleActionModalOpen = () => {
		setIsActionModalOpen(true);
	};

	const handleActionModalClose = () => {
		setIsActionModalOpen(false);
	};

	const handleChangeFilters = useCallback(
		(selectedValues: { [key: string]: string[] }) => {
			setSelectedFilterValues(selectedValues);
			const filter = getTaskStatusOfCurrentLayout();

			if (!isEmpty(selectedValues))
				dispatch(
					GET_PHASES({ getPhases, taskFilters: { ...filter, ...selectedValues } }),
				);

			setPaginationMeta((prevMeta) => ({
				...prevMeta,
				page: PAGINATION_INITIAL_STATE.page,
			}));
		},
		[dispatch, getPhases, getTaskStatusOfCurrentLayout],
	);

	const handleResetFilters = (chip: string) => {
		if (router.query.organizationId) router.replace(`/tasks/${router.query.phase}`);
		const updatedFilterValues = { ...selectedFilterValues, [chip]: [] };
		handleChangeFilters(updatedFilterValues);
	};

	const getAssignedUsers = (chip: string, value?: string) => {
		if (chip === 'assignedUsers') {
			searchUsersCallback(value);
		}
	};

	const handleFiltersSelectedChip = (chip: string) => {
		setSelectedFilterChip(chip);
		getAssignedUsers(chip);
	};

	const handleSearchOptions = (value: string) => {
		getAssignedUsers(selectedFilterChip, value);
	};

	const getUsersByOrganizationsIdsCallback = useCallback(async () => {
		const users = await getUsersByOrganizationsIds({
			organizations: selectedTreeValues,
			fetchSuperAdmins: true,
		});
		setUsersOptions([...users]);
	}, [selectedTreeValues, getUsersByOrganizationsIds]);

	const searchOrganizationsCallback = useCallback(
		async (value?: string, level?: string) => {
			const searchData = value?.length ? { search: value.toLowerCase() } : {};
			const data = await searchOrganizations({ ...searchData, ...(level && { level }) });
			setOrganizationsOptions(data);
		},
		[searchOrganizations],
	);

	const getAssignedRolesByOrganizationIdsCallback = useCallback(async () => {
		const roles = await getAssignedRolesByOrganizationIds({
			organizations: selectedTreeValues,
		});
		setAssignedRolesOptions(roles);
	}, [selectedTreeValues, getAssignedRolesByOrganizationIds]);

	useEffect(() => {
		if (!selectedTreeValues.length) {
			searchUsersCallback();
		}
	}, [selectedTreeValues, searchUsersCallback]);

	useEffect(() => {
		if (organizationsOptions.length && selectedTreeValues.length) {
			getUsersByOrganizationsIdsCallback();
		}
		if (selectedTreeValues.length) {
			getAssignedRolesByOrganizationIdsCallback();
		} else {
			setAssignedRolesOptions([]);
		}
	}, [
		organizationsOptions,
		selectedTreeValues,
		getUsersByOrganizationsIdsCallback,
		getAssignedRolesByOrganizationIdsCallback,
	]);

	useEffect(() => {
		getOrganizationsTreeCallback(isTaskModalOpen ? { showFunds: false } : {});
	}, [getOrganizationsTreeCallback, isTaskModalOpen]);

	useEffect(() => {
		if (phase !== currentPhase) {
			dispatch(SET_CURRENT_PHASE({ currentPhase: phase }));
		}
	}, [currentPhase, dispatch, phase]);

	useEffect(() => {
		getTasksCallback(selectedFilterValues);
	}, [getTasksCallback, selectedFilterValues]);

	useEffect(() => {
		if (router.query.organizationId) {
			handleChangeFilters({ organization: [router.query.organizationId as string] });
		}
	}, [handleChangeFilters, router.query.organizationId]);

	useEffect(() => {
		setPaginationMeta((prevMeta: PaginationMetaType) => ({
			...prevMeta,
			page: PAGINATION_INITIAL_STATE.page,
		}));
	}, [selectedTab]);

	useEffect(() => {
		getSurveysCallback();
		if (isTaskModalOpen) {
			getPhasesCallback();
			searchTasksCallback();
			searchRolesCallback();
			searchOrganizationsCallback();
		}
	}, [
		isTaskModalOpen,
		getPhasesCallback,
		searchRolesCallback,
		getSurveysCallback,
		searchTasksCallback,
		searchOrganizationsCallback,
	]);

	const buttons = [
		<Button
			key="board"
			onClick={() => setLayout('board')}
			sx={{
				...styles.viewButtons,
				backgroundColor:
					layout === 'board'
						? (theme: Theme) => theme.palette.action.selected
						: 'inherit',
			}}
		>
			{<Image src={VerticalColumns} alt="logo" />}
		</Button>,
		<Button
			key="list"
			onClick={() => setLayout('list')}
			sx={{
				...styles.viewButtons,
				backgroundColor:
					layout === 'list' ? (theme: Theme) => theme.palette.action.selected : 'inherit',
			}}
		>
			{<Image src={HorizontalColumns} alt="logo" />}
		</Button>,
	];

	return (
		<Box>
			<SecondaryHeader
				leftCustomElement={
					<Grid container alignItems="center" spacing={2}>
						<Grid item>
							<Typography
								color="textPrimary"
								fontSize="24px"
								fontWeight="600"
								textTransform="capitalize"
								lineHeight="29px"
							>
								{phase}
							</Typography>
						</Grid>
						<Grid item>
							<ButtonGroup size="small" aria-label="small button group">
								{buttons}
							</ButtonGroup>
						</Grid>
					</Grid>
				}
				showPrimaryBtn={user?.isSuperAdmin}
				primaryBtnText="Add Task"
				primaryBtnHandler={handleOpen}
			/>
			<ManageTaskModal
				open={isTaskModalOpen}
				loading={isLoadingTasks}
				loadingOrganizations={isLoadingOrganizations}
				loadingUsers={isLoadingUsers}
				loadingRoles={isLoadingRoles}
				loadingLinkedTaskOptions={loadingLinkedTaskOptions}
				handleClose={handleClose}
				handleCreateTask={handleCreateTask}
				handleSearchUsers={debounce(
					selectedTreeValues.length ? () => {} : searchUsersCallback,
					500,
				)}
				handleSearchRoles={debounce(searchRolesCallback, 500)}
				phase={phasesOptions.find((option) => option.name.toLowerCase() === phase)?.id}
				userRolesOptions={userRolesOptions}
				usersOptions={usersOptions}
				linkedTasksOptions={linkedTasksOptions}
				phasesOptions={phasesOptions}
				organizationsOptions={organizationsOptions}
				organizationsTreeOptions={organizationsTree}
				surveysData={surveysData}
				selectedTreeValues={selectedTreeValues}
				setSelectedTreeValues={setSelectedTreeValues}
				assignedRolesOptions={assignedRolesOptions}
			/>
			<Grid container>
				<FilterChips
					chips={TASK_FILTER_CHIPS}
					selectedChip={selectedFilterChip}
					selectedValues={selectedFilterValues}
					handleReset={handleResetFilters}
					handleSearch={debounce(handleSearchOptions, 500)}
					handleChange={handleChangeFilters}
					handleSelectedChip={handleFiltersSelectedChip}
					options={{
						taskType: TASK_TYPE_OPTIONS,
						workflowStatus: uniqBy(
							[
								...SURVEY_DATA_WORKFLOW_OPTIONS,
								...DELIVERABLE_TASK_WORKFLOW_OPTIONS,
								...GENERAL_TASK_WORKFLOW_OPTIONS,
							],
							'id',
						),
						assignedUsers: usersOptions,
						organization: organizationsTree,
						priority: TASK_PRIORITY_OPTIONS,
					}}
					loading={isLoadingOrganizations || isLoadingUsers}
				/>
			</Grid>

			{
				layout === 'board' ? (
					<DragDropContext onDragEnd={onDragEnd}>
						<Grid container sx={styles.itemContainer} spacing={3}>
							{Object.entries(SWIMLANES).map(([swimlaneId, swimlane]) => {
								return (
									<Grid key={swimlaneId} item xs={12} md={4}>
										<Droppable key={swimlaneId} droppableId={swimlaneId}>
											{(provided) => (
												<>
													<Swimlane
														key={swimlaneId}
														provided={provided}
														swimlane={swimlane}
														tasksData={boardTasksData[swimlane.id]}
													/>
												</>
											)}
										</Droppable>
									</Grid>
								);
							})}
						</Grid>
					</DragDropContext>
				) : (
					<TasksTable
						tasksData={tasksData}
						setSelectedTab={setSelectedTab}
						selectedTab={selectedTab}
						isLoading={isLoadingTasks}
						paginationMeta={paginationMeta}
						setPaginationMeta={setPaginationMeta}
						onPageChange={handlePageChange}
						isDeleteModalOpen={isDeleteModalOpen}
						handleDeleteModalOpen={handleDeleteModalOpen}
						handleDeleteModalClose={handleDeleteModalClose}
						deleteTasks={deleteTasks}
						updateTasks={updateTasks}
						handleActionModalOpen={handleActionModalOpen}
						handleActionModalClose={handleActionModalClose}
						isActionModalOpen={isActionModalOpen}
					/>
				)
				// TODO:De prioritize
				// <TasksCalendar />
			}
		</Box>
	);
};

export default Tasks;
