import dayjs from 'dayjs';
import { format, endOfMonth } from 'date-fns';
import {
	APP_ROUTES,
	CHIP_COLORS,
	DELIVERABLE_TASK_WORKFLOW_OPTIONS,
	GENERAL_TASK_WORKFLOW_OPTIONS,
	SURVEY_DATA_WORKFLOW_OPTIONS,
	USER_LEVELS,
} from './constants';
import {
	OrganizationType,
	PeriodType,
	SelectOptionsType,
	TaskType,
	TreeNode,
	UserOrganizationRole,
	UserType,
} from './types';
import COUNTRIES from '@/store/services/flatfile/countries';
import uploadFileToFilestack from '@/store/services/filestack.service';

// Shows the bytes in MB, KB or B
export const formatBytes = (bytes: string | number) => {
	const numericBytes = +bytes;
	if (numericBytes >= 1024 * 1024) {
		return `${(numericBytes / (1024 * 1024)).toFixed(2)} MB`;
	} else if (numericBytes >= 1024) {
		return `${(numericBytes / 1024).toFixed(2)} KB`;
	} else {
		return `${numericBytes} Bytes`;
	}
};

// Return formatted date e.g. 'Jan 1, 2021 | 12:00'
export const formatDate = (dateString?: string): string =>
	dayjs(dateString).format('MMM D, YYYY | HH:mm');

export const formatPeriod = (period: PeriodType) => {
	return period.timePeriod === 'annually'
		? `${period.year}`
		: `${period.year} ${capitalize(period.correspondingNumber)}`;
};

export const capitalize = (str: string) => {
	return str.charAt(0).toUpperCase() + str.slice(1);
};

export const downloadText = (str: string, mimeType: string, fileName: string) => {
	const file = new Blob([str], { type: mimeType });
	const element = document.createElement('a');
	element.href = URL.createObjectURL(file);
	element.download = fileName;
	document.body.appendChild(element);
	element.click();
	document.body.removeChild(element);
};

export const downloadFile = async (fileUrl: string, name: string) => {
	const image = await fetch(fileUrl);
	const imageBlog = await image.blob();
	const imageURL = URL.createObjectURL(imageBlog);
	const link = document.createElement('a');
	link.href = imageURL;
	link.download = name;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
};

export const uploadFile = async (
	file: File,
	uploadProgressCallback?: (progress: number) => void,
) => {
	let imgUrl = null;
	if (file) {
		await uploadFileToFilestack({
			file,
			onSuccess: (url: string) => {
				imgUrl = url;
			},
			onError: (error: Error) => {
				throw error;
			},
			progress: (progress: number) => {
				uploadProgressCallback && uploadProgressCallback(progress);
			},
			maxSize: 1024 * 1024 * 20, // 20mb
		});
	}
	return imgUrl;
};

// This function passes the component height to Filestack so
// it can return a lighter optimized version of the image
export const optimizeImg = (imageUrl: string, height: number) => {
	const filestackUrl = 'https://cdn.filestackcontent.com/';
	const isFilestackUrl = imageUrl.match(filestackUrl);
	if (isFilestackUrl) {
		const index = filestackUrl.length;
		// Add extra height to guarantee resolution quality
		const newHeight = height + 300;
		return `${imageUrl.substring(
			0,
			index,
		)}resize=height:${newHeight}/${imageUrl.substring(index)}`;
	} else {
		return imageUrl;
	}
};

export const optimizeProfileImg = (url: string) => {
	if (url) {
		return /^blob:/.test(url) ? url : optimizeImg(url, 150);
	}
	return url;
};

export const getFullUrl = (path: string) => {
	return typeof window !== 'undefined'
		? `${window.location.origin}${path.startsWith('/') ? path : `/${path}`}`
		: '';
};

export const getCountries = () => {
	return Object.keys(COUNTRIES)
		.sort((a, b) => COUNTRIES[a].localeCompare(COUNTRIES[b]))
		.map((c) => ({
			name: `${COUNTRIES[c]} - ${c}`,
			id: c,
		}));
};

export const isSubmitButtonDisabled = (
	touched: Record<string, unknown>,
	errors: Record<string, unknown>,
) => {
	return Object.keys(touched).some((key: string) => errors[key]);
};

export const snakeCaseToLabel = (value: string): string => value.replace(/_/g, ' ');

export const getChipColor = (text: string): string => CHIP_COLORS[text] || '#69A6B4';

export const idsToString = (options: SelectOptionsType[]) =>
	options
		?.map((option) => option.id)
		.join(',')
		.toString();

export const getPathVisibility = (path: string) =>
	APP_ROUTES.find((route) => route.path === path)!.visibleTo;

export const getWorkflow = (workflowId: string, taskType: string) => {
	if (taskType === 'deliverable') {
		return DELIVERABLE_TASK_WORKFLOW_OPTIONS.find(
			(workflow) => workflow.id === workflowId,
		);
	} else if (taskType === 'general') {
		return GENERAL_TASK_WORKFLOW_OPTIONS.find((workflow) => workflow.id === workflowId);
	} else {
		return SURVEY_DATA_WORKFLOW_OPTIONS.find((workflow) => workflow.id === workflowId);
	}
};

export const getPeriodDateRange = (
	period: PeriodType,
): { startDate: string; endDate: string } => {
	const { year, timePeriod, correspondingNumber } = period;
	let startDate = '';
	let endDate = '';

	switch (timePeriod) {
		case 'annually':
			startDate = `${year}-01-01`;
			endDate = `${year}-12-31`;
			break;

		case 'quarterly':
			const quarterStartDates: { [key: string]: string } = {
				q1: `${year}-01-01`,
				q2: `${year}-04-01`,
				q3: `${year}-07-01`,
				q4: `${year}-10-01`,
			};
			const quarterEndDates: { [key: string]: string } = {
				q1: `${year}-03-31`,
				q2: `${year}-06-30`,
				q3: `${year}-09-30`,
				q4: `${year}-12-31`,
			};

			startDate = quarterStartDates[correspondingNumber];
			endDate = quarterEndDates[correspondingNumber];
			break;

		case 'monthly':
			const monthStart = new Date(correspondingNumber + ' 1, ' + year);
			const monthEnd = endOfMonth(monthStart);
			startDate = format(monthStart, 'yyyy-MM-dd');
			endDate = format(monthEnd, 'yyyy-MM-dd');
			break;

		default:
			break;
	}

	return { startDate, endDate };
};

// BFS algorithm to find node by its ID
export const bfsSearch = (graph: TreeNode[], targetId: string) => {
	const queue = [...graph];

	while (queue.length > 0) {
		const currNode = queue.shift();
		if (currNode!.id === targetId) {
			return currNode!;
		}
		if (currNode!.children) {
			queue.push(...currNode!.children);
		}
	}
	return null; // Target node not found
};

export const getDefaultOrganization = (user: Record<string, any>) => {
	return user.userOrganizationRoles?.find(
		(userOrgRole: any) => userOrgRole.isDefaultAccount,
	)?.organization;
};

/* Sort organizations by hierarchy (LP/GP/Portco), and alphabetically inside each of them
LP A
GP A
GP B
Portco A
Portco B
*/
export const sortOrganizations = (userOrganizationRoles: UserOrganizationRole[]) => {
	const sortedAccounts = [...userOrganizationRoles].sort((a, b) => {
		const level =
			USER_LEVELS.map((l) => l.id).indexOf(a.organization.level) -
			USER_LEVELS.map((l) => l.id).indexOf(b.organization.level);
		if (level !== 0) {
			return level; // Sort by hierarchy level (LP > GP > Portco)
		}
		return a.organization.name.localeCompare(b.organization.name); // Sort alphabetically within each hierarchy level
	});

	return sortedAccounts;
};

export const getSelectedEntityName = (
	organizationsOptions: OrganizationType[],
	entityId: string,
) => {
	return organizationsOptions.find((org) => org.id === entityId)?.name;
};

export const formatLinkedTasksOptions = (linkedTasks: TaskType[]) => {
	return linkedTasks.map((linkedTask) => ({
		...linkedTask,
		customTaskName: `${linkedTask.name} (TC-${linkedTask.friendlyId})`,
	}));
};

export const getDefaultAccount = (user: UserType) => {
	return user?.userOrganizationRoles?.find(
		(userOrganizationRole) => userOrganizationRole.isDefaultAccount,
	);
};

export const getRandomInt = (minimum = 1, maximum = 80) => {
	return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
};

export const getRootUrl = (url = '', subdomain = false) => {
	// Remove the protocol part (http:// or https://)
	url = url.replace(/(https?:\/\/)?/i, '');

	// Split the URL by '/'
	const parts = url.split('/');

	// Get the first part which should contain the domain
	const domainPart = parts[0];

	// Split the domain by '.' to extract the subdomain and domain
	const domainParts = domainPart.split('.');

	// Check if the subdomain should be included
	if (!subdomain && domainParts.length > 2) {
		// Exclude the subdomain and convert the domain to lowercase
		return domainParts.slice(1).join('.').toLowerCase();
	}

	// Include the subdomain and convert the whole domain to lowercase
	return domainPart.toLowerCase();
};

export const excludeFundsFromChips = (chips: { [key: string]: string[] }) => {
	return {
		...chips,
		organization: chips.organization?.filter((org) => !chips.fund?.includes(org)),
	};
};
