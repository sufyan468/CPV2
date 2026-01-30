import { ArrayType } from '@/utils/types';

export const AREA_UNITS = [
	['sqft', 'Square feet'],
	['m2', 'Square meters'],
] as ArrayType[];

export const NATURAL_GAS_UNITS = [
	['dm3', 'Cubic decimeter'],
	['cf', 'Cubic feet'],
	['ccf', 'Hundred cubic feet'],
	['Mcf', 'Thousand cubic feet'],
	['MMcf', 'Million cubic feet'],
	['Bcf', 'Billion cubic feet'],
	['Tcf', 'Trillion cubic feet'],
	['m3', 'Cubic metre'],
	['Btu', 'British thermal units'],
	['MMBtu', 'Million British thermal units'],
	['kg', 'Kilograms'],
	['kWh', 'Kilowatt hour'],
	['MWh', 'Megawatt hour'],
	['thm', 'Therm'],
] as ArrayType[];

export const STEAM_UNITS = [
	['MWh', 'Megawatt hour'],
	['kWh', 'Kilowatt hour'],
	['MMBtu', 'Million British thermal units'],
] as ArrayType[];

export const VOLUME_UNITS = [
	['gal', 'Gallons'],
	['L', 'Liters'],
	['bbl', 'Barrels'],
	['Mb', 'Thousand barrels'],
	['MMb', 'Million barrels'],
	['m3', 'Cubic metre'],
] as ArrayType[];

export const FUEL_UNITS = [
	['gal', 'Gallons'],
	['L', 'Liters'],
] as ArrayType[];

export const WASTE_UNITS = [
	['tons', 'Tons'],
	['lbs', 'Pounds'],
	['kg', 'Kilograms'],
	['mt', 'Metric Tons'],
] as ArrayType[];

export const DISTANCE_UNITS = [
	['mi', 'Miles'],
	['km', 'Kilometers'],
] as ArrayType[];

export const WEIGHT_UNITS = [
	['lbs', 'Pounds'],
	['kg', 'Kilograms'],
] as ArrayType[];
