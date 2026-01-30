/* eslint-disable */
import FlatfileImporter from '@flatfile/adapter';
import { FLATFILE_KEY } from '@/utils/constants';
import COUNTRIES from './countries';
import CURRENCIES from './currencies';
import CURRENCY_NAMES from './currency_names';
import ELIGIBILITY from './eligibility';
import ETHNICITIES from './ethnicities';
import RACES from './races';

import {
	AREA_UNITS,
	NATURAL_GAS_UNITS,
	STEAM_UNITS,
	VOLUME_UNITS,
	FUEL_UNITS,
	WASTE_UNITS,
	DISTANCE_UNITS,
	WEIGHT_UNITS,
} from './units';

const INTEGER_REGEX = `^\\s*\\d+\\s*$`;
let FLOAT_REGEX = '-?(?:\\d+|\\d{1,3}(?:,\\d{3})+)(?:\\.\\d+)?'; // regextester.com/104330 + change commas/dots
const MONEY_REGEX = `^\\s*-?(\\$\\s*)?${FLOAT_REGEX}\\s*$`;
const PERCENT_REGEX = `^\\s*${FLOAT_REGEX}%?\\s*$`;
FLOAT_REGEX = `^\\s*${FLOAT_REGEX}\\s*$`;
const DATE_REGEX =
	'^\\s*(((0?[1-9]|1[012])[\\/\\-](0?[1-9]|[12]\\d|3[01])[\\/\\-](\\d{4}))|((\\d{4})[\\/\\-](0?[1-9]|1[012])[\\/\\-](0?[1-9]|[12]\\d|3[01])))\\s*$'; // e.g. 12/31/2019, 1992-01-26
const STATE_REGEX = '^\\s*[a-zA-Z]{2}\\s*$';
const NAICS_REGEX = '^\\s*\\d{6}\\s*$';
const UNIT_REGEX = /^unit_(?:of_)?(.+)/;

const FULL_ADDRESS_EXAMPLES = `Examples:<br/>93540 Logan Parkway, Shawnee Mission, Kansas, 66205<br/>8 Northview Drive, Bronx, NY, 10464<br/>6631 Westridge Way, Norwalk, Connecticut, 6854<br/>`;

const INTEGER_ERROR = 'Please use an integer number';
const FLOAT_ERROR =
	'Please use a number up to two decimal places. e.g. 1251.45 | 1,234 | 12,345.67';
const DATE_ERROR = 'Please use a valid date format. e.g. 12/31/2019, 1992-01-26';
const MONEY_ERROR =
	'Please insert a valid number or currency. e.g. 1231 | 2,000 | $500.25';
const PERCENT_ERROR = 'Please insert a valid number or percentage. e.g. 13 | 45%';
const STATE_ERROR = 'Please insert two letters representing the state. e.g. CA | NY | FL';
const NAICS_ERROR =
	'Please insert a 6-digit number. If using a 3, 4, or 5-digit NAICS code, trailing 0s must be included';

const mapToOptions = (val) => ({
	label: val,
	value: val,
});

const mapWithAlternates = (country, name) => {
	const options = mapToOptions(`${country} - ${name}`);
	if (name === 'Non-Hispanic or Latino') {
		options.alternates = [name, 'Not Hispanic or Latino'];
	} else if (name === 'Hispanic or Latino') {
		options.alternates = [name];
	}
	return options;
};

const mapCountries = (countries) =>
	Object.keys(countries).map((c) => ({
		label: `${c} - ${COUNTRIES[c]}`,
		value: c,
	}));

const mapCurrencies = (countries) =>
	Object.keys(countries).map((c) => ({
		label: `${CURRENCIES[c]} - ${CURRENCY_NAMES[c]}`,
		value: CURRENCIES[c],
	}));

const mapRaceEthnicities = (countries, raceEthnicities) => [
	...Object.keys(countries)
		.sort()
		.flatMap((c) =>
			raceEthnicities[c]
				? raceEthnicities[c].sort().map((name) => mapWithAlternates(c, name))
				: [],
		),
	mapToOptions('Unspecified'),
];

const mapUnits = (units) =>
	units.map((u) => ({
		label: `${u[0]} - ${u[1]}`,
		value: u[0],
	}));

const getField = (field, countries) =>
	field instanceof Function ? field(countries) : field;

const getUnitField = (unit) => {
	const fieldName = unit.match(UNIT_REGEX)[1];
	return new RegExp(`${fieldName}$`);
};

const getWarningMsg = (field) => {
	if (field === 'currency') {
		return 'If you do not provide a currency, it will default to USD';
	} else if (field.match(/^country/)) {
		return 'If you do not provide a country, it will default to US';
	} else {
		return 'Filling in this field is encouraged';
	}
};

const getEncouragedFields = (investor, surveyName) =>
	investor === 'American Securities'
		? {
				'Employee Data': [
					'birth',
					'gender',
					'full_time',
					'hire_date',
					'termination_date',
					'management',
					'ethnicity',
					'race',
				],
				'Location Data': ['location_address', 'country_location_address'],
				'Ethics and Compliance Data': ['whistleblower_instances'],
				'Safety Data': ['days_away', 'recordable_injuries', 'total_fatalities'],
				'Utilities and Resources Data': [
					'currency',
					'location_address',
					'country_location_address',
					'state',
					'electricity_usage',
					'monthly_electricity_cost',
					'natural_gas',
					'unit_natural_gas',
					'monthly_gas_cost',
					'steam_emissions',
					'renewable_energy',
				],
				'Cybersecurity Data': ['cyber_security_incidents'],
				'Fleet Fuel Data': ['currency', 'fuel', 'unit_fuel', 'fuel_cost', 'fuel_type'],
				'Process Emissions Data': ['process_emissions'],
		  }[surveyName]
		: [
				'currency',
				'birth',
				'gender',
				'full_time',
				'type',
				'hire_date',
				'address',
				'country_address',
				'home_address',
				'country_home_address',
				'hours_worked',
				'payment_type',
				'earnings',
				'management',
				'ethnicity',
				'race',
				'location_name',
				'location_address',
				'country_location_address',
				'area',
				'process_emissions',
		  ];

const FIELDS = {
	eeo_job_category: {
		key: 'eeo_job_category',
		label: 'EEO Job Category',
		type: 'select',
		options: [
			'(1.1) Executive/senior-level officials and managers',
			'(1.2) First/mid-level officials and managers',
			'(2) Professionals',
			'(3) Technicians',
			'(4) Sales Workers',
			'(5) Administrative support workers',
			'(6) Craft workers',
			'(7) Operatives',
			'(8) Laborers and helpers',
			'(9) Service workers',
		].map(mapToOptions),
	},
	company: {
		key: 'company',
		label: 'Company Name',
	},
	id: {
		key: 'id',
		label: 'Employee ID',
	},
	currency: (countries) => ({
		key: 'currency',
		label: 'Currency',
		type: 'select',
		options: mapCurrencies(countries),
	}),
	first_name: {
		key: 'first_name',
		label: 'First Name',
	},
	last_name: {
		key: 'last_name',
		label: 'Last Name',
	},
	location_id: {
		key: 'location_id',
		label: 'Location ID',
		description: 'ID for the Location',
	},
	ls_id: {
		key: 'ls_id',
		label: 'LS ID',
		description: 'ID for the company in LS sec master',
	},
	birth: {
		key: 'birth',
		label: 'Date of Birth',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	full_time: {
		key: 'full_time',
		label: 'Is the Employee full time?',
		type: 'select',
		options: [
			{
				label: 'Full-time',
				value: 'Full-time',
			},
			{
				label: 'Part-time',
				value: 'Part-time',
			},
			{
				label: 'Intern',
				value: 'Intern',
			},
			{
				label: 'Temporary',
				value: 'Temporary',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	type: {
		key: 'type',
		label: 'Tax Status',
		type: 'select',
		options: [
			{
				label: '1099',
				value: '1099',
			},
			{
				label: 'W-2',
				value: 'W-2',
			},
			{
				label: 'T4',
				value: 'T4',
			},
			{
				label: 'International',
				value: 'International',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	job_title: {
		key: 'job_title',
		label: 'Job Title/Position',
	},
	department: {
		key: 'department',
		label: 'Department',
	},
	shift: {
		key: 'shift',
		label: 'Shift',
	},
	hire_date: {
		key: 'hire_date',
		label: 'Most Recent Hire Date',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	termination_date: {
		key: 'termination_date',
		label: 'Last Termination Date',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	termination_type: {
		key: 'termination_type',
		label: 'Termination Type',
		type: 'select',
		options: ['Voluntary', 'Involuntary', 'Unspecified'].map(mapToOptions),
	},
	termination_reason: {
		key: 'termination_reason',
		label: 'Reason for Termination',
		description: 'Used to track voluntary vs. involuntary turnover',
		type: 'select',
		options: [
			'Voluntary: Other Employment',
			'Voluntary: Relocation',
			'Voluntary: Retirement',
			'Voluntary: Dissatisfied with Employment',
			'Voluntary: Other',
			'Involuntary: Reorganization or Staff Reduction',
			'Involuntary: Conduct',
			'Involuntary: Performance',
			'Involuntary: Other',
			'Unspecified',
		].map(mapToOptions),
	},
	job_classification: {
		key: 'job_classification',
		label: 'Job Classification',
		type: 'select',
		options: [
			{
				label: 'Direct',
				value: 'Direct',
			},
			{
				label: 'Indirect',
				value: 'Indirect',
			},
			{
				label: 'Overhead',
				value: 'Overhead',
			},
		],
	},
	location_name: {
		key: 'location_name',
		label: 'Location Name',
	},
	country_address: (countries) => ({
		key: 'country_address',
		label: 'Country (Employee Work Address)',
		type: 'select',
		options: mapCountries(countries),
	}),
	address: {
		key: 'address',
		label: 'Employee Work Address',
		description: `The employee's primary facility full address.<br/>${FULL_ADDRESS_EXAMPLES}`,
	},
	country_home_address: (countries) => ({
		key: 'country_home_address',
		label: 'Country (Employee Home Address)',
		type: 'select',
		options: mapCountries(countries),
	}),
	home_address: {
		key: 'home_address',
		label: 'Employee Home Address',
		description: `The employee home full address.<br/>${FULL_ADDRESS_EXAMPLES}`,
	},
	hours_worked: {
		key: 'hours_worked',
		label: 'Total Hours Worked',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	payment_type: {
		key: 'payment_type',
		label: 'Payment Type',
		type: 'select',
		options: [
			{
				label: 'Hourly',
				value: 'Hourly',
			},
			{
				label: 'Salary',
				value: 'Salary',
			},
			{
				label: 'Commission',
				value: 'Commission',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	exempt: {
		key: 'exempt',
		label: 'Exempt Employee?',
		type: 'select',
		options: [
			{
				label: 'Exempt',
				value: 'Exempt',
			},
			{
				label: 'Non-exempt',
				value: 'Non-exempt',
			},
		],
	},
	earnings: {
		key: 'earnings',
		label: 'Actual Earnings',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	hourly_rate: {
		key: 'hourly_rate',
		label: 'Hourly Rate',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	salary: {
		key: 'salary',
		label: 'Salary',
		description: 'For salaried employees, provide their salary here',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	internal_or_promotion: {
		key: 'internal_or_promotion',
		label: 'Internal Hire or Promotion',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
		],
	},
	management: {
		key: 'management',
		label: 'Does the Employee hold a management position?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	gender: {
		key: 'gender',
		label: 'Gender',
		alternates: ['Sex', 'Employee Gender'],
		type: 'select',
		options: [
			{
				label: 'Man',
				value: 'Man',
			},
			{
				label: 'Woman',
				value: 'Woman',
			},
			{
				label: 'Non-Binary',
				value: 'Non-Binary',
			},
			{
				label: 'Other',
				value: 'Other',
			},
			{
				label: 'Declined',
				value: 'Declined',
			},
		],
	},
	ethnicity: (countries) => ({
		key: 'ethnicity',
		label: 'Employee Ethnicity',
		type: 'select',
		options: mapRaceEthnicities(countries, ETHNICITIES),
	}),
	race: (countries) => ({
		key: 'race',
		label: 'Employee Race',
		type: 'select',
		options: mapRaceEthnicities(countries, RACES),
	}),
	indigenous_peoples: {
		key: 'indigenous_peoples',
		label: 'Indigenous Peoples',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	marital_status: {
		key: 'marital_status',
		label: 'Marital Status',
		description: 'Employee marital status',
		type: 'select',
		options: [
			{
				label: 'Single',
				value: 'Single',
			},
			{
				label: 'Married',
				value: 'Married',
			},
			{
				label: 'Divorced',
				value: 'Divorced',
			},
			{
				label: 'Widowed',
				value: 'Widowed',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	household_size: {
		key: 'household_size',
		label: 'Household Size',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	number_of_dependents: {
		key: 'number_of_dependents',
		label: 'Number of Dependents',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	hours_flag: {
		key: 'hours_flag',
		label: 'Hours Flag',
		type: 'select',
		options: [
			{
				label: 'Estimated Hours Worked',
				value: 'Estimated Hours Worked',
			},
			{
				label: 'Estimated Hourly Rate',
				value: 'Estimated Hourly Rate',
			},
			{
				label: 'Estimated Actual Earnings',
				value: 'Estimated Actual Earnings',
			},
		],
	},
	minimum_education: {
		key: 'minimum_education',
		label: 'Minimum Education Required',
	},
	disabled: {
		key: 'disabled',
		label: 'Is the Employee Disabled?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	military: {
		key: 'military',
		label: 'Is or was the Employee in the Military?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	eligible_health_plan: {
		key: 'eligible_health_plan',
		label: 'Eligible for a Health Plan',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	health_plan: {
		key: 'health_plan',
		label: 'Participated in a Health Plan',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	health_plan_tier: {
		key: 'health_plan_tier',
		label: 'Health Plan Tier',
		description: 'Plans tier (Bronze, Silver, Gold etc)',
		type: 'select',
		options: [
			{
				label: 'Bronze',
				value: 'Bronze',
			},
			{
				label: 'Silver',
				value: 'Silver',
			},
			{
				label: 'Gold',
				value: 'Gold',
			},
			{
				label: 'Platinum',
				value: 'Platinum',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	eligible_retirement: {
		key: 'eligible_retirement',
		label: 'Eligible for a Retirement Plan',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	retirement: {
		key: 'retirement',
		label: 'Participated in a Retirement Plan',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	eligible_bonus: {
		key: 'eligible_bonus',
		label: 'Eligible for a Bonus',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	bonus: {
		key: 'bonus',
		label: 'Received a Bonus',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	eligible_education: {
		key: 'eligible_education',
		label: 'Eligible for Education Benefits',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	education: {
		key: 'education',
		label: 'Used or Participated in Education Benefits',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	eligible_fsa_hsa: {
		key: 'eligible_fsa_hsa',
		label: 'Eligible for FSA/HSA',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	fsa_hsa: {
		key: 'fsa_hsa',
		label: 'Used or Participated in FSA/HSA benefit',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	eligible_stock: {
		key: 'eligible_stock',
		label: 'Eligible for Stock Ownership',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	stock: {
		key: 'stock',
		label: 'Participated in Stock Ownership',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	eligible_ida: {
		key: 'eligible_ida',
		label: 'Eligible for IDA or 529 benefit',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	ida: {
		key: 'ida',
		label: 'Used or Participated in IDA or 529 benefit',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	eligible_leave: {
		key: 'eligible_leave',
		label: 'Eligible to Participate in Paid Sick Leave',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	leave: {
		key: 'leave',
		label: 'Participated in Paid Sick Leave',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	eligible_training: {
		key: 'eligible_training',
		label: 'Eligible for Workplace Training Program',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	training: {
		key: 'training',
		label: 'Used or Participated in Workplace Training Program',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	eligible_wellness: {
		key: 'eligible_wellness',
		label: 'Eligible for a Wellness Program',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	wellness: {
		key: 'wellness',
		label: 'Used or Participated in a Wellness Program',
		type: 'select',
		options: ELIGIBILITY.map(mapToOptions),
	},
	on_leave: {
		key: 'on_leave',
		label: 'On Leave?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	union: {
		key: 'union',
		label: 'Does the Employee Belong to a Union?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	esop_entry_date: {
		key: 'esop_entry_date',
		label: 'ESOP Entry Date',
		description: 'The date the employee entered the ESOP, formatted "MM/DD/YYYY"',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	esop_shares_number: {
		key: 'esop_shares_number',
		label: 'Number of ESOP Shares',
		description: 'The number of ESOP shares accrued. Please provide a value ≥ 0',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	esop_shares_value: {
		key: 'esop_shares_value',
		label: 'Value of ESOP Shares',
		description:
			'The value in currency of ESOP shares accrued, in provided currency. Please provide a value ≥ 0',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
};

const LOCATION_FIELDS = {
	date: {
		key: 'date',
		label: 'Date',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	state: {
		key: 'state',
		label: 'State or Province',
		validators: [
			{
				validate: 'regex_matches',
				regex: STATE_REGEX,
				error: STATE_ERROR,
			},
		],
	},
	country_location_address: (countries) => ({
		key: 'country_location_address',
		label: 'Country (Location Address)',
		type: 'select',
		options: mapCountries(countries),
	}),
	location_address: {
		key: 'location_address',
		label: 'Full Address of the Location',
		description: `The location's full address.<br/>${FULL_ADDRESS_EXAMPLES}`,
	},
	location_use: {
		key: 'location_use',
		label: 'Location Use',
		description:
			'What is the location used for? This information is used to compare utility usage to national averages for similar buildings.',
		type: 'select',
		options: [
			'Office',
			'Public Order and Safety',
			'Religious Worship',
			'Outpatient Health Care',
			'Service',
			'Food Sales',
			'Food Service',
			'Inpatient Health Care',
			'Retail (other than mall)',
			'Public Assembly',
			'Warehouse and Storage',
			'Lodging',
			'Enclosed and Strip Malls',
			'Education',
			'Other',
			'Vacant',
		].map(mapToOptions),
	},
	location_type: {
		key: 'location_type',
		label: 'Location Type',
		description: 'For example: HQ, satellite, etc.',
	},
	location_type_id: {
		key: 'location_type_id',
		label: 'Location Type ID',
	},
	headcount: {
		key: 'headcount',
		label: 'Employee count',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	exposure_hours: {
		key: 'exposure_hours',
		label: 'Exposure Hours',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	recordable_injuries: {
		key: 'recordable_injuries',
		label: 'Number of Work-Related Injuries',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	injury_frequency_rate: {
		key: 'injury_frequency_rate',
		label: 'Incident Frequency Rate (IFR)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	total_first_aids: {
		key: 'total_first_aids',
		label: 'Total First Aids',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	days_away: {
		key: 'days_away',
		label: 'Days away due to injury',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	recordable_incidents: {
		key: 'recordable_incidents',
		label: 'Recordable Incidents',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	first_aid: {
		key: 'first_aid',
		label: 'First Aid Incident Rate (FAIR)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	serious_at_fault: {
		key: 'serious_at_fault',
		label: 'MVA - Serious At-fault Vehicle Incidents',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	minor_at_fault: {
		key: 'minor_at_fault',
		label: 'MVA - Minor At-fault Vehicle Incidents',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	radiation_incidents: {
		key: 'radiation_incidents',
		label: 'Radiation Incidents',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	area: {
		key: 'area',
		label: 'Area',
		description: 'Area of the location',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_of_area: {
		key: 'unit_of_area',
		label: 'Unit of area',
		type: 'select',
		options: mapUnits(AREA_UNITS),
	},
	monthly_sales: {
		key: 'monthly_sales',
		label: 'Total sales',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	electricity_usage: {
		key: 'electricity_usage',
		label: 'Electricity Usage in kWh',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	monthly_electricity_cost: {
		key: 'monthly_electricity_cost',
		label: 'Cost of electricity',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	electricity_emissions: {
		key: 'electricity_emissions',
		label: 'Emissions from Purchased Electricity (tCO2e)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	owned_leased: {
		key: 'owned_leased',
		label: 'Owned or Leased',
		description:
			'The purpose of this field is to determine if natural gas usage should fall under scope 1 or scope 2 emissions',
		type: 'select',
		options: [
			{
				label: 'Owned',
				value: 'Owned',
			},
			{
				label: 'Leased',
				value: 'Leased',
			},
		],
	},
	natural_gas: {
		key: 'natural_gas',
		label: 'Natural Gas Usage (in unit of volume or energy)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_natural_gas: {
		key: 'unit_natural_gas',
		label: 'Unit of volume or energy (natural gas)',
		type: 'select',
		options: mapUnits(NATURAL_GAS_UNITS),
	},
	monthly_gas_cost: {
		key: 'monthly_gas_cost',
		label: 'Cost of natural gas',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	ut_gas_ccf: {
		key: 'ut_gas_ccf',
		label: 'UT Monthly Natural Gas for Galv Only (CCF - UT only)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	ut_gas: {
		key: 'ut_gas',
		label: 'UT Monthly Natural Gas for Galv Only Cost',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	steam: {
		key: 'steam',
		label: 'Steam Purchased (in unit of energy)',
		description:
			'Quantity of steam purchased. Should be in a unit of energy, specified in the "Unit of energy (steam)" field',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_steam: {
		key: 'unit_steam',
		label: 'Unit of energy (steam)',
		description: 'Unit of energy for purchased steam',
		type: 'select',
		options: mapUnits(STEAM_UNITS),
	},
	steam_cost: {
		key: 'steam_cost',
		label: 'Cost of steam',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	steam_emissions: {
		key: 'steam_emissions',
		label: 'Emissions from Purchased Steam (tCO2e)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	renewable_energy: {
		key: 'renewable_energy',
		label: 'Renewable Energy Consumption (in kWh)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	percent_renewable: {
		key: 'percent_renewable',
		label: 'Percent Renewable Energy',
		validators: [
			{
				validate: 'regex_matches',
				regex: PERCENT_REGEX,
				error: PERCENT_ERROR,
			},
		],
	},
	monthly_water_cost: {
		key: 'monthly_water_cost',
		label: 'Cost of water',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	water_usage: {
		key: 'water_usage',
		label: 'Water Usage (in unit of volume)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_water_usage: {
		key: 'unit_water_usage',
		label: 'Unit of volume (water)',
		type: 'select',
		options: mapUnits(VOLUME_UNITS),
	},
	monthly_waste_cost: {
		key: 'monthly_waste_cost',
		label: 'Cost of waste management',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	total_waste: {
		key: 'total_waste',
		label: 'Total Waste (in unit of weight)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_total_waste: {
		key: 'unit_total_waste',
		label: 'Unit of weight (waste)',
		type: 'select',
		options: mapUnits(WASTE_UNITS),
	},
	total_hazardous: {
		key: 'total_hazardous',
		label: 'Total Hazardous Waste (in unit of weight)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_total_hazardous: {
		key: 'unit_total_hazardous',
		label: 'Unit of weight (hazardous waste)',
		type: 'select',
		options: mapUnits(WASTE_UNITS),
	},
	waste_landfilled: {
		key: 'waste_landfilled',
		label: 'Waste Landfilled (%)',
		validators: [
			{
				validate: 'regex_matches',
				regex: PERCENT_REGEX,
				error: PERCENT_ERROR,
			},
		],
	},
	waste_recycled: {
		key: 'waste_recycled',
		label: 'Waste Recycled (%)',
		validators: [
			{
				validate: 'regex_matches',
				regex: PERCENT_REGEX,
				error: PERCENT_ERROR,
			},
		],
	},
	waste_composted: {
		key: 'waste_composted',
		label: 'Waste Composted (%)',
		validators: [
			{
				validate: 'regex_matches',
				regex: PERCENT_REGEX,
				error: PERCENT_ERROR,
			},
		],
	},
	hazardous_waste: {
		key: 'hazardous_waste',
		label: 'Hazardous Waste (%)',
		validators: [
			{
				validate: 'regex_matches',
				regex: PERCENT_REGEX,
				error: PERCENT_ERROR,
			},
		],
	},
	hazardous_waste_disposal: {
		key: 'hazardous_waste_disposal',
		label: 'Hazardous Waste Proper Disposal',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	total_steel: {
		key: 'total_steel',
		label: 'Total Steel Used in Lbs (plate, bar & all hardware)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	total_steel_non_recycled: {
		key: 'total_steel_non_recycled',
		label: 'Total Steel Used from Non-recycled Materials',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	total_steel_recycled: {
		key: 'total_steel_recycled',
		label: 'Total Steel Used from Recycled Materials',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	zinc_non_recycled: {
		key: 'zinc_non_recycled',
		label: 'Zinc Lbs Used from Non-recycled Materials',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	recycled_materials: {
		key: 'recycled_materials',
		label: 'Recycled Materials Used (%)',
		validators: [
			{
				validate: 'regex_matches',
				regex: PERCENT_REGEX,
				error: PERCENT_ERROR,
			},
		],
	},
	non_recycled_materials: {
		key: 'non_recycled_materials',
		label: 'Non-recycled materials used (%)',
		validators: [
			{
				validate: 'regex_matches',
				regex: PERCENT_REGEX,
				error: PERCENT_ERROR,
			},
		],
	},
	total_scrap: {
		key: 'total_scrap',
		label: 'Total scrap (in pounds)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	revenue_from_scrap: {
		key: 'revenue_from_scrap',
		label: 'Revenue from Scrap',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	total_incidents: {
		key: 'total_incidents',
		label: 'Total Recordable Incidents',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	total_fatalities: {
		key: 'total_fatalities',
		label: 'Number of Work-Related Fatalities',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	iir_rate: {
		key: 'iir_rate',
		label: 'IIR Rate',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	dart_rate: {
		key: 'dart_rate',
		label: 'DART Rate',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	whistleblower_instances: {
		key: 'whistleblower_instances',
		label: 'Number of Reports',
		description:
			'Number of reports (about harassment, safety, corruption, discrimination, etc.) filed in the reporting period that were founded claims.',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	cases_resulting: {
		key: 'cases_resulting',
		label: 'Cases Resulting in Days Away, Restricted, or Transferred',
		description:
			'Number of work-related injuries that resulted in days away from work, restricted work or transfer to another job.<br/><br/><b>For US (OSHA Guidance):</b><br/>Cases involving days away from work include at least one day away from work; job transfer or restriction cases occur when an employer or health care professional mandates or recommends an employee refrain from completing his/her full work routine or the full workday as a result of a work-related injury.',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	cyber_security_incidents: {
		key: 'cyber_security_incidents',
		label: 'Cyber Security Incidents',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	diesel_vehicles: {
		key: 'diesel_vehicles',
		label: 'Number of company-owned diesel vehicles',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	diesel_distance: {
		key: 'diesel_distance',
		label: 'Total diesel distance driven (in unit of distance)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	petrol_vehicles: {
		key: 'petrol_vehicles',
		label: 'Number of company-owned petrol vehicles',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	petrol_distance: {
		key: 'petrol_distance',
		label: 'Total petrol distance driven (in unit of distance)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	hybrid_vehicles: {
		key: 'hybrid_vehicles',
		label: 'Number of company-owned hybrid vehicles',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	hybrid_distance: {
		key: 'hybrid_distance',
		label: 'Total hybrid distance driven (in unit of distance)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	electric_vehicles: {
		key: 'electric_vehicles',
		label: 'Number of company-owned electric vehicles',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	electric_distance: {
		key: 'electric_distance',
		label: 'Total electric distance driven (in unit of distance)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	lease_payment: {
		key: 'lease_payment',
		label: 'Lease/monthly payment',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	vehicle_costs: {
		key: 'vehicle_costs',
		label: 'Vehicle maintenance costs',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	parking_costs: {
		key: 'parking_costs',
		label: 'Parking costs',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	employees_work_home: {
		key: 'employees_work_home',
		label: 'How many employees work from home',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	work_home_days: {
		key: 'work_home_days',
		label: 'Number of work-from-home days',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	employees_public_transport: {
		key: 'employees_public_transport',
		label: 'Number of employees that travel to work using public transport/clean energy',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	mileage_cost: {
		key: 'mileage_cost',
		label: 'Mileage cost per car type',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	business_travel: {
		key: 'business_travel',
		label: 'Cost of business travel (flights, cars, taxis)',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	plane_distance: {
		key: 'plane_distance',
		label: 'Total distance traveled by plane (in unit of distance)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	train_distance: {
		key: 'train_distance',
		label: 'Total distance traveled by train (in unit of distance)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	car_distance: {
		key: 'car_distance',
		label: 'Total distance traveled by car (in unit of distance)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_of_distance: {
		key: 'unit_of_distance',
		label: 'Unit of distance',
		type: 'select',
		options: mapUnits(DISTANCE_UNITS),
	},
	date_purchase: {
		key: 'date_purchase',
		label: 'Date of Purchase',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	fuel: {
		key: 'fuel',
		label: 'Fuel Usage (in unit of volume)',
		validators: [
			{
				validate: 'required',
			},
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_fuel: {
		key: 'unit_fuel',
		label: 'Unit of volume (fuel)',
		type: 'select',
		options: mapUnits(FUEL_UNITS),
	},
	fuel_cost: {
		key: 'fuel_cost',
		label: 'Cost of Fuel',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	fuel_type: {
		key: 'fuel_type',
		label: 'Fuel Type',
		type: 'select',
		validators: [{ validate: 'required' }],
		options: [
			'Diesel',
			'Biodiesel',
			'Gasoline',
			'Ethanol',
			'E85',
			'Aviation Gasoline',
			'Jet Fuel',
			'Compressed Natural Gas',
			'Liquefied Petroleum Gas',
			'Propane',
			'Liquefied Natural Gas',
			'Marine',
			'Non-fuel/Exclude',
		].map(mapToOptions),
	},
	stationary_flag: {
		key: 'stationary_flag',
		label: 'Stationary Flag',
		description:
			'Specifies whether fuel usage is for stationary combustion or mobile combustion. By default, this model assumes emissions are from mobile combustion (company-owned fleet vehicles). However, this model can also be used for stationary combustion (generators, boilers, etc.) if this field is specified as "Stationary"',
		type: 'select',
		options: ['Mobile', 'Stationary'].map(mapToOptions),
	},
	iso_14001: {
		key: 'iso_14001',
		label: 'ISO 14001 Certification Progress',
		type: 'select',
		options: [
			{
				label: 'Kick-off',
				value: 'Kick-off',
			},
			{
				label: 'Review ISO 14001',
				value: 'Review ISO 14001',
			},
			{
				label: 'Gap analysis',
				value: 'Gap analysis',
			},
			{
				label: 'Plan execution',
				value: 'Plan execution',
			},
			{
				label: 'Training',
				value: 'Training',
			},
			{
				label: 'Document Environmental Management System (EMS)',
				value: 'Document Environmental Management System (EMS)',
			},
			{
				label: 'Implement EMS',
				value: 'Implement EMS',
			},
			{
				label: 'Audit',
				value: 'Audit',
			},
			{
				label: 'Certification',
				value: 'Certification',
			},
		],
	},
	ghg_type: {
		key: 'ghg_type',
		label: 'Type of Greenhouse Gas',
		description: 'Type of Greenhouse Gas Released',
		type: 'select',
		options: [
			'Carbon dioxide',
			'Methane',
			'Nitrous Oxide',
			'Sulfur Hexafluoride',
			'Nitrogen Trifluoride',
			'HFC-125',
			'HFC-134',
			'HFC-134a',
			'HFC-143',
			'HFC-143a',
			'HFC-152',
			'HFC-152a',
			'HFC-161',
			'HFC-227ea',
			'HFC-23',
			'HFC-236cb',
			'HFC-236ea',
			'HFC-236fa',
			'HFC-245ca',
			'HFC-245fa',
			'HFC-32',
			'HFC-365mfc',
			'HFC-41',
			'HFC-43-10mee',
			'PFC-116',
			'PFC-14',
			'PFC-218',
			'PFC-3-1-10',
			'PFC-318',
			'PFC-4-1-12',
			'PFC-5-1-14',
			'PFC-9-1-18',
			'R-401A',
			'R-401B',
			'R-401C',
			'R-402A',
			'R-402B',
			'R-403B',
			'R-404A',
			'R-406A',
			'R-407A',
			'R-407B',
			'R-407C',
			'R-407D',
			'R-407E',
			'R-408A',
			'R-409A',
			'R-410A',
			'R-410B',
			'R-411A',
			'R-411B',
			'R-413A',
			'R-414A',
			'R-414B',
			'R-417A',
			'R-422A',
			'R-422D',
			'R-423A',
			'R-424A',
			'R-426A',
			'R-428A',
			'R-434A',
			'R-500',
			'R-502',
			'R-504',
			'R-507',
			'R-508A',
			'R-508B',
		].map(mapToOptions),
	},
	ghg_quantity: {
		key: 'ghg_quantity',
		label: 'Quantity of Greenhouse Gas (in unit of weight)',
		description: 'The quantity of the greenhouse gas released in the unit of weight.',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_weight: {
		key: 'unit_weight',
		label: 'Unit of weight (GHG)',
		type: 'select',
		options: mapUnits(WEIGHT_UNITS),
	},
	process_emissions: {
		key: 'process_emissions',
		label: 'Process emissions (in Metric Tonnes of CO2e)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	product_manufactured: {
		key: 'product_manufactured',
		label: 'Product Manufactured (in unit of weight)',
		description: 'The total weight of product manufactured at the location',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_product_manufactured: {
		key: 'unit_product_manufactured',
		label: 'Unit of weight (product manufactured)',
		type: 'select',
		options: mapUnits(WASTE_UNITS),
	},
};

const BASE_ESG_FIELDS = {
	area: {
		...LOCATION_FIELDS['area'],
		label: 'Area of the location (sqft)',
	},
	water_usage: {
		...LOCATION_FIELDS['water_usage'],
		label: 'Water Usage (gal)',
	},
	natural_gas: {
		...LOCATION_FIELDS['natural_gas'],
		label: 'Natural Gas Usage (CCF)',
	},
	total_waste: {
		...LOCATION_FIELDS['total_waste'],
		label: 'Total Waste (tons)',
	},
	plane_distance: {
		...LOCATION_FIELDS['plane_distance'],
		label: 'Total miles traveled by plane',
	},
	train_distance: {
		...LOCATION_FIELDS['train_distance'],
		label: 'Total miles traveled by train',
	},
	car_distance: {
		...LOCATION_FIELDS['car_distance'],
		label: 'Total miles traveled by car',
	},
};

const PHAROS_FIELDS = {
	location_type: {
		...LOCATION_FIELDS['location_type'],
		type: 'select',
		options: ['Headquarters', 'Satellite', 'Service Area'].map(mapToOptions),
	},
};

const C_SUITE_FIELDS = {
	management: {
		...FIELDS['management'],
		options: [
			'C-suite',
			'C-suite Minus One',
			'Management',
			'Non-management',
			'Unspecified',
		].map(mapToOptions),
	},
};

const COMPANY_FIELDS = {
	company_description: {
		key: 'company_description',
		label: 'Company Description',
	},
	company_founding_date: {
		key: 'company_founding_date',
		label: 'Company Founding Date',
		description: 'Date the company was founded',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	investment_amount: {
		key: 'investment_amount',
		label: 'Investment Amount',
		description: 'Total value of the investment in $USD',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	type_of_capital: {
		key: 'type_of_capital',
		label: 'Type of Capital',
		type: 'select',
		options: ['Debt', 'Equity', 'Combination', 'Unspecified'].map(mapToOptions),
	},
	gross_revenue: {
		key: 'gross_revenue',
		label: 'Gross Revenue',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	ebitda: {
		key: 'ebitda',
		label: 'EBITDA',
		description: 'Earnings before interest, taxes, depreciation, and amortization',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	net_income: {
		key: 'net_income',
		label: 'Net Income (or Loss)',
		description: 'Should be negative if the company had a net loss',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	total_assets: {
		key: 'total_assets',
		label: 'Total Assets',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	cash_flow: {
		key: 'cash_flow',
		label: 'Cash Flow',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	investment_date: {
		key: 'investment_date',
		label: 'Investment Date',
		description: 'Date of the initial investment',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	headcount_entry: {
		key: 'headcount_entry',
		label: 'Headcount at Entry',
		description: 'The number of employees at the time the investment was made',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	exit_date: {
		key: 'exit_date',
		label: 'Exit Date',
		description:
			'Exit date of the investment, if applicable. Leave blank if the investment is still active',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	naics_code: {
		key: 'naics_code',
		label: 'NAICS Code',
		description:
			"Must be a 6-Digit number corresponding to the company's NAICS code. Used to identify appropriate benchmarks for employees earning a living wage and safety metrics. If using a 3, 4, or 5-digit NAICS code, trailing 0's must be included",
		validators: [
			{
				validate: 'regex_matches',
				regex: NAICS_REGEX,
				error: NAICS_ERROR,
			},
		],
	},
	industry: {
		key: 'industry',
		label: 'Industry',
		description: "Provide the industry using the fund's nomenclature",
	},
	percent_ownership: {
		key: 'percent_ownership',
		label: 'Percent Ownership',
		description: 'Percent ownership of the investment, in decimal form (e.g. 25% = 0.25)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	industry_benchmarking: {
		key: 'industry_benchmarking',
		label: 'Industry (Benefit Benchmarking)',
		description:
			"Company's primary industry, specifically used to identify appropriate benchmarks for benefit eligibility and participation. These categories come from the employee benefits survey by the Bureau of Labor Statistics",
		type: 'select',
		options: [
			'Professional and technical services',
			'Education and health services',
			'Health care and social assistance',
			'Professional and business services',
			'Construction',
			'Administrative and waste services',
			'Other services',
			'Credit intermediation and related activities',
			'Transportation and warehousing',
			'Information',
			'Real estate and rental and leasing',
			'Wholesale trade',
			'Retail trade',
			'Manufacturing',
			'Educational services',
			'Leisure and hospitality',
			'Accommodation and food services',
			'Junior colleges, colleges, and universities',
			'Insurance carriers and related activities',
			'Financial insurance',
			'Financial activities',
			'Trade, transportation, and utilities',
			'Utilities',
			'Unspecified',
		].map(mapToOptions),
	},
	primary_building_use: {
		key: 'primary_building_use',
		label: 'Primary Building Use',
		description:
			'Primary use for buildings owned by a company. If a company owns more than one type of building, choose the most prominent type. Used to identify appropriate benchmarks for utility usage',
		type: 'select',
		options: [
			'Office',
			'Health care',
			'Inpatient',
			'Outpatient',
			'Education',
			'Food sales',
			'Food service',
			'Mercantile',
			'Retail (other than mall)',
			'Enclosed and strip malls',
			'Warehouse and storage',
			'Lodging',
			'Religious worship',
			'Service',
			'Public assembly',
			'Public order and safety',
			'Other',
			'Unspecified',
		].map(mapToOptions),
	},
	total_area: {
		key: 'total_area',
		label: 'Total Area',
		description:
			'Total area of company buildings, in square feet. Used to estimate benchmark for company emissions',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	number_employees: {
		key: 'number_employees',
		label: 'Number of Employees',
		description:
			'Total number of employees at company. Can be used to estimate emissions benchmarks when total square footage is unknown',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	number_fleet_vehicles: {
		key: 'number_fleet_vehicles',
		label: 'Number of Fleet Vehicles',
		description:
			'Total number of fleet vehicles owned by company. Used to estimate benchmark for fleet emissions. Enter 0 if the company does not own vehicles',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	union_employees: {
		key: 'union_employees',
		label: 'Union Employees',
		description: 'How many employees are part of a union?',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	revenue_insurance: {
		key: 'revenue_insurance',
		label: 'Revenue from Commercial Insurance',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	revenue_cash: {
		key: 'revenue_cash',
		label: 'Revenue from Cash or Self-Pay',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	revenue_medicare: {
		key: 'revenue_medicare',
		label: 'Revenue from Medicare',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	revenue_medicaid: {
		key: 'revenue_medicaid',
		label: 'Revenue from Medicaid',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	revenue_medicare_advantage: {
		key: 'revenue_medicare_advantage',
		label: 'Revenue from Medicare Advantage',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	revenue_tricare: {
		key: 'revenue_tricare',
		label: 'Revenue from Tricare',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	revenue_other: {
		key: 'revenue_other',
		label: 'Revenue from Other Sources',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	company_logo_url: {
		key: 'company_logo_url',
		label: 'Company Logo URL',
		description: "Image URL to dynamically fill a company's logo",
	},
	ma_hires: {
		key: 'ma_hires',
		label: 'M&A Hires',
		description:
			"Number of hires from Merger and Acquisition in terms of employee's Full Time Equivalent",
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	ma_terminations: {
		key: 'ma_terminations',
		label: 'M&A Terminations',
		description:
			"Number of terminations from Merger and Acquisition in terms of employee's Full Time Equivalent",
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	minority_owned: {
		key: 'minority_owned',
		label: 'Minority or Woman Owned Business',
		type: 'select',
		options: ['Yes', 'No', 'Unspecified'].map(mapToOptions),
	},
	b_corp: {
		key: 'b_corp',
		label: 'B Corp',
		type: 'select',
		options: ['Yes', 'No', 'Unspecified'].map(mapToOptions),
	},
	underserved_area: {
		key: 'underserved_area',
		label: 'Underserved Area',
		type: 'select',
		options: ['Yes', 'No', 'Unspecified'].map(mapToOptions),
	},
	significant_employer: {
		key: 'significant_employer',
		label: 'Significant Employer',
		type: 'select',
		options: ['Yes', 'No', 'Unspecified'].map(mapToOptions),
	},
	bdc_empire: {
		key: 'bdc_empire',
		label: 'bdc_empire',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bdc_cascade: {
		key: 'bdc_cascade',
		label: 'bdc_cascade',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bdc_southeast: {
		key: 'bdc_southeast',
		label: 'bdc_southeast',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bdc_gulf: {
		key: 'bdc_gulf',
		label: 'bdc_gulf',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bdc_four_corners: {
		key: 'bdc_four_corners',
		label: 'bdc_four_corners',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bdc_northeast: {
		key: 'bdc_northeast',
		label: 'bdc_northeast',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bdc_mid_atlantic: {
		key: 'bdc_mid_atlantic',
		label: 'bdc_mid_atlantic',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bdc_plains: {
		key: 'bdc_plains',
		label: 'bdc_plains',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bdc_great_lakes: {
		key: 'bdc_great_lakes',
		label: 'bdc_great_lakes',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bdc_far_west: {
		key: 'bdc_far_west',
		label: 'bdc_far_west',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	ls_sec_id: {
		key: 'ls_sec_id',
		label: 'LS sec ID',
		description: 'ID for individual investments in the sec master',
	},
	parent_id: {
		key: 'parent_id',
		label: 'Parent ID',
		description: 'ls_id for the parent company, null if parent company',
	},
	parent_name: {
		key: 'parent_name',
		label: 'Parent Name',
		description: 'Name for the parent company',
	},
	non_sponsored: {
		key: 'non_sponsored',
		label: 'Company Non Sponsored',
		description: 'Company is non-sponsored',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	ls_impact_rating: {
		key: 'ls_impact_rating',
		label: 'LS Impact Rating',
		description:
			'TBD - rating given to the company based on how well it fits our impact framework',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	ls_board_seat: {
		key: 'ls_board_seat',
		label: 'LS Board Seat',
		description: 'LS has a board seat',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	ls_board_observation: {
		key: 'ls_board_observation',
		label: 'LS Board Observation',
		description: 'LS has a board observation rights',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	ls_risk_rating: {
		key: 'ls_risk_rating',
		label: 'LS Risk Rating',
		description: 'LS internal risk rating for the company (current period) (1-6)',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	third_party_mark: {
		key: 'third_party_mark',
		label: 'Third Party Mark',
		description: 'Mark from 3rd part valuation provider',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	non_accrual_status: {
		key: 'non_accrual_status',
		label: 'Non-Accrual Status',
		description: 'Company is on "non-accrual"',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	participating_impact_alliance: {
		key: 'participating_impact_alliance',
		label: 'Participating Impact Alliance',
		description: 'Company has an impact certificate for this period',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
};

const ETHICS_FIELDS = {
	report_type: {
		key: 'report_type',
		label: 'Report Type',
		description:
			'Whistleblower Report: Reports filed externally<br/><br/>Internal Complaint: Reports filed internally',
	},
	primary_issue: {
		key: 'primary_issue',
		label: 'Primary Issue',
		description:
			'The type of whistleblower report as recorded in your documentation. Examples include, but are not limited to: Conflict of interest; Harassment; Violation of Laws or Standards',
	},
	case_status: {
		key: 'case_status',
		label: 'Case Status',
		description:
			'The status of the whistleblower report, as included in your documentation. Examples include, but are not limited to: Unreviewed; In Review; Closed',
	},
	primary_case_outcome: {
		key: 'primary_case_outcome',
		label: 'Primary Case Outcome',
		description:
			'Outcome of Whistleblower Report, as recorded in your documentation. Examples include, but are not limited to: Unsubstantiated; Substantiated; Referred',
	},
};

const CYBERSECURITY_FIELDS = {
	department: {
		...FIELDS['department'],
		label: 'Department affected',
	},
	incident_type: {
		key: 'incident_type',
		label: 'Incident Type',
	},
	level_of_severity: {
		key: 'level_of_severity',
		label: 'Level of Severity',
	},
	financial_impact: {
		key: 'financial_impact',
		label: 'Financial Impact',
		description:
			'The financial impact of the cybersecurity incident, in units of "Currency" (if known). If the financial impact is 0, report 0. If the financial impact is unknown, leave blank',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
};

const HOUSING_FIELDS = {
	area: {
		...LOCATION_FIELDS['area'],
		label: 'Area of the unit (sqft)',
	},
	unit_new: {
		key: 'unit_new',
		label: 'Is the unit new in this reporting period?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	unit_proximate: {
		key: 'unit_proximate',
		label: 'Is the unit proximate to mass transit, bike lanes, and/or micro-transity?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	unit_affordability: {
		key: 'unit_affordability',
		label:
			'Is this a unit with affordability regulated by deed restriction or government agreement?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	unit_income: {
		key: 'unit_income',
		label: 'Is this an income-restricted unit?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	deed_restriction: {
		key: 'deed_restriction',
		label: 'Deed restriction end date',
		description: 'When is the unit no longer required to be rent controlled?',
		validators: [
			{
				validate: 'regex_matches',
				regex: DATE_REGEX,
				error: DATE_ERROR,
			},
		],
	},
	rented: {
		key: 'rented',
		label: 'Rented',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	rent: {
		key: 'rent',
		label: 'Rent ($)',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	area_common: {
		key: 'area_common',
		label: 'Area of common/open space (sqft)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	walkscore: {
		key: 'walkscore',
		label: 'Walkscore',
		description: 'Walkscore (from www.walkscore.com)',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	unit_improvements: {
		key: 'unit_improvements',
		label: 'Improvements',
		description:
			'Were any of the following improvements made to the unit or included during construction? Low flow toilets, upgrade appliances for efficiency, improved insulation, window replacements, LED or CFL bulbs, reduced phantom power',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	renovation_amount: {
		key: 'renovation_amount',
		label: 'Total amount invested in renovation and rehabilitation ($)',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
	renovation_durability: {
		key: 'renovation_durability',
		label: 'Did the renovations on this home improve its durability?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	renovation_footprint: {
		key: 'renovation_footprint',
		label: 'Did the renovations on this home improve its environmental footprint?',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	renovation_livability: {
		key: 'renovation_livability',
		label: 'Did the renovations on this home improve its livability?',
		description: 'I.e. repairs to envelope, electrical, plumbing, HVAC, HWH, insulation',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	repairs: {
		key: 'repairs',
		label: "Were there repairs done on the home's envelope?",
		description: 'I.e. the foundations, floors, walls, roofs, windows, and doors',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	repairs_electrical: {
		key: 'repairs_electrical',
		label: "Were there repairs done on the home's electrical?",
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	repairs_plumbing: {
		key: 'repairs_plumbing',
		label: "Were there repairs done on the home's plumbing?",
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	repairs_hvac: {
		key: 'repairs_hvac',
		label:
			"Were there repairs done on the home's HVAC (heating, ventilation, and air conditioning)?",
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	repairs_hwh: {
		key: 'repairs_hwh',
		label: "Were there repairs done on the home's HWH (hot water heater)?",
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	repairs_insulation: {
		key: 'repairs_insulation',
		label: "Were there repairs done on the home's insulation?",
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	bedrooms: {
		key: 'bedrooms',
		label: 'Number of bedrooms',
		validators: [
			{
				validate: 'regex_matches',
				regex: INTEGER_REGEX,
				error: INTEGER_ERROR,
			},
		],
	},
	bathrooms: {
		key: 'bathrooms',
		label: 'Number of bathrooms',
		validators: [
			{
				validate: 'regex_matches',
				regex: FLOAT_REGEX,
				error: FLOAT_ERROR,
			},
		],
	},
	rental_assistance: {
		key: 'rental_assistance',
		label: 'Rental assistance',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	renter_transitioned: {
		key: 'renter_transitioned',
		label: 'Renter transitioned to home ownership in reporting period',
		type: 'select',
		options: [
			{
				label: 'Yes',
				value: 'Yes',
			},
			{
				label: 'No',
				value: 'No',
			},
			{
				label: 'Unspecified',
				value: 'Unspecified',
			},
		],
	},
	household_income: {
		key: 'household_income',
		label: 'Total household income of residents',
		validators: [
			{
				validate: 'regex_matches',
				regex: MONEY_REGEX,
				error: MONEY_ERROR,
			},
		],
	},
};

const MINI_MODEL = [
	FIELDS['company'],
	FIELDS['currency'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['internal_or_promotion'],
	FIELDS['country_address'],
	FIELDS['address'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['disabled'],
	FIELDS['military'],
	FIELDS['eligible_retirement'],
	FIELDS['retirement'],
	FIELDS['eligible_leave'],
	FIELDS['leave'],
	FIELDS['eligible_bonus'],
	FIELDS['bonus'],
	FIELDS['eligible_training'],
	FIELDS['training'],
	FIELDS['eligible_wellness'],
	FIELDS['wellness'],
	FIELDS['eligible_education'],
	FIELDS['education'],
];

const NMSC = [
	FIELDS['company'],
	FIELDS['currency'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['internal_or_promotion'],
	FIELDS['country_address'],
	FIELDS['address'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['job_title'],
	FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['minimum_education'],
	FIELDS['disabled'],
	FIELDS['military'],
	FIELDS['health_plan'],
	FIELDS['retirement'],
	FIELDS['on_leave'],
];

const MOSAIC = [
	FIELDS['company'],
	FIELDS['currency'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['country_address'],
	FIELDS['address'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['disabled'],
	FIELDS['military'],
	FIELDS['health_plan'],
	FIELDS['retirement'],
	FIELDS['eligible_stock'],
	FIELDS['stock'],
	FIELDS['on_leave'],
	FIELDS['esop_entry_date'],
	FIELDS['esop_shares_number'],
	FIELDS['esop_shares_value'],
];

const PHAROS = [
	FIELDS['company'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['disabled'],
	FIELDS['military'],
];

const FLEETPRIDE = [
	FIELDS['company'],
	FIELDS['currency'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['internal_or_promotion'],
	FIELDS['country_address'],
	FIELDS['address'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	FIELDS['job_classification'],
	FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['indigenous_peoples'],
	FIELDS['disabled'],
	FIELDS['military'],
	FIELDS['health_plan'],
	FIELDS['retirement'],
	FIELDS['on_leave'],
];

const REYNOLDA = [
	FIELDS['company'],
	FIELDS['currency'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['internal_or_promotion'],
	FIELDS['country_address'],
	FIELDS['address'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	FIELDS['job_classification'],
	FIELDS['department'],
	FIELDS['shift'],
	FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['disabled'],
	FIELDS['military'],
	FIELDS['health_plan'],
	FIELDS['retirement'],
	FIELDS['on_leave'],
];

const LAFAYETTE_SQUARE = [
	FIELDS['company'],
	FIELDS['id'],
	FIELDS['first_name'],
	FIELDS['last_name'],
	FIELDS['birth'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['disabled'],
	FIELDS['military'],
	FIELDS['health_plan'],
	FIELDS['retirement'],
	FIELDS['on_leave'],
];

const AMERICAN_SECURITIES = [
	FIELDS['company'],
	FIELDS['currency'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['internal_or_promotion'],
	FIELDS['country_address'],
	FIELDS['address'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	FIELDS['job_classification'],
	C_SUITE_FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['indigenous_peoples'],
	FIELDS['disabled'],
	FIELDS['military'],
	FIELDS['health_plan'],
	FIELDS['retirement'],
	FIELDS['on_leave'],
	FIELDS['union'],
];

const WYNNCHURCH = [
	FIELDS['company'],
	FIELDS['currency'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	C_SUITE_FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
];

const INVESTMENT_PARTNERS_3Q = [
	FIELDS['company'],
	FIELDS['currency'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['country_address'],
	FIELDS['address'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	C_SUITE_FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['disabled'],
	FIELDS['military'],
];

const ST_CLOUD_CAPITAL = [
	FIELDS['eeo_job_category'],
	FIELDS['company'],
	FIELDS['id'],
	FIELDS['first_name'],
	FIELDS['last_name'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['termination_type'],
	FIELDS['termination_reason'],
	FIELDS['location_name'],
	FIELDS['address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['salary'],
	FIELDS['hourly_rate'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['disabled'],
	FIELDS['military'],
	FIELDS['retirement'],
	FIELDS['eligible_stock'],
	FIELDS['stock'],
	FIELDS['esop_entry_date'],
	FIELDS['esop_shares_number'],
	FIELDS['esop_shares_value'],
];

const BASE_ESG = [
	FIELDS['company'],
	FIELDS['id'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['country_address'],
	FIELDS['address'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['hours_worked'],
	FIELDS['job_title'],
	FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['disabled'],
	FIELDS['military'],
];

const OTHERS = [
	FIELDS['company'],
	FIELDS['currency'],
	FIELDS['id'],
	FIELDS['first_name'],
	FIELDS['last_name'],
	FIELDS['birth'],
	FIELDS['full_time'],
	FIELDS['type'],
	FIELDS['hire_date'],
	FIELDS['termination_date'],
	FIELDS['location_name'],
	FIELDS['internal_or_promotion'],
	FIELDS['country_address'],
	FIELDS['address'],
	FIELDS['country_home_address'],
	FIELDS['home_address'],
	FIELDS['earnings'],
	FIELDS['hourly_rate'],
	FIELDS['salary'],
	FIELDS['hours_worked'],
	FIELDS['payment_type'],
	FIELDS['job_title'],
	FIELDS['job_classification'],
	FIELDS['department'],
	FIELDS['shift'],
	FIELDS['management'],
	FIELDS['gender'],
	FIELDS['ethnicity'],
	FIELDS['race'],
	FIELDS['indigenous_peoples'],
	FIELDS['marital_status'],
	FIELDS['household_size'],
	FIELDS['number_of_dependents'],
	FIELDS['minimum_education'],
	FIELDS['disabled'],
	FIELDS['military'],
	FIELDS['health_plan'],
	FIELDS['health_plan_tier'],
	FIELDS['retirement'],
	FIELDS['hours_flag'],
	FIELDS['on_leave'],
];

const LOCATIONS_PHAROS = [
	FIELDS['company'],
	FIELDS['location_name'],
	PHAROS_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['headcount'],
];

const LOCATIONS_FLEETPRIDE = [
	LOCATION_FIELDS['date'],
	FIELDS['currency'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['area'],
	LOCATION_FIELDS['unit_of_area'],
	LOCATION_FIELDS['cyber_security_incidents'],
	LOCATION_FIELDS['whistleblower_instances'],
	LOCATION_FIELDS['iir_rate'],
	LOCATION_FIELDS['dart_rate'],
	LOCATION_FIELDS['total_incidents'],
	LOCATION_FIELDS['exposure_hours'],
	LOCATION_FIELDS['injury_frequency_rate'],
	LOCATION_FIELDS['total_first_aids'],
	LOCATION_FIELDS['first_aid'],
	LOCATION_FIELDS['serious_at_fault'],
	LOCATION_FIELDS['minor_at_fault'],
	LOCATION_FIELDS['radiation_incidents'],
	LOCATION_FIELDS['electricity_usage'],
	LOCATION_FIELDS['monthly_electricity_cost'],
	LOCATION_FIELDS['water_usage'],
	LOCATION_FIELDS['unit_water_usage'],
	LOCATION_FIELDS['monthly_water_cost'],
	LOCATION_FIELDS['natural_gas'],
	LOCATION_FIELDS['unit_natural_gas'],
	LOCATION_FIELDS['monthly_gas_cost'],
	LOCATION_FIELDS['total_waste'],
	LOCATION_FIELDS['unit_total_waste'],
	LOCATION_FIELDS['monthly_waste_cost'],
	LOCATION_FIELDS['waste_landfilled'],
	LOCATION_FIELDS['waste_recycled'],
	LOCATION_FIELDS['waste_composted'],
	LOCATION_FIELDS['hazardous_waste'],
	LOCATION_FIELDS['monthly_sales'],
	LOCATION_FIELDS['diesel_vehicles'],
	LOCATION_FIELDS['diesel_distance'],
	LOCATION_FIELDS['petrol_vehicles'],
	LOCATION_FIELDS['petrol_distance'],
	LOCATION_FIELDS['hybrid_vehicles'],
	LOCATION_FIELDS['hybrid_distance'],
	LOCATION_FIELDS['electric_vehicles'],
	LOCATION_FIELDS['electric_distance'],
	LOCATION_FIELDS['plane_distance'],
	LOCATION_FIELDS['train_distance'],
	LOCATION_FIELDS['car_distance'],
	LOCATION_FIELDS['unit_of_distance'],
];

const LOCATIONS_REYNOLDA = [
	LOCATION_FIELDS['date'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['headcount'],
];

const LOCATIONS_LAFAYETTE_SQUARE = [
	LOCATION_FIELDS['date'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['headcount'],
	LOCATION_FIELDS['iir_rate'],
	LOCATION_FIELDS['dart_rate'],
];

const LOCATIONS_AMERICAN_SECURITIES = [
	LOCATION_FIELDS['date'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['headcount'],
];

const LOCATIONS_WYNNCHURCH = [
	LOCATION_FIELDS['date'],
	FIELDS['currency'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_use'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['area'],
	LOCATION_FIELDS['unit_of_area'],
	LOCATION_FIELDS['days_away'],
	LOCATION_FIELDS['cases_resulting'],
	LOCATION_FIELDS['cyber_security_incidents'],
	LOCATION_FIELDS['whistleblower_instances'],
	LOCATION_FIELDS['electricity_usage'],
	LOCATION_FIELDS['monthly_electricity_cost'],
	LOCATION_FIELDS['renewable_energy'],
	LOCATION_FIELDS['water_usage'],
	LOCATION_FIELDS['unit_water_usage'],
	LOCATION_FIELDS['monthly_water_cost'],
	LOCATION_FIELDS['natural_gas'],
	LOCATION_FIELDS['unit_natural_gas'],
	LOCATION_FIELDS['monthly_gas_cost'],
	LOCATION_FIELDS['total_waste'],
	LOCATION_FIELDS['unit_total_waste'],
	LOCATION_FIELDS['monthly_waste_cost'],
	LOCATION_FIELDS['recordable_injuries'],
	LOCATION_FIELDS['total_fatalities'],
];

const LOCATIONS_BASE_ESG = [
	LOCATION_FIELDS['date'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['location_address'],
	BASE_ESG_FIELDS['area'],
	LOCATION_FIELDS['days_away'],
	LOCATION_FIELDS['recordable_injuries'],
	LOCATION_FIELDS['cyber_security_incidents'],
	LOCATION_FIELDS['whistleblower_instances'],
	LOCATION_FIELDS['total_fatalities'],
	LOCATION_FIELDS['electricity_usage'],
	LOCATION_FIELDS['monthly_electricity_cost'],
	LOCATION_FIELDS['renewable_energy'],
	BASE_ESG_FIELDS['water_usage'],
	LOCATION_FIELDS['monthly_water_cost'],
	BASE_ESG_FIELDS['natural_gas'],
	LOCATION_FIELDS['monthly_gas_cost'],
	BASE_ESG_FIELDS['total_waste'],
	LOCATION_FIELDS['monthly_waste_cost'],
	LOCATION_FIELDS['monthly_sales'],
	BASE_ESG_FIELDS['plane_distance'],
	BASE_ESG_FIELDS['train_distance'],
	BASE_ESG_FIELDS['car_distance'],
];

const LOCATIONS_OTHERS = [
	LOCATION_FIELDS['date'],
	FIELDS['currency'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['area'],
	LOCATION_FIELDS['unit_of_area'],
	LOCATION_FIELDS['headcount'],
	LOCATION_FIELDS['cases_resulting'],
	LOCATION_FIELDS['cyber_security_incidents'],
	LOCATION_FIELDS['whistleblower_instances'],
	LOCATION_FIELDS['iir_rate'],
	LOCATION_FIELDS['dart_rate'],
	LOCATION_FIELDS['recordable_incidents'],
	LOCATION_FIELDS['total_incidents'],
	LOCATION_FIELDS['exposure_hours'],
	LOCATION_FIELDS['injury_frequency_rate'],
	LOCATION_FIELDS['total_first_aids'],
	LOCATION_FIELDS['first_aid'],
	LOCATION_FIELDS['serious_at_fault'],
	LOCATION_FIELDS['minor_at_fault'],
	LOCATION_FIELDS['radiation_incidents'],
	LOCATION_FIELDS['electricity_usage'],
	LOCATION_FIELDS['monthly_electricity_cost'],
	LOCATION_FIELDS['water_usage'],
	LOCATION_FIELDS['unit_water_usage'],
	LOCATION_FIELDS['monthly_water_cost'],
	LOCATION_FIELDS['natural_gas'],
	LOCATION_FIELDS['unit_natural_gas'],
	LOCATION_FIELDS['monthly_gas_cost'],
	LOCATION_FIELDS['total_waste'],
	LOCATION_FIELDS['unit_total_waste'],
	LOCATION_FIELDS['monthly_waste_cost'],
	LOCATION_FIELDS['waste_landfilled'],
	LOCATION_FIELDS['waste_recycled'],
	LOCATION_FIELDS['waste_composted'],
	LOCATION_FIELDS['hazardous_waste'],
	LOCATION_FIELDS['monthly_sales'],
	LOCATION_FIELDS['diesel_vehicles'],
	LOCATION_FIELDS['diesel_distance'],
	LOCATION_FIELDS['petrol_vehicles'],
	LOCATION_FIELDS['petrol_distance'],
	LOCATION_FIELDS['hybrid_vehicles'],
	LOCATION_FIELDS['hybrid_distance'],
	LOCATION_FIELDS['electric_vehicles'],
	LOCATION_FIELDS['electric_distance'],
	LOCATION_FIELDS['plane_distance'],
	LOCATION_FIELDS['train_distance'],
	LOCATION_FIELDS['car_distance'],
	LOCATION_FIELDS['unit_of_distance'],
	FIELDS['location_id'],
	LOCATION_FIELDS['location_type_id'],
	LOCATION_FIELDS['recordable_injuries'],
	LOCATION_FIELDS['ut_gas_ccf'],
	LOCATION_FIELDS['ut_gas'],
	LOCATION_FIELDS['percent_renewable'],
	LOCATION_FIELDS['hazardous_waste_disposal'],
	LOCATION_FIELDS['total_steel'],
	LOCATION_FIELDS['total_steel_non_recycled'],
	LOCATION_FIELDS['total_steel_recycled'],
	LOCATION_FIELDS['zinc_non_recycled'],
	LOCATION_FIELDS['recycled_materials'],
	LOCATION_FIELDS['non_recycled_materials'],
	LOCATION_FIELDS['total_scrap'],
	LOCATION_FIELDS['revenue_from_scrap'],
	LOCATION_FIELDS['lease_payment'],
	LOCATION_FIELDS['vehicle_costs'],
	LOCATION_FIELDS['parking_costs'],
	LOCATION_FIELDS['employees_work_home'],
	LOCATION_FIELDS['work_home_days'],
	LOCATION_FIELDS['employees_public_transport'],
	LOCATION_FIELDS['mileage_cost'],
	LOCATION_FIELDS['business_travel'],
];

const OPPORTUNITIES_LAFAYETTE_SQUARE = [
	FIELDS['company'],
	COMPANY_FIELDS['company_description'],
	COMPANY_FIELDS['company_founding_date'],
	COMPANY_FIELDS['investment_amount'],
	COMPANY_FIELDS['type_of_capital'],
	COMPANY_FIELDS['gross_revenue'],
	COMPANY_FIELDS['ebitda'],
	COMPANY_FIELDS['net_income'],
	COMPANY_FIELDS['total_assets'],
	COMPANY_FIELDS['cash_flow'],
	COMPANY_FIELDS['investment_date'],
	COMPANY_FIELDS['headcount_entry'],
	COMPANY_FIELDS['exit_date'],
	COMPANY_FIELDS['naics_code'],
	COMPANY_FIELDS['industry'],
	COMPANY_FIELDS['percent_ownership'],
	COMPANY_FIELDS['industry_benchmarking'],
	COMPANY_FIELDS['primary_building_use'],
	COMPANY_FIELDS['total_area'],
	COMPANY_FIELDS['number_employees'],
	COMPANY_FIELDS['number_fleet_vehicles'],
	COMPANY_FIELDS['union_employees'],
	COMPANY_FIELDS['revenue_insurance'],
	COMPANY_FIELDS['revenue_cash'],
	COMPANY_FIELDS['revenue_medicare'],
	COMPANY_FIELDS['revenue_medicaid'],
	COMPANY_FIELDS['revenue_medicare_advantage'],
	COMPANY_FIELDS['revenue_tricare'],
	COMPANY_FIELDS['revenue_other'],
	COMPANY_FIELDS['company_logo_url'],
	COMPANY_FIELDS['ma_hires'],
	COMPANY_FIELDS['ma_terminations'],
	COMPANY_FIELDS['minority_owned'],
	COMPANY_FIELDS['b_corp'],
	COMPANY_FIELDS['underserved_area'],
	COMPANY_FIELDS['significant_employer'],
	COMPANY_FIELDS['non_sponsored'],
	COMPANY_FIELDS['bdc_empire'],
	COMPANY_FIELDS['bdc_cascade'],
	COMPANY_FIELDS['bdc_southeast'],
	COMPANY_FIELDS['bdc_gulf'],
	COMPANY_FIELDS['bdc_four_corners'],
	COMPANY_FIELDS['bdc_northeast'],
	COMPANY_FIELDS['bdc_mid_atlantic'],
	COMPANY_FIELDS['bdc_plains'],
	COMPANY_FIELDS['bdc_great_lakes'],
	COMPANY_FIELDS['bdc_far_west'],
	FIELDS['ls_id'],
	COMPANY_FIELDS['ls_sec_id'],
	FIELDS['location_id'],
	COMPANY_FIELDS['parent_id'],
	COMPANY_FIELDS['parent_name'],
	COMPANY_FIELDS['ls_impact_rating'],
	COMPANY_FIELDS['ls_board_seat'],
	COMPANY_FIELDS['ls_board_observation'],
	COMPANY_FIELDS['ls_risk_rating'],
	COMPANY_FIELDS['third_party_mark'],
	COMPANY_FIELDS['non_accrual_status'],
	COMPANY_FIELDS['participating_impact_alliance'],
];

const OPPORTUNITIES_OTHERS = [
	FIELDS['company'],
	COMPANY_FIELDS['company_description'],
	COMPANY_FIELDS['company_founding_date'],
	COMPANY_FIELDS['investment_amount'],
	COMPANY_FIELDS['type_of_capital'],
	COMPANY_FIELDS['gross_revenue'],
	COMPANY_FIELDS['ebitda'],
	COMPANY_FIELDS['net_income'],
	COMPANY_FIELDS['total_assets'],
	COMPANY_FIELDS['cash_flow'],
	COMPANY_FIELDS['investment_date'],
	COMPANY_FIELDS['headcount_entry'],
	COMPANY_FIELDS['exit_date'],
	COMPANY_FIELDS['naics_code'],
	COMPANY_FIELDS['industry'],
	COMPANY_FIELDS['percent_ownership'],
	COMPANY_FIELDS['industry_benchmarking'],
	COMPANY_FIELDS['primary_building_use'],
	COMPANY_FIELDS['total_area'],
	COMPANY_FIELDS['number_employees'],
	COMPANY_FIELDS['number_fleet_vehicles'],
	COMPANY_FIELDS['union_employees'],
	COMPANY_FIELDS['revenue_insurance'],
	COMPANY_FIELDS['revenue_cash'],
	COMPANY_FIELDS['revenue_medicare'],
	COMPANY_FIELDS['revenue_medicaid'],
	COMPANY_FIELDS['revenue_medicare_advantage'],
	COMPANY_FIELDS['revenue_tricare'],
	COMPANY_FIELDS['revenue_other'],
	COMPANY_FIELDS['company_logo_url'],
	COMPANY_FIELDS['ma_hires'],
	COMPANY_FIELDS['ma_terminations'],
	COMPANY_FIELDS['minority_owned'],
	COMPANY_FIELDS['b_corp'],
	COMPANY_FIELDS['underserved_area'],
	COMPANY_FIELDS['significant_employer'],
	COMPANY_FIELDS['non_sponsored'],
];

const ETHICS = [
	LOCATION_FIELDS['date'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['whistleblower_instances'],
	ETHICS_FIELDS['report_type'],
	ETHICS_FIELDS['primary_issue'],
	ETHICS_FIELDS['case_status'],
	ETHICS_FIELDS['primary_case_outcome'],
];

const SAFETY = [
	LOCATION_FIELDS['date'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['cases_resulting'],
	LOCATION_FIELDS['total_fatalities'],
	LOCATION_FIELDS['iir_rate'],
	LOCATION_FIELDS['dart_rate'],
	LOCATION_FIELDS['recordable_injuries'],
	LOCATION_FIELDS['days_away'],
	LOCATION_FIELDS['recordable_incidents'],
	LOCATION_FIELDS['exposure_hours'],
	LOCATION_FIELDS['injury_frequency_rate'],
	LOCATION_FIELDS['total_first_aids'],
	LOCATION_FIELDS['first_aid'],
	LOCATION_FIELDS['serious_at_fault'],
	LOCATION_FIELDS['minor_at_fault'],
	LOCATION_FIELDS['radiation_incidents'],
];

const RESOURCES = [
	LOCATION_FIELDS['date'],
	FIELDS['currency'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_use'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['state'],
	LOCATION_FIELDS['area'],
	LOCATION_FIELDS['unit_of_area'],
	LOCATION_FIELDS['electricity_usage'],
	LOCATION_FIELDS['monthly_electricity_cost'],
	LOCATION_FIELDS['electricity_emissions'],
	LOCATION_FIELDS['owned_leased'],
	LOCATION_FIELDS['water_usage'],
	LOCATION_FIELDS['unit_water_usage'],
	LOCATION_FIELDS['monthly_water_cost'],
	LOCATION_FIELDS['natural_gas'],
	LOCATION_FIELDS['unit_natural_gas'],
	LOCATION_FIELDS['monthly_gas_cost'],
	LOCATION_FIELDS['steam'],
	LOCATION_FIELDS['unit_steam'],
	LOCATION_FIELDS['steam_cost'],
	LOCATION_FIELDS['steam_emissions'],
	LOCATION_FIELDS['renewable_energy'],
	LOCATION_FIELDS['total_waste'],
	LOCATION_FIELDS['unit_total_waste'],
	LOCATION_FIELDS['monthly_waste_cost'],
	LOCATION_FIELDS['waste_landfilled'],
	LOCATION_FIELDS['waste_recycled'],
	LOCATION_FIELDS['waste_composted'],
	LOCATION_FIELDS['hazardous_waste'],
	LOCATION_FIELDS['monthly_sales'],
	LOCATION_FIELDS['product_manufactured'],
	LOCATION_FIELDS['unit_product_manufactured'],
];

const BUSINESS_TRAVEL = [
	FIELDS['company'],
	LOCATION_FIELDS['date'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['plane_distance'],
	LOCATION_FIELDS['train_distance'],
	LOCATION_FIELDS['car_distance'],
	LOCATION_FIELDS['unit_of_distance'],
];

const CYBERSECURITY = [
	LOCATION_FIELDS['date'],
	FIELDS['currency'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['cyber_security_incidents'],
	CYBERSECURITY_FIELDS['department'],
	CYBERSECURITY_FIELDS['incident_type'],
	CYBERSECURITY_FIELDS['level_of_severity'],
	CYBERSECURITY_FIELDS['financial_impact'],
];

const MILES = [
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['diesel_vehicles'],
	LOCATION_FIELDS['diesel_distance'],
	LOCATION_FIELDS['petrol_vehicles'],
	LOCATION_FIELDS['petrol_distance'],
	LOCATION_FIELDS['hybrid_vehicles'],
	LOCATION_FIELDS['hybrid_distance'],
	LOCATION_FIELDS['electric_vehicles'],
	LOCATION_FIELDS['electric_distance'],
	LOCATION_FIELDS['unit_of_distance'],
];

const FUEL = [
	FIELDS['currency'],
	FIELDS['company'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['state'],
	LOCATION_FIELDS['date_purchase'],
	LOCATION_FIELDS['fuel'],
	LOCATION_FIELDS['unit_fuel'],
	LOCATION_FIELDS['fuel_cost'],
	LOCATION_FIELDS['fuel_type'],
	LOCATION_FIELDS['stationary_flag'],
];

const FUGITIVE_EMISSIONS = [
	FIELDS['company'],
	LOCATION_FIELDS['date'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['ghg_type'],
	LOCATION_FIELDS['ghg_quantity'],
	LOCATION_FIELDS['unit_weight'],
];

const PROCESS_EMISSIONS = [
	FIELDS['company'],
	LOCATION_FIELDS['date'],
	FIELDS['location_name'],
	LOCATION_FIELDS['location_type'],
	LOCATION_FIELDS['location_address'],
	LOCATION_FIELDS['country_location_address'],
	LOCATION_FIELDS['process_emissions'],
];

const HOUSING_MSQUARED = [
	LOCATION_FIELDS['date'],
	LOCATION_FIELDS['location_address'],
	HOUSING_FIELDS['unit_new'],
	HOUSING_FIELDS['unit_proximate'],
	HOUSING_FIELDS['unit_affordability'],
	HOUSING_FIELDS['unit_income'],
	HOUSING_FIELDS['deed_restriction'],
	HOUSING_FIELDS['rent'],
	HOUSING_FIELDS['area'],
	HOUSING_FIELDS['area_common'],
	HOUSING_FIELDS['walkscore'],
	HOUSING_FIELDS['unit_improvements'],
];

const HOUSING_CENTER_CREEK = [
	LOCATION_FIELDS['date'],
	LOCATION_FIELDS['location_address'],
	HOUSING_FIELDS['rented'],
	HOUSING_FIELDS['renovation_amount'],
	HOUSING_FIELDS['renovation_durability'],
	HOUSING_FIELDS['renovation_footprint'],
	HOUSING_FIELDS['renovation_livability'],
	HOUSING_FIELDS['repairs'],
	HOUSING_FIELDS['repairs_electrical'],
	HOUSING_FIELDS['repairs_plumbing'],
	HOUSING_FIELDS['repairs_hvac'],
	HOUSING_FIELDS['repairs_hwh'],
	HOUSING_FIELDS['repairs_insulation'],
	HOUSING_FIELDS['bedrooms'],
	HOUSING_FIELDS['bathrooms'],
	HOUSING_FIELDS['area'],
	HOUSING_FIELDS['rent'],
	HOUSING_FIELDS['rental_assistance'],
	HOUSING_FIELDS['renter_transitioned'],
	HOUSING_FIELDS['household_income'],
];

export default function (company, surveyName) {
	let fields;
	const { displayName, investor, countries, baseEsg } = company;
	switch (surveyName) {
		case 'Employee Data':
			switch (investor) {
				case 'HCAP':
					fields = MINI_MODEL;
					break;
				case 'NMSC':
					fields = NMSC;
					break;
				case 'Mosaic Capital Partners':
					fields = MOSAIC;
					break;
				case 'Pharos':
					fields = PHAROS;
					break;
				case 'FleetPride':
					fields = FLEETPRIDE;
					break;
				case 'Reynolda Equity Partners':
					fields = REYNOLDA;
					break;
				case 'Lafayette Square':
					fields = LAFAYETTE_SQUARE;
					break;
				case 'American Securities':
					fields = AMERICAN_SECURITIES;
					break;
				case 'Wynnchurch Capital':
					fields = WYNNCHURCH;
					break;
				case '3Q Investment Partners':
					fields = INVESTMENT_PARTNERS_3Q;
					break;
				case 'St. Cloud Capital':
					fields = ST_CLOUD_CAPITAL;
					break;
				default:
					fields = OTHERS;
			}
			if (baseEsg) {
				fields = BASE_ESG;
			}
			break;
		case 'Location Data':
			switch (investor) {
				case 'Pharos':
					fields = LOCATIONS_PHAROS;
					break;
				case 'FleetPride':
					fields = LOCATIONS_FLEETPRIDE;
					break;
				case 'Reynolda Equity Partners':
					fields = LOCATIONS_REYNOLDA;
					break;
				case 'Lafayette Square':
					fields = LOCATIONS_LAFAYETTE_SQUARE;
					break;
				case 'American Securities':
					fields = LOCATIONS_AMERICAN_SECURITIES;
					break;
				case 'Wynnchurch Capital':
					fields = LOCATIONS_WYNNCHURCH;
					break;
				default:
					fields = LOCATIONS_OTHERS;
			}
			if (baseEsg) {
				fields = LOCATIONS_BASE_ESG;
			}
			break;
		case 'Housing Data':
			switch (displayName) {
				case 'MSquared':
					fields = HOUSING_MSQUARED;
					break;
				default:
					fields = HOUSING_CENTER_CREEK;
			}
			break;
		case 'Opportunities Data':
			switch (investor) {
				case 'Lafayette Square':
					fields = OPPORTUNITIES_LAFAYETTE_SQUARE;
					break;
				default:
					fields = OPPORTUNITIES_OTHERS;
			}
			break;
		case 'Ethics and Compliance Data':
			fields = ETHICS;
			break;
		case 'Safety Data':
			fields = SAFETY;
			break;
		case 'Utilities and Resources Data':
			fields = RESOURCES;
			break;
		case 'Business Travel Data':
			fields = BUSINESS_TRAVEL;
			break;
		case 'Cybersecurity Data':
			fields = CYBERSECURITY;
			break;
		case 'Fleet Miles Data':
			fields = MILES;
			break;
		case 'Fleet Fuel Data':
			fields = FUEL;
			break;
		case 'Fugitive Emissions Data':
			fields = FUGITIVE_EMISSIONS;
			break;
		case 'Process Emissions Data':
			fields = PROCESS_EMISSIONS;
			break;
	}
	const flatfile = new FlatfileImporter(FLATFILE_KEY, {
		type: 'Survey',
		managed: true,
		fields: fields.map((field) => getField(field, countries)),
		// developers.flatfile.io/docs/styleguide
		styleOverrides: {
			borderRadius: '2px',
			primaryButtonColor: '#A94943',
			linkColor: '#A94943',
			linkAltColor: '#ffe3e0',
			primaryTextColor: '#50535b',
			secondaryTextColor: '#9daab6',
			errorColor: '#d0011b',
			successColor: '#A94943',
			warningColor: '#f6a623',
			borderColor: '#e8e8e8',
			fontFamily: 'Roboto,Adelle,aktiv-grotesk',
		},
	});

	flatfile.setCustomer({
		userId: '1', // Dummy value
	});

	const unit_keys = Object.keys(LOCATION_FIELDS).filter((key) => key.match(UNIT_REGEX));

	const encouraged = getEncouragedFields(investor, surveyName);

	flatfile.registerStepHook('review', ({ headers_matched }) => {
		const matchedKeys = headers_matched.map((v) => v.matched_key);

		// Add encouraged fields if not matched
		encouraged.forEach((e) => {
			const field = flatfile.options.fields.find((f) => f.key === e);
			if (field && !matchedKeys.includes(e)) {
				flatfile.addVirtualField(field);
			}
		});

		// Add unit field to review table if value is
		// matched but not unit (except for Base ESG)
		unit_keys.forEach((unit) => {
			const field = getUnitField(unit);
			if (
				!baseEsg &&
				!encouraged.includes(unit) &&
				!matchedKeys.includes(unit) &&
				matchedKeys.find((k) => k.match(field))
			) {
				flatfile.addVirtualField(LOCATION_FIELDS[unit]);
			}
		});

		// Add fields according to payment types
		headers_matched.forEach((v) => {
			if (v.matched_key === 'payment_type') {
				const values = Object.values(v.optionsMap);
				if (values.includes('Hourly') && !matchedKeys.includes('hourly_rate')) {
					flatfile.addVirtualField(FIELDS['hourly_rate']);
				}
				if (values.includes('Salary') && !matchedKeys.includes('salary')) {
					flatfile.addVirtualField(FIELDS['salary']);
				}
			}
		});

		return true;
	});

	flatfile.registerRecordHook((record) => {
		const out = {};

		// Add warning for encouraged fields
		encouraged.forEach((e) => {
			if (record.hasOwnProperty(e) && !record[e]) {
				out[e] = {
					info: [
						{
							message: getWarningMsg(e),
							level: 'warning',
						},
					],
				};
			}
		});

		// Require units for provided values
		unit_keys.forEach((unit) => {
			const field = getUnitField(unit);
			if (
				record.hasOwnProperty(unit) &&
				!record[unit] &&
				Object.keys(record).find((k) => k.match(field) && record[k])
			) {
				out[unit] = {
					info: [
						{
							message: 'Please inform the unit for the value provided',
							level: 'error',
						},
					],
				};
			}
		});

		// Add warnings according to payment types
		let key;
		const paymentType = record['payment_type'];
		if (paymentType === 'Hourly' && !record['hourly_rate']) {
			key = 'hourly_rate';
		} else if (paymentType === 'Salary' && !record['salary']) {
			key = 'salary';
		}
		if (key) {
			out[key] = {
				info: [
					{
						message: `This field is encouraged as the payment type chosen for this employee was "${paymentType}"`,
						level: 'warning',
					},
				],
			};
		}

		// Trim values
		Object.entries(record).forEach(([key, value], i) => {
			if (value && value !== value.trim()) {
				out[key] = {
					...out[key],
					value: value.trim(),
				};
			}
		});

		return out;
	});

	return flatfile;
}
