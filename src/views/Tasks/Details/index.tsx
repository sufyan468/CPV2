import { ChangeEvent, Fragment, useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { ChevronLeft as ChevronLeftIcon } from '@mui/icons-material';
import { Box, Grid, Theme, Tooltip, Typography } from '@mui/material';
import { compact, debounce, isEmpty } from 'lodash';
import ManageTaskModal from '../ManageTaskModal';
import DataContent from './DataContent';
import DetailsInfo from './DetailsInfo';
import { SummaryContent } from './SummaryContent';
import SurveyContent from './SurveyContent';
import CopyIcon from '@/assets/icons/Copy.svg';
import InfoIcon from '@/assets/icons/infoIcon.svg';
import NotificationIcon from '@/assets/icons/Notification.svg';
import {
	ArchiveModal,
	Button,
	DeleteModal,
	HTMLTitle,
	Loader,
	Modal,
	SecondaryHeader,
	Sidebar,
	Tabs,
} from '@/components';
import useNotification from '@/hooks/useNotification';
import { useCpv1SurveyService } from '@/store/services/cpv1SurveyData.service';
import { useOrganizationService } from '@/store/services/organization.service';
import { usePhaseService } from '@/store/services/phase.service';
import { useRoleService } from '@/store/services/role.service';
import { useSurveyService } from '@/store/services/survey.service';
import { useSurveyResultService } from '@/store/services/surveyResult.service';
import { useTaskService } from '@/store/services/task.service';
import { useUserService } from '@/store/services/user.service';
import { RootState } from '@/store/slices';
import { DATA_TYPE_SURVEYS } from '@/utils/constants';
import { TASK_STATUS } from '@/utils/enums';
import {
	formatPeriod,
	formatLinkedTasksOptions,
	getPeriodDateRange,
} from '@/utils/helpers';
import {
	CreateTaskType,
	UserType,
	SurveyResultType,
	SurveysInitialStateType,
	SurveyType,
	TaskType,
	OrganizationType,
} from '@/utils/types';
import { Comments } from '@/views/Comments';
import { Notes } from './Notes';
import PrivateRoute from '@/components/PrivateRoute';

const INITIAL_SURVEY_RESULT = {
	currentPageNo: 0,
	resultData: {},
	isSubmitted: false,
};

const styles = {
	badge: {
		'& .MuiBadge-badge': {
			fontSize: '10px',
			lineHeight: '12px',
			height: '16px',
			minWidth: '16px',
			p: 0,
			top: '-2px',
			color: (theme: Theme) => theme.palette.common.white,
		},
	},
	textEllipsis: {
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		display: '-webkit-box',
		WebkitLineClamp: '2',
		WebkitBoxOrient: 'vertical',
		maxWidth: 590,
		color: (theme: Theme) => theme.palette.common.black,
	},
};

const TaskDetail = () => {
	const router = useRouter();
	const { id, showNotes, showSummary } = router.query;

	const { getPhases } = usePhaseService();
	const [sendNotification] = useNotification();
	const { searchRoles, isLoadingRoles } = useRoleService();
	const { sendSurveyDataToCpv1 } = useCpv1SurveyService();
	const { getSurvey, getSurveys, isLoadingSurveys } = useSurveyService();
	const { getTask, searchTasks, deleteTasks, updateTask, isLoadingTasks } =
		useTaskService();
	const { searchOrganizations, isLoadingOrganizations } = useOrganizationService();
	const { getSurveyResultByTaskId, isLoadingSurveyResult } = useSurveyResultService();
	const { getAllSuperAdmins, getMentionableUsers, searchUsers, isLoadingUsers } =
		useUserService();

	const { currentPhase } = useSelector((state: RootState) => state.phase);
	const { data: user } = useSelector((state: RootState) => state.me);
	const isSuperAdmin = user?.isSuperAdmin;
	const [usersOptions, setUsersOptions] = useState([]);
	const [usersForMentions, setUsersForMentions] = useState([]);
	const [linkedTasksOptions, setLinkedTasksOptions] = useState<TaskType[]>([]);
	const [showSidebar, setShowSidebar] = useState(true);
	const [phasesOptions, setPhasesOptions] = useState([]);
	const [selectedTab, setSelectedTab] = useState<number>(0);
	const [task, setTask] = useState<TaskType>({} as TaskType);
	const [userRolesOptions, setUserRolesOptions] = useState([]);
	const [survey, setSurvey] = useState<SurveyType>({} as SurveyType);
	const [organizationsOptions, setOrganizationsOptions] = useState([]);
	const [isManageModalOpen, setIsManageModalOpen] = useState<boolean>(false);
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
	const [isArchiveModalOpen, setIsArchiveModalOpen] = useState<boolean>(false);
	const [isRestoreModalOpen, setIsRestoreModalOpen] = useState<boolean>(false);
	const [loadingLinkedTaskOptions, setLoadingLinkedTaskOptions] =
		useState<boolean>(false);
	const [surveysData, setSurveysData] = useState<SurveysInitialStateType>({
		surveyTypeSurveys: [],
		dataTypeSurveys: [],
	});
	const [superAdminList, setSuperAdminList] = useState([]);
	const [surveyResult, setSurveyResult] =
		useState<SurveyResultType>(INITIAL_SURVEY_RESULT);

	const resetSurveyResult = () => {
		setSurveyResult(INITIAL_SURVEY_RESULT);
	};

	const getSurveyCallback = useCallback(async () => {
		if (task?.survey) {
			const data = await getSurvey(+task.survey);
			setSurvey(data.survey);
		}
	}, [getSurvey, task.survey]);

	const getAllSurveys = useCallback(async () => {
		const { surveys } = await getSurveys();
		if (surveys.length) {
			const data = surveys.reduce(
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

	const searchOrganizationsCallback = useCallback(
		async (value?: string) => {
			if (isManageModalOpen) {
				const data = await searchOrganizations(
					value?.length ? { search: value.toLowerCase() } : {},
				);
				setOrganizationsOptions(data);
			}
		},
		[searchOrganizations, isManageModalOpen],
	);

	const searchUsersCallback = useCallback(
		async (value?: string) => {
			if (isManageModalOpen) {
				const users = await searchUsers(
					value?.length ? { search: value.toLowerCase() } : {},
				);
				setUsersOptions(users);
			}
		},
		[searchUsers, isManageModalOpen],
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
			if (isManageModalOpen) {
				const users = await searchRoles(
					value?.length ? { search: value.toLowerCase() } : {},
				);
				setUserRolesOptions(users);
			}
		},
		[searchRoles, isManageModalOpen],
	);

	const getMentionableUsersCallback = useCallback(async () => {
		if (!isEmpty(task.id)) {
			const users = await getMentionableUsers(task.id);
			const usersOptionsForMention = users.map((user: UserType) => ({
				id: user.id,
				value: user.userName,
				pictureUrl: user.pictureUrl,
			}));
			setUsersForMentions(usersOptionsForMention);
		}
	}, [getMentionableUsers, task.id]);

	const getOptions = useCallback(async () => {
		const phasesResult = await getPhases();
		setPhasesOptions(phasesResult);
		await searchOrganizationsCallback();
		await searchUsersCallback();
		await searchTasksCallback();
		await searchRolesCallback();
	}, [
		getPhases,
		searchOrganizationsCallback,
		searchUsersCallback,
		searchTasksCallback,
		searchRolesCallback,
	]);

	const getAllSuperAdminsCallback = useCallback(async () => {
		const users = await getAllSuperAdmins();
		const superAdminOptionForMention = users.map((user: UserType) => ({
			id: user.id,
			value: user.userName,
			pictureUrl: user.pictureUrl,
		}));
		setSuperAdminList(superAdminOptionForMention);
	}, [getAllSuperAdmins]);

	useEffect(() => {
		getSurveyCallback();
	}, [getSurveyCallback]);

	useEffect(() => {
		getAllSurveys();
	}, [getAllSurveys]);

	useEffect(() => {
		if (isManageModalOpen) {
			getOptions();
		}
	}, [getOptions, isManageModalOpen]);

	useEffect(() => {
		if (user?.isSuperAdmin) {
			getAllSuperAdminsCallback();
		}
	}, [getAllSuperAdminsCallback, user?.isSuperAdmin]);

	useEffect(() => {
		switch (true) {
			case ['survey', 'data'].includes(task.taskType) && !isEmpty(showNotes):
				setSelectedTab(2);
				break;
			case ['survey', 'data'].includes(task.taskType) && !isEmpty(showSummary):
				setSelectedTab(1);
				break;
			case ['general', 'deliverable'].includes(task.taskType) && !isEmpty(showSummary):
				setSelectedTab(0);
				break;
			case ['general', 'deliverable'].includes(task.taskType) && !isEmpty(showNotes):
				setSelectedTab(1);
				break;
		}
	}, [showNotes, showSummary, task.taskType]);

	const handleTabChange = (event: ChangeEvent<{}>, newValue: number) => {
		setSelectedTab(newValue);
		// restore result if coming back to survey tab
		if (newValue === 0 && task.taskType === 'survey') {
			getSurveyResult(task.id);
		}
	};

	const getSurveyResult = useCallback(
		async (id: string) => {
			const response = await getSurveyResultByTaskId(id);
			setSurveyResult({
				id: response.id || null,
				resultData: response.resultData || {},
				currentPageNo: response.currentPageNo || 0,
				isSubmitted: response.isSubmitted || false,
			});
		},
		[getSurveyResultByTaskId],
	);

	const getTaskById = useCallback(async () => {
		const friendlyId = id?.toString().split('-').pop();
		const task = await getTask(friendlyId as string);
		if (!isEmpty(task)) {
			setTask({ ...task, linkedTasks: formatLinkedTasksOptions(task.linkedTasks) });
			getSurveyResult(task.id);
		}
		if (task?.survey) {
			const result = await getSurvey(+task.survey);
			setSurvey(result.survey);
		}
	}, [getTask, getSurvey, getSurveyResult, id]);

	const tabs = [
		...(task?.taskType === 'survey'
			? ['Survey']
			: task?.taskType === 'data'
			  ? ['Data Upload']
			  : []),
		'Summary',
		...(isSuperAdmin ? ['Notes'] : []),
		//TODO: Need that in future
		// 'Activity Log',
	];

	const handleBackClick = () => {
		router.back();
	};

	useEffect(() => {
		getMentionableUsersCallback();
	}, [getMentionableUsersCallback]);

	const details = [
		{ heading: 'Details', children: <DetailsInfo task={task} setTask={setTask} /> },
		//TODO: De prioritize
		// {
		// 	heading: 'Insights',
		// 	children: <Insights labels={['Nelli.AI', 'Insights']} />,
		// 	leftSideIcon: <Image src={LinkIcon} alt="external Link" />,
		// },
		{
			heading: 'Comments',
			children: (
				<Box width="320px">
					<Comments taskId={task.id} usersForMentions={usersForMentions} />
				</Box>
			),
		},
	];

	const handleCopyTaskLinkToClipBoard = () => {
		const path = router.asPath;
		const generatePath = `${window.location.origin}${path}`;
		navigator.clipboard.writeText(generatePath);
		sendNotification({ msg: 'Task link copied to clipboard', variant: 'success' });
	};

	const handleClose = () => {
		setIsManageModalOpen(false);
	};

	const handleUpdateTask = useCallback(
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
						timePeriod: timePeriod,
						correspondingNumber: correspondingNumber,
					},
				}),
			};
			const data = await updateTask(task.id, taskData as TaskType);
			if (data) {
				setTask({ ...task, ...data });
				handleClose();
				resetForm();
			}
		},
		[task, updateTask],
	);

	const handleUpdateTaskWithKey = useCallback(
		async (key: string, value: string) => {
			const data = await updateTask(task.id, { [key]: value } as unknown as TaskType);
			setTask({ ...task, ...data });
		},
		[task, updateTask],
	);

	const handleDeleteTask = async () => {
		await deleteTasks({ ids: [task.id] });
		setIsDeleteModalOpen(false);
		router.push(`/tasks/${currentPhase}`);
	};

	const handleArchiveTask = async () => {
		const data = await updateTask(task.id, { isArchived: true } as TaskType);
		setIsArchiveModalOpen(false);
		setTask({ ...task, ...data });
	};

	const handleRestoreTask = async () => {
		const data = await updateTask(task.id, { isArchived: false } as TaskType);
		setIsRestoreModalOpen(false);
		setTask({ ...task, ...data });
	};

	const changeTaskStatus = async (
		status: string,
		message: string | null,
		workflowStatus?: string,
	) => {
		const data = await updateTask(
			task.id,
			{
				status: TASK_STATUS.IN_PROGRESS,
				workflowStatus: workflowStatus,
			} as TaskType,
			message,
		);
		const { status: updatedStatus, workflowStatus: updatedWorkflowStatus } = data;
		setTask((prevTask) => ({
			...prevTask,
			status: updatedStatus,
			workflowStatus: updatedWorkflowStatus,
		}));
	};

	const getComponent = (taskType: string) => {
		switch (taskType) {
			case 'survey':
				return (
					<SurveyContent
						key="Survey"
						task={task}
						survey={survey}
						sendToCpv1={sendToCpv1}
						showingSidebar={showSidebar}
						changeTaskStatus={changeTaskStatus}
						taskStatus={task.status as TASK_STATUS}
						surveyResult={surveyResult}
						setSurveyResult={setSurveyResult}
					/>
				);
			case 'data':
				return (
					<DataContent
						task={task}
						key="Data Upload"
						sendToCpv1={sendToCpv1}
						showingSidebar={showSidebar}
						surveyName={survey.name}
						surveyResult={surveyResult}
						setSurveyResult={setSurveyResult}
						resetSurveyResult={resetSurveyResult}
						changeTaskStatus={changeTaskStatus}
						user={user}
					/>
				);

			default:
				return;
		}
	};

	useEffect(() => {
		if (id) {
			getTaskById();
		}
	}, [getTaskById, id]);

	const sendToCpv1 = (surveyResult: SurveyResultType) => {
		const org = task.organization as OrganizationType;
		const isOrgPortco = org.level === 'portco';
		const isOrgGp = org.level === 'gp';
		const { startDate, endDate } = getPeriodDateRange(task.period!);
		const surveyResultData = {
			cpv2_survey_result_id: surveyResult.id!,
			data: JSON.stringify(surveyResult.resultData),
			current_page_no: surveyResult.currentPageNo || null,
			survey_id: task.survey!,
			company: isOrgPortco ? org.name : null,
			fund: isOrgPortco ? org.portco!.fund!.name : null,
			investor: isOrgGp
				? org.name
				: isOrgPortco
				  ? org.portco!.fund!.organization!.name
				  : null,
			lp: isOrgGp
				? org.parentOrganization?.name
				: isOrgPortco
				  ? org.portco!.fund!.organization!.parentOrganization?.name
				  : org.name,
			period: formatPeriod(task.period!),
			start_date: startDate,
			end_date: endDate,
		};
		sendSurveyDataToCpv1(surveyResultData, null);
	};

	if (isLoadingSurveyResult || isLoadingSurveys) return <Loader />;

	if (isEmpty(task)) {
		return <PrivateRoute />;
	}

	return (
		<Fragment>
			<HTMLTitle title={task?.name} />
			<SecondaryHeader
				title={task?.name as string}
				leftCustomElement={
					<Grid container sx={{ gap: '24px', alignItems: 'center' }}>
						<Grid item>
							<Grid container alignItems="center" gap="24px">
								<Grid item>
									<ChevronLeftIcon
										onClick={handleBackClick}
										sx={{
											height: '15px',
											width: '15px',
											cursor: 'pointer',
											fill: (theme: Theme) => theme.palette.text.secondary,
										}}
									/>
								</Grid>
								<Grid item>
									<Tooltip title={task.name} placement="bottom-start">
										<Typography
											fontSize="24px"
											lineHeight="29px"
											fontWeight="600"
											sx={styles.textEllipsis}
										>
											{task.name}
										</Typography>
									</Tooltip>
								</Grid>
							</Grid>
						</Grid>
					</Grid>
				}
				rightCustomElement={
					<Grid container gap="8px">
						<Grid item>
							<Button
								text="Copy"
								startIcon={<Image src={CopyIcon} alt="CopyIcon" />}
								variant="text"
								onClick={handleCopyTaskLinkToClipBoard}
							/>
						</Grid>

						{user?.isSuperAdmin ? (
							<>
								<Grid item>
									<Button
										text="Delete Task"
										variant="outlined"
										color="error"
										customStyles={{
											borderColor: (theme: Theme) => theme.palette.error.main,
										}}
										onClick={() => setIsDeleteModalOpen(true)}
									/>
								</Grid>
								<Grid item>
									<Button
										text={task.isArchived ? 'Restore' : 'Archive Task'}
										variant="outlined"
										customStyles={{
											color: (theme: Theme) => theme.borderColor.button,
											borderColor: (theme: Theme) => theme.borderColor.button,
										}}
										onClick={() =>
											task.isArchived
												? setIsRestoreModalOpen(true)
												: setIsArchiveModalOpen(true)
										}
									/>
								</Grid>
								<Grid item>
									<Button
										text={'Manage Task Details'}
										variant="contained"
										onClick={() => setIsManageModalOpen(!isManageModalOpen)}
									/>
								</Grid>
							</>
						) : null}
					</Grid>
				}
			/>
			<Grid container wrap="nowrap" height="calc(100vh - 136px)">
				<Grid
					item
					sx={{
						width: showSidebar ? 'calc(100% - 377px)' : 'calc(100% - 62px)',
						transition: 'ease-in-out 300ms',
					}}
				>
					<Tabs
						labels={tabs}
						selectedTab={selectedTab}
						handleTabChange={handleTabChange}
						components={compact([
							getComponent(task.taskType),
							<SummaryContent
								key="Summary Content"
								task={task}
								usersForMentions={usersForMentions}
								handleUpdateSummary={handleUpdateTaskWithKey}
							/>,
							<Notes
								key="Notes"
								task={task}
								usersForMentions={superAdminList}
								handleUpdateNotes={handleUpdateTaskWithKey}
							/>,
							//TODO: De prioritize <NotesContent key="Notes" />,
							//TODO: De prioritize  <ActivityContent key="Activity Log" />,
						])}
					/>
				</Grid>
				<Sidebar
					details={details}
					icons={[
						{ data: <Image src={InfoIcon} alt="info" /> },
						// TODO: De prioritize
						// {
						// 	data: (
						// 		<Badge color="error" badgeContent={1} sx={styles.badge}>
						// 			<Image src={InsightsIcon} alt="InsightsIcon" />
						// 		</Badge>
						// 	),
						// },
						{
							data: <Image src={NotificationIcon} alt="NotificationIcon" />,
						},
					]}
					showSidebar={showSidebar}
					setShowSidebar={setShowSidebar}
				/>
			</Grid>
			<ManageTaskModal
				open={isManageModalOpen}
				task={task}
				survey={survey}
				loading={isLoadingTasks}
				loadingUsers={isLoadingUsers}
				loadingRoles={isLoadingRoles}
				loadingLinkedTaskOptions={loadingLinkedTaskOptions}
				loadingOrganizations={isLoadingOrganizations}
				handleClose={() => setIsManageModalOpen(!isManageModalOpen)}
				handleCreateTask={handleUpdateTask}
				handleSearchRoles={debounce(searchRolesCallback, 500)}
				userRolesOptions={userRolesOptions}
				usersOptions={usersOptions}
				linkedTasksOptions={linkedTasksOptions}
				phasesOptions={phasesOptions}
				organizationsOptions={organizationsOptions}
				surveysData={surveysData}
			/>
			{isDeleteModalOpen && (
				<DeleteModal
					open={isDeleteModalOpen}
					title="Delete Task"
					actionBtnTitle={'Delete Task'}
					handleClose={() => setIsDeleteModalOpen(false)}
					handleDelete={handleDeleteTask}
					entityName={task.name}
				/>
			)}
			{isArchiveModalOpen && (
				<ArchiveModal
					open={isArchiveModalOpen}
					title="Archive Task"
					btnTitle={'Archive Task'}
					handleClose={() => setIsArchiveModalOpen(false)}
					archivedEntity={task.name}
					handleArchived={handleArchiveTask}
					isLoading={false}
				/>
			)}
			<Modal
				loading={false}
				actionHandler={handleRestoreTask}
				handleClose={() => setIsRestoreModalOpen(false)}
				open={isRestoreModalOpen}
				title="Restore Task"
				actionBtnTitle={'Restore Task'}
			>
				<Typography fontSize="14px" lineHeight="21px">
					Are you sure you want to restore{' '}
					<Box component="span" fontWeight="600" fontSize="13px">
						{task.name}
					</Box>
				</Typography>
			</Modal>
		</Fragment>
	);
};

export default TaskDetail;
