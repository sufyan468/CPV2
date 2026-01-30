import React from 'react';
import { NOTIFICATION_TYPE, TASK_STATUS } from './enums';

export type MenuItemType = {
	component?: () => React.ReactElement;
	icon?: any;
	name: string;
	fund?: string;
	onClick?: () => void;
};

export type HeaderCell = {
	id: string;
	maxWidth?: string;
	width?: string;
	sort?: boolean;
	label?: string;
	paddingVariant?: 'none' | 'checkbox' | 'normal';
};

export type Row = {
	id: string;
};

export type FileRow = {
	id: string;
	url: string;
	fileName: string;
};

export type PayloadType = {
	payload: Record<string, any>;
};

export type UserOrganizationRole = {
	id: string;
	isDefaultAccount: boolean;
	role: RoleType;
	organization: OrganizationType;
};

export type UserType = {
	authProvider: string;
	email: string;
	auth0UserId: string;
	userName: string;
	title: string;
	phoneNumber: string;
	id: string;
	isActive: boolean;
	pictureUrl: string;
	linkedInUrl: string;
	invitationStatus: string;
	lastLogin: string;
	isSuperAdmin: boolean;
	userOrganizationRoles: UserOrganizationRole[];
};

export type RoleType = {
	id: string;
	name: string;
	viewDashboard: boolean;
	viewTask: boolean;
	editTask: boolean;
	deleteTask: boolean;
	createTask: boolean;
	manageUser: boolean;
	assignBillingContact: boolean;
	levels: string[];
	[key: string]: unknown;
	createdAt: string;
};

export type PhaseType = {
	id: string;
	name: string;
};

type ColorSetting = {};
export type LevelType = 'lp' | 'gp' | 'portco';

export type OrganizationType = {
	id: string;
	aum: number;
	name: string;
	gpName: string;
	imgUrl: string;
	status: string;
	address: string;
	countries: string[];
	portco?: {
		id?: string;
		status?: string;
		homeOfficeAddress?: string;
		isHomeOfficeAddressSelected?: boolean;
		fund: FundType | null;
		phase?: PhaseType | string;
		industry?: IndustryType | string;
		investmentAmount?: string;
		investmentDate?: string;
		investmentType?: InvestmentType | string;
	};
	colorSetting: ColorSetting;
	level: LevelType;
	parentOrganization?: LimitedPartnerType | null;
};

export type ResponseGeneratorType = {
	config?: Record<string, any>;
	data?: Record<string, any>;
	headers?: Record<string, any>;
	request?: Record<string, any>;
	status?: number;
	statusText?: string;
	message?: string;
};

export type LimitedPartnerModal = {
	id?: string;
	name: string;
	address: string;
	file: File | string;
	countries: SelectOptionsType[] | undefined;
	status: string;
};

export type CreateOrganization = {
	id?: string;
	name: string;
	imgUrl?: string;
	level?: 'ocio' | 'lp' | 'gp' | 'portco';
	address?: string;
	isAddressSelected?: boolean;
	status?: string;
	parentOrganization?: LimitedPartnerType | GeneralPartnerType | null;
	countries?: string;
};

export type FundType = {
	id?: string;
	name: string;
	file?: File | string;
	imgUrl?: string;
	investmentAmount: string;
	organization?: GeneralPartnerType;
	generalPartner: GeneralPartnerType | null;
	portfolioCount?: number;
	portcos?: Record<string, any>[];
};
export type IndustryType = {
	id: string;
	name: string;
};
export type InvestmentType = {
	id: string;
	name: string;
};

export type CreateLimitedPartner = {} & CreateOrganization;

export type CreateGeneralPartner = { aum: string } & CreateOrganization;

export type PortcoType = {
	id?: string;
	name: string;
	level?: 'portco';
	address?: string;
	generalPartner?: GeneralPartnerType | null;
	portco: {
		id?: string;
		status?: string;
		homeOfficeAddress?: string;
		isHomeOfficeAddressSelected?: boolean;
		fund: FundType | null;
		phase?: PhaseType | string;
		industry?: IndustryType | string;
		investmentAmount?: string;
		investmentDate?: string;
		investmentType?: InvestmentType | string;
	};
	countries?: SelectOptionsType[] | string;
	dashboardsCount?: number;
	tasksCount?: number;
};

export type LinkedTaskType = {
	id: string;
	sourceTask: TaskType;
	targetTask: TaskType;
};

export type InfoItemType = {
	value?: string | string[] | Record<string, any> | Record<string, any>[];
	label?: string;
	type?: string;
	direction?: string;
};

export type SelectOptionsType = {
	name?: string;
	id?: string;
};

export type FilterOptionsType = {
	id: string;
	name?: string;
	isSearch?: boolean;
	isTreeView?: boolean;
	userName?: string;
};

export type SwimlaneType = {
	id: string;
	title: string;
};

export type TaskType = {
	id: string;
	name: string;
	status?: string;
	taskType: string;
	survey?: string | null;
	priority: string;
	summary?: string;
	phase: PhaseType;
	workflowStatus: string;
	organization: OrganizationType | OrganizationType[];
	assignedUsers?: UserType[];
	approver?: UserType;
	visibleToUsers?: UserType[];
	visibleToRoles?: RoleType[];
	period?: PeriodType;
	startDate: string;
	dueDate: string;
	notes?: string;
	sortOrder: number;
	friendlyId: number;
	deliverableCategory?: string;
	linkedTasks: TaskType[];
	sourceTasks: LinkedTaskType[];
	targetTasks: LinkedTaskType[];
	folder: FolderType;
	isArchived?: boolean;
};

export type TaskFiltersType = {
	phase?: string;
	status?: TASK_STATUS[];
	pagination?: boolean;
	page?: number;
};

export type LimitedPartnerType = {
	address: string;
	colorSetting: Record<string, any>;
	id: string;
	imgUrl: string;
	level: 'lp';
	name: string;
	status: string;
	gpCount: number;
	portfolioCount: number;
	countries: string;
};

export type PaginationMetaType = {
	itemCount: number;
	page: number;
	take: number;
	pageCount: number;
	hasPreviousPage: boolean;
	hasNextPage: boolean;
};

export type GeneralPartnerModal = {
	id?: string;
	name: string;
	address: string;
	file: File | string;
	status: string;
	aum: string;
	limitedPartner: LimitedPartnerType | null;
	countries: SelectOptionsType[] | undefined;
};

export type GeneralPartnerType = {
	address: string;
	colorSetting: Record<string, any>;
	id: string;
	imgUrl: string;
	level: 'gp';
	name: string;
	status: string;
	portfolioCount?: number;
	funds?: Record<string, any>[];
	aum: string | number;
	parentOrganization?: LimitedPartnerType;
	countries: string;
};

export type PeriodType = {
	year: number;
	timePeriod: string;
	correspondingNumber: string;
};

export type CreateTaskType = {
	name: string;
	taskType: string;
	survey?: SurveyType | null;
	priority: string;
	summary?: string;
	phase: string;
	workflowStatus?: string;
	organization: OrganizationType | OrganizationType[];
	assignedUsers?: UserType[];
	approver?: UserType | null;
	visibleToUsers?: UserType[];
	visibleToRoles?: RoleType[];
	assignedRoles?: RoleType[];
	year?: string;
	timePeriod?: string;
	correspondingNumber?: string;
	startDate: string;
	dueDate: string;
	notes?: string;
	status?: string;
	deliverableCategory?: string;
	linkedTasks?: TaskType[];
};

export type SurveyType = {
	id: number;
	name: string;
	description: string | null;
	json: string;
};

export type SurveysInitialStateType = {
	surveyTypeSurveys: SurveyType[];
	dataTypeSurveys: SurveyType[];
};

export type FlatfileType = Array<
	Record<string, string> & {
		$custom?: Record<string, string> | undefined;
	}
>;

export type SurveyResultDataType = {
	PaidOrEarned?: string;
	Flatfile?: FlatfileType;
};

export type SurveyResultType = {
	id?: string;
	task?: { id: string };
	currentPageNo?: number;
	resultData?: SurveyResultDataType | JSON;
	isSubmitted?: boolean;
};

export type TaskMenuItemsType = {
	id: string;
	name: string;
	taskCount: number;
};

export type DeleteTaskType = {
	ids: string[];
};

export type MoveTaskType = {
	id: string;
	status: string;
	targetIndex: number;
};

export type UpdateTasksType = {
	ids: string[];
	isArchived: boolean;
};

export type ResponseErrorType = {
	error: {
		errorMessage: string;
	};
	status: number;
};

export type ErrorType = {
	errorMessage: string;
	statusCode: number;
};

export type ObjectType = { [key: string]: string };
export type ObjectArrayType = { [key: string]: string[] };
export type ArrayType = [string, string];

export type SearchPayloadType = {
	search?: string;
	level?: string;
	showFunds?: boolean;
};

export type TaskSearchPayloadType = {
	search?: string;
};

export type UserTaskType = {
	id: string;
	type: string;
	user: UserType;
};

export type RoleTaskPermissionsType = {
	id: string;
	type: string;
	edit: boolean;
	delete: boolean;
	view: boolean;
	role: RoleType;
};

export type SurveyResultCPV1PayloadType = {
	cpv2_survey_result_id: string;
	data: string;
	current_page_no: number | null;
	survey_id: string;
	company: string | null | undefined;
	fund: string | null | undefined;
	investor: string | null | undefined;
	lp: string | null | undefined;
	period: string;
	start_date: string;
	end_date: string;
};

export type CreateFolderType = {
	name: string;
	organizations?: string[];
};

export type FolderType = {
	id: string;
	name: string;
	organizations?: OrganizationType[];
	files?: FileType[];
};

export type CreateFilesType = {
	files: File[];
	pii: boolean;
	size: string;
	folder?: FolderType;
	task?: TaskType;
	organizations?: OrganizationType[];
};

export type UpdateFileType = {
	name: string;
	pii: boolean;
	folder: { id: string | null };
	organizations?: string[];
};

export type FileType = {
	id: string;
	pii: boolean;
	name: string;
	size: string;
	type: string;
	fileUrl: string;
	user: UserType;
	folder?: FolderType;
	createdAt: string;
	files?: FileType[];
	organizations?: OrganizationType[];
};

export type ChipColorsType = {
	[key: string]: string;
};

export type TreeNode = {
	id: string;
	name: string;
	expanded?: boolean;
	children?: TreeNode[];
	level?: string;
};

export type TreeNodeWithLevelType = {
	id?: string;
	level?: string;
};

export type ApplicationRouteType = {
	path: string;
	visibleTo: string[];
};

export type SidebarMenuType = {
	name: string;
	icon: string;
	path: string;
	isMulti?: boolean;
	subMenuItems?: string[];
};

// used as: { files: string[]; folders: string[] }
export type DeleteFilesAndFoldersType = { [key: string]: string[] };

export type CommentType = {
	id: string;
	text: string;
	createdAt?: string;
	user: UserType;
};

export type CommentsFilterType = {
	taskId?: string;
};

export type MentionItemType = {
	id: string;
	value: string;
};

export type DashboardFiltersType = {
	page?: number;
	organization?: string[];
	fund?: string[];
};

export type DashboardType = {
	id: string;
	friendlyId: number;
	name: string;
	lookerTemplateId: string;
	organization: OrganizationType | null;
	fund: FundType | null;
	period: PeriodType;
	createdAt: string;
	visibleToUsers?: UserType[];
	visibleToRoles?: RoleType[];
};

export type EntityType = {
	id: string;
	name: string;
	level: string;
};

export type CreateDashboardType = {
	name: string;
	lookerTemplate: LookerTemplateType | null;
	entity: EntityType | null;
	visibleToUsers?: UserType[];
	visibleToRoles?: RoleType[];
	year: string;
	timePeriod: string;
	correspondingNumber: string;
};

export type LookerTemplateType = {
	id: number;
	name: string;
};

export type LookerPayloadType = {
	looker_template_id: string;
	user_id: string;
	user_name: string;
	user_lp: string | null;
	user_investor: string | null;
	user_fund: string | null;
	user_investment: string | null;
	dashboard_lp: string | null;
	dashboard_investor: string | null;
	dashboard_fund: string | null;
	dashboard_investment: string | null;
	year: string | null;
	report_end_date: string;
};

export type OrganizationTreePayloadType = {
	showFunds?: boolean;
};

export type FormikUserOrganizationRoleType = {
	id: string;
	role: RoleType;
	isDefaultAccount: boolean;
	organization: OrganizationType;
};

export type AnchorOriginType = {
	vertical: 'top' | 'center' | 'bottom' | number;
	horizontal: 'left' | 'center' | 'right' | number;
};

export type TransformOriginType = {
	vertical: 'top' | 'center' | 'bottom' | number;
	horizontal: 'left' | 'center' | 'right' | number;
};

export type NotificationsFiltersType = {
	page?: number;
	isRead?: boolean;
};

export type ArticleType = {
	id: string;
	contentAuthor: string;
	contentAuthorUrl: string;
	contentHtml: string;
	contentResolvedPageUrl: string;
	contentSiteName: string;
	contentSlug: string;
	contentTitle: string;
	imgUrl: string;
	summaryBullets: string[];
	summaryHash: string;
	summaryKeywords: string[];
	summarySummary: string;
	summaryText: string;
	summaryThemes: string[];
	summaryUrl: string;
	isUserFavorite?: boolean;
	recommendedArticles?: ArticleType[];
};

export type LibraryFilterChipsType = {
	id: string;
	name: string;
	isSearch: boolean;
};

export type CreateFavoriteArticleType = {
	article: {
		id: string;
	};
};

export type NotificationType = {
	id: string;
	isRead: boolean;
	createdAt: string;
	type: NOTIFICATION_TYPE;
	user: UserType;
	dashboard?: DashboardType;
	organization?: OrganizationType;
	task?: TaskType;
	referencedUser?: UserType;
};

export type VideoSectionType = {
	id?: string;
	chipTitle: string;
	sectionTitle: string;
	videoUrl: string;
};
