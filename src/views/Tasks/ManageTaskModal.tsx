import React, {
	ChangeEvent,
	Dispatch,
	FC,
	SetStateAction,
	useEffect,
	useState,
} from 'react';
import Image from 'next/image';
import { Grid, Typography, Theme, IconButton, Divider } from '@mui/material';
import moment from 'moment';
import * as Yup from 'yup';
import { useFormik, FormikProvider, FieldArray } from 'formik';
import { find, isEmpty, filter, xor } from 'lodash';
import {
	Modal,
	Select,
	TextField,
	Autocomplete,
	Button,
	Editor,
	TreeView,
} from '@/components';
import {
	TASK_TYPE_OPTIONS,
	TASK_PRIORITY_OPTIONS,
	TIME_PERIOD_OPTIONS,
	SURVEY_DATA_WORKFLOW_OPTIONS,
	YEAR_OPTIONS,
	QUARTER_OPTIONS,
	MONTH_OPTIONS,
	DELIVERABLE_TASK_CATEGORIES,
	DELIVERABLE_TASK_WORKFLOW_OPTIONS,
	GENERAL_TASK_WORKFLOW_OPTIONS,
} from '@/utils/constants';
import { formatLinkedTasksOptions, isSubmitButtonDisabled } from '@/utils/helpers';
import {
	CreateTaskType,
	OrganizationType,
	PhaseType,
	RoleType,
	SurveyType,
	SurveysInitialStateType,
	TaskType,
	TreeNode,
	UserType,
} from '@/utils/types';
import DeleteIcon from '@/assets/icons/Trash.svg';

// const styles = {
// 	container: {
// 		width: '100%',
// 		height: '325px',
// 		alignItems: 'center',
// 		flexDirection: 'column',
// 		justifyContent: 'center',
// 		background: (theme: Theme) => theme.palette.info.main,
// 		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
// 		borderRadius: '8px',
// 		'&:hover': {
// 			cursor: 'pointer',
// 		},
// 	},
// 	uploadContainer: {
// 		width: '100%',
// 		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
// 		borderRadius: '8px',
// 		height: '300px',
// 		maxHeight: '300px',
// 		overFlowY: 'scroll',
// 		overflow: 'auto',
// 	},
// 	uploadFileContainer: {
// 		alignItems: 'center',
// 		justifyContent: 'space-between',
// 		padding: '24px',
// 	},
// 	uploadButton: {
// 		padding: '10px 20px',
// 		border: (theme: Theme) => `1px solid ${theme.borderColor.button}`,
// 		color: (theme: Theme) => theme.palette.text.secondary,
// 	},
// 	filesContainer: {
// 		alignItems: 'center',
// 		justifyContent: 'space-between',
// 		padding: '16px',
// 		gap: '16px',
// 		borderTop: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
// 	},
// 	chip: {
// 		p: '2px',
// 		background: (theme: Theme) => theme.chip.admin,
// 	},
// };

const styles = {
	label: {
		fontSize: 13,
		fontWeight: 600,
		paddingBottom: 1,
		color: 'text.primary',
		lineHeight: '15.6px',
	},
	account: {
		border: '1px solid',
		borderRadius: '8px',
		borderColor: (theme: Theme) => theme.palette.text.primary,
		'&:hover': {
			cursor: 'pointer',
			borderColor: 'primary.main',
		},
	},
	accountTypography: {
		color: (theme: Theme) => theme.palette.text.secondary,
		opacity: 1,
		fontSize: 13,
	},
	chip: { mr: 1, my: 1, backgroundColor: '#F1F7F8', border: 'none' },

	editorStyle: {
		height: '100px',
	},
	addLinkedTaskButton: {
		p: '5px 20px',
		border: (theme: Theme) => `1px solid ${theme.palette.secondary.dark}`,
		color: (theme: Theme) => theme.palette.secondary.dark,
		fontSize: '13px',
	},
};

type ManageTaskModalProps = {
	open: boolean;
	loading?: boolean;
	loadingOrganizations?: boolean;
	loadingUsers?: boolean;
	loadingRoles?: boolean;
	loadingLinkedTaskOptions?: boolean;
	handleClose: () => void;
	handleCreateTask: (_arg: CreateTaskType, _resetForm: () => void) => void;
	handleSearchOrganizations?: (_arg: string) => void;
	handleSearchUsers?: (_arg?: string) => void;
	handleSearchTasks?: (_arg?: string) => void;
	handleSearchRoles?: (_arg?: string) => void;
	phase?: string;
	usersOptions: UserType[];
	linkedTasksOptions: TaskType[];
	userRolesOptions: RoleType[];
	phasesOptions: PhaseType[];
	organizationsOptions: OrganizationType[];
	organizationsTreeOptions?: TreeNode[];
	selectedTreeValues?: string[];
	setSelectedTreeValues?: Dispatch<SetStateAction<string[]>>;
	surveysData: SurveysInitialStateType;
	survey?: SurveyType;
	task?: TaskType;
	assignedRolesOptions?: RoleType[];
};

const ManageTaskModal: FC<ManageTaskModalProps> = ({
	open,
	loading = false,
	loadingOrganizations,
	loadingUsers,
	loadingRoles,
	loadingLinkedTaskOptions,
	handleClose,
	handleCreateTask,
	handleSearchOrganizations,
	handleSearchUsers,
	handleSearchTasks,
	handleSearchRoles,
	phase,
	userRolesOptions,
	usersOptions,
	linkedTasksOptions,
	phasesOptions,
	organizationsOptions,
	organizationsTreeOptions,
	surveysData,
	task: currentTask,
	survey,
	selectedTreeValues = [],
	setSelectedTreeValues,
	assignedRolesOptions,
}) => {
	const [treeViewAnchorEl, setTreeViewAnchorEl] = useState<null>(null);
	const [isTreeViewOpen, setIsTreeViewOpen] = useState<boolean>(false);
	const [expandedTreeNodes, setExpandedTreeNodes] = useState<string[]>([]);

	const initialCreateTaskState: CreateTaskType = {
		name: '',
		taskType: '',
		survey: null,
		priority: 'medium',
		startDate: moment(new Date()).format('YYYY-MM-DD'),
		dueDate: '',
		summary: '',
		phase: phase || '',
		approver: null,
		organization: [],
		assignedUsers: [],
		visibleToUsers: [],
		visibleToRoles: [],
		year: '',
		timePeriod: '',
		correspondingNumber: '',
		linkedTasks: [],
		assignedRoles: [],
	};
	const validationSchema = Yup.object({
		name: Yup.string().required('Name is required'),
		taskType: Yup.string().required('Task type is required'),
		survey: Yup.object().when('taskType', {
			is: (value: string) => ['survey', 'data'].includes(value),
			then: (schema) => schema.required('Please select type'),
			otherwise: (schema) => schema.notRequired(),
		}),
		deliverableCategory: Yup.string().when('taskType', {
			is: (value: string) => ['deliverable'].includes(value),
			then: (schema) => schema.required('Please select deliverable category'),
			otherwise: (schema) => schema.notRequired(),
		}),
		priority: Yup.string().required('Priority is required'),
		startDate: Yup.date().required('Start date is required'),
		dueDate: Yup.date().required('Due date is required'),
		phase: Yup.string().required('Phase is required'),
		organization: !isEmpty(currentTask)
			? Yup.object().required('Entity is requireds')
			: Yup.array().min(1, 'Entity is required'),
		year: Yup.string()
			.matches(/^\d{4}$/, 'Year must have 4 digits')
			.when('taskType', {
				is: (value: string) => ['survey', 'data'].includes(value),
				then: (schema) => schema.required('Year is required'),
				otherwise: (schema) => schema.notRequired(),
			}),
		timePeriod: Yup.string().when('taskType', {
			is: (value: string) => ['survey', 'data'].includes(value),
			then: (schema) => schema.required('Please select a cadence'),
			otherwise: (schema) => schema.notRequired(),
		}),
		correspondingNumber: Yup.string().when('taskType', {
			is: (value: string) => ['survey', 'data'].includes(value),
			then: (schema) => schema.required('Please select a time period'),
			otherwise: (schema) => schema.notRequired(),
		}),
	});

	const [task, setTask] = useState({} as TaskType);
	useEffect(() => {
		if (open) setTask(structuredClone(currentTask) as TaskType);
	}, [currentTask, open]);

	const formik = useFormik({
		initialValues: isEmpty(task)
			? initialCreateTaskState
			: {
					...task,
					survey: !isEmpty(task.survey) ? survey : null,
					phase: task.phase.id,
					...(task.period && {
						...task.period,
						year: task.period?.year.toString(),
					}),
					startDate: moment(task.startDate).format('YYYY-MM-DD'),
					dueDate: moment(task.dueDate).format('YYYY-MM-DD'),
			  },
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: (values, { resetForm }) => {
			handleCreateTask(values, resetForm);
		},
	});

	const handleCloseModal = () => {
		handleClose();
		formik.resetForm();
		setSelectedTreeValues && setSelectedTreeValues([]);
	};

	const handleClickTreeView = (event: React.MouseEvent<HTMLElement>) => {
		setIsTreeViewOpen(true);
		setTreeViewAnchorEl(event.currentTarget as any);
	};

	const handleCloseTreeView = () => {
		setIsTreeViewOpen(false);
		setTreeViewAnchorEl(null);
	};

	const addEntity = (
		selectedNodes: string[],
		organizationId: string,
		pushFormik: <X = any>(obj: X) => void,
	) => {
		const org = getSelectedEntityById(organizationId, selectedNodes);
		pushFormik({ id: org?.id, name: org?.name, level: org?.level });
		formik.setFieldTouched('organization', true);
		formik.setFieldValue('assignedUsers', []);
		formik.setFieldValue('assignedRoles', []);
	};

	const handleChangeTreeView = (
		event: ChangeEvent<HTMLInputElement>,
		selectedNodes: string[] = [],
		pushFormik: <X = any>(obj: X) => void,
	) => {
		const { id: organizationId } = event.target;
		if (!selectedTreeValues?.length) {
			formik.setValues({
				...formik.values,
				assignedUsers: [],
				approver: null,
				visibleToUsers: [],
			});
			addEntity(selectedNodes, organizationId, pushFormik);
		} else if (selectedTreeValues?.length < selectedNodes.length) {
			const idsToAdd = xor(selectedNodes, selectedTreeValues);
			idsToAdd.forEach((id) => {
				addEntity(selectedNodes, id, pushFormik);
			});
		} else if (!selectedNodes?.length) {
			formik.setValues({
				...formik.values,
				organization: [],
				assignedUsers: [],
				assignedRoles: [],
			});
		} else {
			const idsToDelete = xor(selectedNodes, selectedTreeValues);
			const newOrganizationRoles = filter(
				formik.values.organization,
				(organization: OrganizationType) => {
					return !idsToDelete.includes(organization.id);
				},
			);

			formik.setValues({
				...formik.values,
				organization: newOrganizationRoles,
				assignedUsers: [],
				assignedRoles: [],
			});
		}

		setExpandedTreeNodes([...expandedTreeNodes, organizationId]);
		setSelectedTreeValues && setSelectedTreeValues([...selectedNodes]);
	};

	const getSelectedEntityById = (id: string, selectedNodes?: string[]) => {
		const filteredOrganization = filter(organizationsOptions, (obj: OrganizationType) => {
			return selectedNodes?.includes(obj.id);
		}) as OrganizationType[];

		return filteredOrganization.find((organization) => {
			return id === organization.id;
		});
	};

	const handleResetTree = () => {
		formik.setValues({
			...formik.values,
			organization: [],
			assignedUsers: [],
			assignedRoles: [],
		});
		setSelectedTreeValues && setSelectedTreeValues([]);
	};

	const removeSelectedTreeValue = (
		organizationId: string,
		removeInFormik: <X = any>(index: number) => X | undefined,
	) => {
		const index = selectedTreeValues.indexOf(organizationId);
		const filteredTreeValues = [...selectedTreeValues];
		filteredTreeValues.splice(index, 1);

		setSelectedTreeValues && setSelectedTreeValues([...filteredTreeValues]);
		removeInFormik(index);
	};

	const handleAddLinkedTask = () => {
		formik.setFieldValue('linkedTasks', [...(formik.values.linkedTasks || []), null]);
	};

	const handleChangeLinkedTask = (
		{ target: { value } }: { target: { value: TaskType } },
		index: number,
	) => {
		const linkedTasks = formik.values.linkedTasks || [];
		linkedTasks?.splice(index, 1, value);
		formik.setFieldValue('linkedTasks', [...linkedTasks]);
	};

	const handleDeleteLinkedTask = (index: number) => {
		const linkedTasks = formik.values.linkedTasks || [];
		linkedTasks?.splice(index, 1);
		formik.setFieldValue('linkedTasks', [...linkedTasks]);
	};

	const filterLinkedTaskOptions = (linkedTasksOptions: TaskType[]) => {
		const linkedTasks = formik.values.linkedTasks || [];
		const newOptions = linkedTasksOptions.filter(
			(linkedTask: TaskType) =>
				!find(linkedTasks, (selectedLinkedTask) => {
					return selectedLinkedTask?.id === linkedTask.id;
				}) && linkedTask.id !== task?.id,
		);
		return newOptions;
	};

	return (
		<>
			<Modal
				open={open}
				title={'Manage Task'}
				actionBtnTitle={isEmpty(task) ? 'Save Task' : 'Update Task'}
				handleClose={handleCloseModal}
				actionHandler={formik.handleSubmit}
				disabledBtn={isSubmitButtonDisabled(formik.touched, formik.errors)}
				loading={loading && !loadingLinkedTaskOptions}
			>
				<Grid container spacing={3}>
					<Grid item xs={12}>
						<TextField
							required
							id="name"
							name="name"
							label="Task Name"
							placeholder="Task Name"
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.name}
							error={formik.touched.name && Boolean(formik.errors.name)}
							helperText={formik.touched.name && formik.errors.name}
						/>
					</Grid>

					{isEmpty(task) && (
						<>
							<Grid
								item
								xs={
									formik.values.taskType
										? formik.values.taskType == 'general'
											? 12
											: 6
										: 12
								}
							>
								<Select
									required
									id="taskType"
									name="taskType"
									label="Task Type"
									placeholder="Select Task Type"
									value={formik.values.taskType}
									options={TASK_TYPE_OPTIONS}
									onChange={(e) => {
										formik.handleChange(e);
										formik.setFieldValue('survey', null);
									}}
									onBlur={formik.handleBlur}
									error={formik.touched.taskType && Boolean(formik.errors.taskType)}
									helperText={formik.touched.taskType && formik.errors.taskType}
								/>
							</Grid>
							{formik.values.taskType &&
								(formik.values.taskType === 'survey' ||
									formik.values.taskType === 'data') && (
									<Grid item xs={isEmpty(task) ? 6 : 12}>
										<Autocomplete
											required
											id={'survey'}
											name={'survey'}
											showTooltip
											label={`${formik.values.taskType} Type`}
											value={formik.values.survey}
											placeholder={`Select ${formik.values.taskType} Type`}
											options={
												formik.values.taskType === 'survey'
													? surveysData?.surveyTypeSurveys
													: surveysData?.dataTypeSurveys
											}
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											error={formik.touched.survey && Boolean(formik.errors.survey)}
											helperText={formik.touched.survey && formik.errors.survey}
										/>
									</Grid>
								)}
						</>
					)}
					{formik.values.taskType && formik.values.taskType === 'deliverable' && (
						<Grid item xs={isEmpty(task) ? 6 : 12}>
							<Select
								required
								id="deliverableCategory"
								name="deliverableCategory"
								label="Deliverable Category"
								placeholder="Select Deliverable Category"
								value={formik.values.deliverableCategory}
								options={DELIVERABLE_TASK_CATEGORIES}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								error={
									formik.touched.deliverableCategory &&
									Boolean(formik.errors.deliverableCategory)
								}
								helperText={
									formik.touched.deliverableCategory && formik.errors.deliverableCategory
								}
							/>
						</Grid>
					)}

					<Grid item xs={12}>
						<Select
							required
							id="priority"
							name="priority"
							label="Task Priority"
							placeholder="Select Priority"
							value={formik.values.priority}
							options={TASK_PRIORITY_OPTIONS}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							error={formik.touched.priority && Boolean(formik.errors.priority)}
							helperText={formik.touched.priority && formik.errors.priority}
						/>
					</Grid>
					<Grid item container wrap="nowrap" spacing={3}>
						<Grid item xs={12} md={6}>
							<TextField
								required
								id="startDate"
								name="startDate"
								type="date"
								label="Start Date"
								placeholder="Start Date"
								value={formik.values.startDate}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								error={formik.touched.startDate && Boolean(formik.errors.startDate)}
								helperText={formik.touched.startDate && formik.errors.startDate}
							/>
						</Grid>
						<Grid item xs={12} md={6}>
							<TextField
								required
								id="dueDate"
								name="dueDate"
								type="date"
								label="Due Date"
								placeholder="Due Date"
								value={formik.values.dueDate}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								error={formik.touched.dueDate && Boolean(formik.errors.dueDate)}
								helperText={formik.touched.dueDate && formik.errors.dueDate}
							/>
						</Grid>
					</Grid>
					{formik.values.taskType === 'data' || formik.values.taskType === 'survey' ? (
						<Grid item container gap={2}>
							<Grid item xs={12}>
								<Typography color="text.primary" fontSize="18px" lineHeight="21px">
									Period
								</Typography>
							</Grid>
							<Grid item xs={12}>
								<Grid container wrap="nowrap" spacing={3}>
									<Grid item xs={12} md={4}>
										<TextField
											required
											type="number"
											id="year"
											name="year"
											label="Select Year"
											placeholder="Select Year"
											onChange={formik.handleChange}
											value={formik.values.year}
											onBlur={formik.handleBlur}
											error={formik.touched.year && Boolean(formik.errors.year)}
											helperText={formik.touched.year && formik.errors.year}
										/>
									</Grid>
									<Grid item xs={12} md={4}>
										<Select
											required
											id="timePeriod"
											name="timePeriod"
											label="Cadence"
											placeholder="Select Cadence"
											value={formik.values.timePeriod}
											options={TIME_PERIOD_OPTIONS}
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											error={
												formik.touched.timePeriod && Boolean(formik.errors.timePeriod)
											}
											helperText={formik.touched.timePeriod && formik.errors.timePeriod}
										/>
									</Grid>
									<Grid item xs={12} md={4}>
										<Select
											required
											disabled={formik.values.timePeriod === ''}
											id="correspondingNumber"
											name="correspondingNumber"
											label="Time Period"
											placeholder="Select Time Period"
											value={
												formik.values.timePeriod === ''
													? ''
													: formik.values.correspondingNumber
											}
											options={
												formik.values.timePeriod === 'quarterly'
													? QUARTER_OPTIONS
													: formik.values.timePeriod === 'monthly'
													  ? MONTH_OPTIONS
													  : YEAR_OPTIONS
											}
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											error={
												formik.touched.correspondingNumber &&
												Boolean(formik.errors.correspondingNumber)
											}
											helperText={
												formik.touched.correspondingNumber &&
												formik.errors.correspondingNumber
											}
										/>
									</Grid>
								</Grid>
							</Grid>
						</Grid>
					) : null}
					{isEmpty(task) && (
						<Grid item xs={12} mb={8}>
							<Editor
								label="Summary"
								propagation={true}
								placeholder="Your Summary"
								value={formik.values.summary}
								onChange={(value?: string) => {
									formik.setFieldValue('summary', value);
								}}
								customStyles={styles.editorStyle}
							/>
						</Grid>
					)}

					<Grid item xs={12}>
						<Select
							required
							id="phase"
							name="phase"
							label="Phase"
							placeholder="Select Phase"
							options={phasesOptions}
							optionKey="name"
							value={formik.values.phase}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							error={formik.touched.phase && Boolean(formik.errors.phase)}
							helperText={formik.touched.phase && formik.errors.phase}
						/>
					</Grid>
					{!isEmpty(currentTask) ? (
						<Grid item xs={12}>
							<Autocomplete
								required
								id="organization"
								name="organization"
								label="Entity"
								placeholder="Search & Select Entity"
								options={organizationsOptions}
								groupByLevel={true}
								loading={loadingOrganizations}
								value={formik.values.organization}
								onInputChange={handleSearchOrganizations}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								error={formik.touched.organization && Boolean(formik.errors.organization)}
								helperText={
									formik.touched.organization &&
									formik.errors.organization &&
									'Entity is Required'
								}
							/>
						</Grid>
					) : (
						<FormikProvider value={formik}>
							<FieldArray
								validateOnChange={true}
								name="organization"
								render={({ push, remove }) => {
									return (
										<Grid item xs={12}>
											<TreeView
												selectBox={true}
												width={552}
												searchField={true}
												chip={'organization'}
												open={isTreeViewOpen}
												handleReset={handleResetTree}
												data={organizationsTreeOptions!}
												handleChange={(
													event: ChangeEvent<HTMLInputElement>,
													_chip: string,
													selectedNodes?: string[],
												) => handleChangeTreeView(event, selectedNodes, push)}
												anchorEl={treeViewAnchorEl}
												loading={loadingOrganizations}
												handleClose={handleCloseTreeView}
												anchorOrigin={{
													vertical: 'top',
													horizontal: 'center',
												}}
												transformOrigin={{
													vertical: 'bottom',
													horizontal: 'center',
												}}
												selectedNodes={selectedTreeValues}
												placeholderText="Search & Select Account"
												options={organizationsOptions}
												removeSelectedTreeValue={(orgId: string) =>
													removeSelectedTreeValue(orgId, remove)
												}
												errorText={
													(formik.touched.organization &&
														formik.errors.organization &&
														'Entity is Required') ||
													''
												}
												tooltipText="A separate task will be created for each entity"
												inputLabel="Entities"
												required
												handleClickTreeView={handleClickTreeView}
											/>
										</Grid>
									);
								}}
							/>
						</FormikProvider>
					)}
					{!isEmpty(task) && task.status !== 'done' && (
						<Grid item xs={12}>
							<Select
								required
								id="workflowStatus"
								name="workflowStatus"
								label="Workflow"
								placeholder="Search & Select workflow"
								options={
									formik.values.taskType === 'deliverable'
										? DELIVERABLE_TASK_WORKFLOW_OPTIONS
										: formik.values.taskType === 'general'
										  ? GENERAL_TASK_WORKFLOW_OPTIONS
										  : SURVEY_DATA_WORKFLOW_OPTIONS
								}
								value={formik.values.workflowStatus}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								error={
									formik.touched.workflowStatus && Boolean(formik.errors.workflowStatus)
								}
								helperText={formik.touched.workflowStatus && formik.errors.workflowStatus}
							/>
						</Grid>
					)}

					<Grid item xs={12}>
						<Autocomplete
							id="assignedUsers"
							name="assignedUsers"
							label="Assigned Users"
							multiple
							placeholder="Add Users"
							optionKey="userName"
							loading={loadingUsers}
							value={formik.values.assignedUsers}
							options={usersOptions}
							onInputChange={handleSearchUsers}
							onChange={formik.handleChange}
							onClose={handleSearchUsers}
						/>
					</Grid>
					<Grid item xs={12}>
						<Autocomplete
							id="approver"
							name="approver"
							label="Assigned Approver"
							placeholder="Select User"
							optionKey="userName"
							loading={loadingUsers}
							value={formik.values.approver}
							options={usersOptions}
							onInputChange={handleSearchUsers}
							onChange={formik.handleChange}
							onClose={handleSearchUsers}
						/>
					</Grid>
					<Grid item xs={12}>
						<Autocomplete
							id="visibleToUsers"
							name="visibleToUsers"
							label="Visible to Users"
							placeholder="Add Users"
							multiple
							optionKey="userName"
							loading={loadingUsers}
							value={formik.values.visibleToUsers}
							options={usersOptions.filter((user) => !user.isSuperAdmin)}
							onInputChange={handleSearchUsers}
							onChange={formik.handleChange}
							onClose={handleSearchUsers}
						/>
					</Grid>
					<Grid item xs={12}>
						<Autocomplete
							id="visibleToRoles"
							name="visibleToRoles"
							label="Visible to Roles"
							placeholder="Add User Role"
							multiple
							loading={loadingRoles}
							value={formik.values.visibleToRoles}
							options={userRolesOptions}
							onInputChange={handleSearchRoles}
							onChange={formik.handleChange}
						/>
					</Grid>
					{isEmpty(currentTask) && (
						<Grid item xs={12}>
							<Autocomplete
								multiple
								id="assignedRoles"
								label="Assigned Roles"
								name="assignedRoles"
								placeholder="Search and Select Roles"
								tooltipText="This will be used to determine which users will be assigned to each task created"
								loading={loadingLinkedTaskOptions}
								options={assignedRolesOptions}
								value={formik.values.assignedRoles}
								onChange={formik.handleChange}
							/>
						</Grid>
					)}
					{/*TODO: De prioritize */}
					{/* <Grid item xs={12}>
						<TextField
							id="notes"
							name="notes"
							label="Notes"
							placeholder="Enter Notes"
							multiline
							rows={5}
							value={formik.values.notes}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
						/>
					</Grid>
					<Grid item xs={12}>
						{!selectFile ? (
							<Grid container py={5} sx={styles.container} onClick={handleClick}>
								<Grid item>
									{!selectFile ? (
										<input type="file" ref={inputRef} style={{ display: 'none' }} onChange={handleFileUpload} />
									) : null}
								</Grid>
								<Grid item mb={1.5}>
									<Image src={FileUpload} alt="Upload" />
								</Grid>
								<Grid item>
									<Grid container gap={1}>
										<Typography color="primary.dark" fontSize="14px" lineHeight="21px">
											Click to upload file
										</Typography>
										<Typography color="#5493A2" fontSize="14px" lineHeight="21px">
											or drag and drop
										</Typography>
									</Grid>
								</Grid>
								<Grid item>
									<Typography pt="4px" color="#5493A2" fontSize="10px" lineHeight="12px">
										Maximum file size 100mb
									</Typography>
								</Grid>
							</Grid>
						) : (
							<Box sx={styles.uploadContainer}>
								<Grid container sx={styles.uploadFileContainer}>
									<Grid item>
										<Grid container gap="4px" direction="column">
											<Typography fontSize="16px" color="#0D1D24">
												Files
											</Typography>
											<Typography color="text.primary" fontSize="13px">
												Select files or drag-and-drop to upload
											</Typography>
										</Grid>
									</Grid>
									<Grid item>
										<Button text={'Upload'} variant="outlined" customStyles={styles.uploadButton} onClick={() => {}} />
									</Grid>
								</Grid>
								{data &&
									data.map(() => (
										<>
											<Grid container sx={styles.filesContainer}>
												<Grid item>
													<Grid container gap={2} alignItems="center">
														<Typography fontSize="18px" fontWeight={400} lineHeight="22px" color="error.main">
															document.doc
														</Typography>
														<Chip label="Validated" customStyle={styles.chip} />
													</Grid>
												</Grid>
												<Grid item>
													<Grid container gap={2} alignItems="center">
														<Image src={AddIcon} alt="add" width={18} height={18} />
														<Image src={DeleteIcon} alt="delete" width={24} height={24} />
														<ChevronRightIcon
															sx={{ color: (theme: Theme) => theme.borderColor.button, fontSize: '21px' }}
														/>
													</Grid>
												</Grid>
											</Grid>
										</>
									))}
							</Box>
						)}
					</Grid> */}
					<Grid item xs={12}>
						<Grid container direction="column" spacing={2}>
							<Grid item>
								<Typography
									color="text.primary"
									fontWeight={400}
									fontSize="18px"
									lineHeight="21px"
								>
									Linked Tasks
								</Typography>
							</Grid>

							{!!formik.values.linkedTasks?.length && (
								<>
									{formik.values.linkedTasks.map((linkedTask, index) => (
										<Grid item key={index}>
											<Grid container spacing={2} alignItems="center">
												<Grid item flexGrow={1}>
													<Autocomplete
														id="linkedTasks"
														label=""
														name="linkedTasks"
														optionKey="customTaskName"
														placeholder="Search and Select Task"
														loading={loadingLinkedTaskOptions}
														options={filterLinkedTaskOptions(
															formatLinkedTasksOptions(linkedTasksOptions),
														)}
														value={linkedTask}
														onInputChange={handleSearchTasks}
														onChange={(event) => handleChangeLinkedTask(event, index)}
													/>
												</Grid>
												<Grid item>
													<IconButton onClick={() => handleDeleteLinkedTask(index)}>
														<Image src={DeleteIcon} alt="delete" />
													</IconButton>
												</Grid>
											</Grid>
										</Grid>
									))}
									<Grid item xs={12}>
										<Divider
											sx={{
												borderColor: (theme: Theme) => theme.borderColor.searchField,
											}}
										/>
									</Grid>
								</>
							)}

							<Grid item>
								<Button
									text="Add Linked Task"
									variant="outlined"
									customStyles={styles.addLinkedTaskButton}
									onClick={handleAddLinkedTask}
								/>
							</Grid>
						</Grid>
					</Grid>
				</Grid>
			</Modal>
		</>
	);
};

export default ManageTaskModal;
