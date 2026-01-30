import { ObjectArrayType } from '@/utils/types';

const RACES = {
	BR: [
		'White - Branca',
		'Black - Preta',
		'Yellow - Amarela',
		'Brown - Parda',
		'Native Aboriginal - Indigena',
	],
	CA: [
		'White',
		'Chinese',
		'South Asian',
		'Black',
		'Filipino',
		'Latin American',
		'Southeast Asian',
		'Arab',
		'West Indian',
		'Japanese',
		'Korean',
		'Middle Eastern and North African',
	],
	GB: [
		'Asian or Asian British',
		'Black or Black British',
		'Chinese',
		'Mixed',
		'Middle Eastern and North African',
	],
	US: [
		'White alone',
		'Black or African-American alone',
		'American Indian or Alaskan Native',
		'Asian alone',
		'Hispanic or Latino',
		'Native Hawaiian or Pacific Islander alone',
		'Two or more races',
		'Some other race alone',
		'Middle Eastern and North African',
	],
} as ObjectArrayType;

export default RACES;
