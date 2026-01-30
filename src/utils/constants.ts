import { v4 as uuidv4 } from 'uuid';
import { ApplicationRouteType, ChipColorsType } from './types';

export const labelToObj = (name: string): { id: string; name: string } => ({
	id: name.toLowerCase().replace(/[\s]+/g, '_'),
	name,
});

const mapWorkflowOptions = (options: string[]) => {
	return WORKFLOW_OPTIONS.filter((workflow) => options.includes(workflow.id));
};

export const SWIMLANES = {
	[uuidv4()]: {
		id: 'to_do',
		title: 'To Do',
	},
	[uuidv4()]: {
		id: 'in_progress',
		title: 'In Progress',
	},
	[uuidv4()]: {
		id: 'done',
		title: 'Done',
	},
};

export const TASK_TABS_LABELS = ['Current', 'Complete', 'Upcoming', 'Archived'];

export const API_URL = process.env.NEXT_PUBLIC_API_URL;
export const AUTH0_AUDIENCE = process.env.NEXT_PUBLIC_AUTH0_AUDIENCE || '';
export const AUTH0_DOMAIN = process.env.NEXT_PUBLIC_AUTH0_DOMAIN || '';
export const AUTH0_CLIENT_ID = process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID || '';
export const BUGSNAG_API_KEY = process.env.NEXT_PUBLIC_BUGSNAG_KEY || '';
export const GUIDES_FOLDER_ID = process.env.NEXT_PUBLIC_GUIDES_FOLDER_ID || '';
export const BUGSNAG_RELEASE_STAGE = process.env.NODE_ENV || 'development';
//TODO: Need to hide this key in the CPv2-web server using a proxy.
export const FLATFILE_KEY = process.env.NEXT_PUBLIC_FLATFILE_KEY || '';
export const HUBSPOT_PORTAL_ID = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID || '';
export const SURVEYJS_LICENSE_KEY = process.env.NEXT_PUBLIC_SURVEY_JS_LICENSE || '';
export const NEXT_PUBLIC_PEXELS_KEY =
	process.env.NEXT_PUBLIC_PEXELS_KEY ||
	'YYDWbpzRO8EbRhM8crPhIM8k8niNdWnw5kY29XQ5XCW1vEHuSZMkOKOY';

export const SKIP_BIGQUERY = process.env.NEXT_PUBLIC_SKIP_BIGQUERY === 'true';
export const PUSHER_KEY = process.env.NEXT_PUBLIC_PUSHER_KEY || '';
export const PUSHER_CLUSTER = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || '';
export const ALGOLIA_APP_ID = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || '';
export const ALGOLIA_API_KEY = process.env.NEXT_PUBLIC_ALGOLIA_API_KEY || '';
export const ALGOLIA_ARTICLE_INDEX = process.env.NEXT_PUBLIC_ALGOLIA_ARTICLE_INDEX || '';

export const STATUSES = { accepted: 'accepted', invited: 'invited' };

export const CPV1_API_URL = '/api/cpv1';

export const CPV1_DEV_API_URL = '/api/cpv1-dev';

export const CPV2_API_URL = '/api/cpv2';

export const APP_ROUTES: ApplicationRouteType[] = [
	{
		path: '/',
		visibleTo: ['lp', 'gp', 'portco'],
	},
	{
		path: '/dashboards',
		visibleTo: ['lp', 'gp', 'portco'],
	},
	{
		path: '/library',
		visibleTo: ['lp', 'gp', 'portco'],
	},
	{
		path: '/library/details/[id]',
		visibleTo: ['lp', 'gp', 'portco'],
	},
	{
		path: '/dashboards/[id]',
		visibleTo: ['lp', 'gp', 'portco'],
	},
	{
		path: '/users',
		visibleTo: ['lp', 'gp', 'portco'],
	},
	{
		path: '/tasks/[phase]',
		visibleTo: ['lp', 'gp', 'portco'],
	},
	{
		path: '/tasks/details/[id]',
		visibleTo: ['lp', 'gp', 'portco'],
	},
	{
		path: '/files',
		visibleTo: ['lp', 'gp', 'portco'],
	},
	{
		path: '/limited-partners',
		visibleTo: [],
	},
	{
		path: '/general-partners',
		visibleTo: ['lp'],
	},
	{
		path: '/portfolio-companies',
		visibleTo: ['lp', 'gp'],
	},
	{
		path: '/profile',
		visibleTo: ['lp', 'gp', 'portco'],
	},
];

export const ORGANIZATION_STATUS = ['Active', 'Inactive'].map(labelToObj);

export const COMPANY_STATUS = ['Active', 'Inactive', 'Exited', 'Due Diligence'].map(
	labelToObj,
);

export const PHONE_NUMBER_REGEX = /^\(?([0-9]{3})\)?[-.●]?([0-9]{3})[-.●]?([0-9]{4})$/;

export const US_PHONE_MASK = [
	'(',
	/[1-9]/,
	/\d/,
	/\d/,
	')',
	/\d/,
	/\d/,
	/\d/,
	'-',
	/\d/,
	/\d/,
	/\d/,
	/\d/,
];

export const URL_REGEX = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/;

//TODO: use labelToObj helper function to create options once set from components
export const USER_LEVELS = [
	{ label: 'Limited Partner', value: 'lp', id: 'lp', name: 'Limited Partner' },
	{ label: 'General Partner', value: 'gp', id: 'gp', name: 'General Partner' },
	{
		label: 'Portfolio Company',
		value: 'portco',
		id: 'portco',
		name: 'Portfolio Company',
	},
];

export const FILE_MAX_SIZE = 1024 * 1024 * 10; // 10 MB

export const PAGINATION_INITIAL_STATE = {
	page: 1,
};

export const TASK_TYPE_OPTIONS = ['Survey', 'Data', 'Deliverable', 'General'].map(
	labelToObj,
);

export const TASK_PRIORITY_OPTIONS = ['High', 'Medium', 'Low'].map(labelToObj);

export const TIME_PERIOD_OPTIONS = ['Annually', 'Quarterly', 'Monthly'].map(labelToObj);

export const YEAR_OPTIONS = ['Year'].map(labelToObj);

export const QUARTER_OPTIONS = ['Q1', 'Q2', 'Q3', 'Q4'].map(labelToObj);

export const MONTH_OPTIONS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
].map(labelToObj);

export const DATA_TYPE_SURVEYS = [
	'Employee Data',
	'Location Data',
	'Opportunities Data',
	'Ethics and Compliance Data',
	'Safety Data',
	'Utilities and Resources Data',
	'Business Travel Data',
	'Cybersecurity Data',
	'Fleet Miles Data',
	'Fleet Fuel Data',
	'Fugitive Emissions Data',
	'Process Emissions Data',
	'Housing Data',
];

export const TASK_FILTER_CHIPS = [
	{ id: 'organization', name: 'Entities', isSearch: true, isTreeView: true },
	{ id: 'assignedUsers', name: 'Assigned Users', isSearch: true },
	{ id: 'taskType', name: 'Task Type', isSearch: false },
	{ id: 'workflowStatus', name: 'Workflow', isSearch: false },
	{ id: 'priority', name: 'Priority', isSearch: false },
];

export const PREVENT_ENTER_BUTTON_INPUTS = ['summary'];

export const CHIP_COLORS: ChipColorsType = {
	submission_pending: '#425057',
	needs_attention: '#D98D46',
	requires_resubmission: '#D98D46',
	working: '#425057',
	in_review: '#5BB9DD',
	awaiting_feedback: '#69A6B4',
	waiting_on: '#A94943',
	high: '#A94943',
	medium: '#D98D46',
	low: '#95A68B',
	to_do: '#A94943',
	in_progress: '#D98D46',
	done: '#95A68B',
};

export const INFINITE_SCROLL_TAKE = 30;

export const DELIVERABLE_TASK_CATEGORIES = [
	'Spreadsheet',
	'Dashboard',
	'Slide Deck',
	'Companion Piece',
	'Other',
].map(labelToObj);

const WORKFLOW_OPTIONS = [
	{ id: 'submission_pending', name: 'Submission Pending', width: '123px' },
	{ id: 'in_review', name: 'In Review', width: '70px' },
	{ id: 'needs_attention', name: 'Needs Attention', width: '103px' },
	{ id: 'requires_resubmission', name: 'Requires Resubmission', width: '92px' },
	{ id: 'working', name: 'Working', width: '63px' },
	{ id: 'awaiting_feedback', name: 'Awaiting Feedback', width: '70px' },
	{ id: 'waiting_on', name: 'Waiting on', width: '75px' },
	{ id: 'done', name: 'Done', width: '63px' },
];

export const GENERAL_TASK_WORKFLOW_OPTIONS = mapWorkflowOptions([
	'working',
	'in_review',
	'waiting_on',
	'done',
]);

export const DELIVERABLE_TASK_WORKFLOW_OPTIONS = mapWorkflowOptions([
	'working',
	'in_review',
	'awaiting_feedback',
	'waiting_on',
	'done',
]);

export const SURVEY_DATA_WORKFLOW_OPTIONS = mapWorkflowOptions([
	'submission_pending',
	'in_review',
	'needs_attention',
	'requires_resubmission',
	'done',
]);

export const DEFAULT_FORMAT_OPTIONS_WITH_MENTION = [
	'header',
	'font',
	'size',
	'bold',
	'italic',
	'underline',
	'strike',
	'blockquote',
	'list',
	'bullet',
	'indent',
	'link',
	'image',
	'code-block',
	'color',
	'background',
	'mention',
];
