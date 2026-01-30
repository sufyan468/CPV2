import React, { ChangeEvent, useState } from 'react';
import Image from 'next/image';
import { Divider, Grid, Typography, Theme } from '@mui/material';
import { useDispatch } from 'react-redux';
import filterIcon from '@/assets/icons/filter.svg';
import { Filter } from './Filter';
import { Chip } from './Chip';
import { TreeView } from './TreeView';
import { FilterOptionsType, TreeNodeWithLevelType } from '@/utils/types';
import { RESET_CHIP_FILTER_VALUES, SET_CHIP_FILTER_VALUES } from '@/store/actions';

type FilterChipsPropsType = {
	loading?: boolean;
	selectedChip: string;
	chips: FilterOptionsType[];
	options: Record<string, any>;
	selectedValues: Record<string, any>;
	handleReset: (chip: string) => void;
	handleSearch?: (_arg: string) => void;
	handleSelectedChip: (chip: string) => void;
	handleChange: (selectedNodes: { [key: string]: string[] }) => void;
	selectedNodesWithObject?: TreeNodeWithLevelType[];
	setSelectedNodesWithObject?: React.Dispatch<
		React.SetStateAction<TreeNodeWithLevelType[]>
	>;
};

const styles = {
	filterHeader: {
		px: 3,
		bgcolor: '#fff',
		height: '58px',
		borderBottom: (theme: Theme) => `1px solid ${theme.borderColor.toolbar}`,
	},
	chip: {
		color: (theme: Theme) => theme.palette.text.secondary,
		backgroundColor: (theme: Theme) => theme.palette.common.white,
		borderColor: (theme: Theme) => theme.palette.text.secondary,
		height: '26px',
		'& .MuiChip-label': {
			padding: '5px 20px ',
			fontSize: '13px',
			fontWeight: 600,
			lineHeight: '15.6px',
		},
	},
	selectedOptionsChip: {
		color: '#FFF',
		backgroundColor: (theme: Theme) => theme.palette.primary.dark,
		borderColor: (theme: Theme) => theme.palette.text.secondary,
		height: '26px',
		'& .MuiChip-label': {
			padding: '5px 20px ',
			fontSize: '13px',
			fontWeight: 600,
			lineHeight: '15.6px',
		},
		'&&:hover': {
			color: (theme: Theme) => theme.palette.text.secondary,
			backgroundColor: (theme: Theme) => theme.palette.common.white,
		},
	},
};

export const FilterChips = ({
	chips = [],
	options,
	handleReset,
	selectedChip,
	handleChange,
	handleSearch,
	selectedValues,
	handleSelectedChip,
	loading,
	selectedNodesWithObject,
	setSelectedNodesWithObject,
}: FilterChipsPropsType) => {
	const dispatch = useDispatch();

	const [isOpen, setIsOpen] = useState<boolean>(false);
	const [anchorEl, setAnchorEl] = useState<null>(null);

	const handleClick = (event: React.SyntheticEvent<Element, Event>, chip: string) => {
		setIsOpen(true);
		setAnchorEl(event.currentTarget as any);
		handleSelectedChip(chip);
	};

	const handleClose = () => {
		setIsOpen(false);
		setAnchorEl(null);
	};

	const hasSelectedOptions = (chipId: string) => {
		const selectedOptions = selectedValues[chipId];
		return selectedOptions && selectedOptions.length > 0;
	};

	const handleFilterChange = (
		event: ChangeEvent<HTMLInputElement>,
		chip: string,
		selectedNodes?: string[],
		_node?: Record<string, any>,
		level?: string,
	) => {
		const { id, checked } = event.target;
		let selectedChipValues = {};
		if (chip === 'organization' || level === 'fund') {
			selectedChipValues = {
				...selectedValues,
				[chip]: [...(selectedNodes || [])],
			};
		}
		// This condition is specific to the fund level. It is used to filter chips on pages where we intend
		// to exclude the tree view that displays funds. These pages include Users, Files, etc.
		if (level === 'fund') {
			selectedChipValues = {
				...selectedChipValues,
				[level]: [...(selectedNodes || [])],
			};
		}
		if (chip !== 'organization' && level !== 'fund') {
			selectedChipValues = {
				...selectedValues,
				[chip]: checked
					? [...(selectedValues[chip] || []), id]
					: selectedValues[chip].filter((value: string) => value !== id),
			};
		}
		dispatch(SET_CHIP_FILTER_VALUES({ chips: selectedChipValues }));
		handleChange(selectedChipValues as { [key: string]: string[] });
	};

	const handleFilterReset = (chip: string) => {
		dispatch(RESET_CHIP_FILTER_VALUES({ chip }));
		handleReset(chip);
	};

	return (
		<Grid container alignItems="center" sx={styles.filterHeader} flexWrap="nowrap">
			<Grid item>
				<Grid container gap={'10px'} alignItems="center" flexWrap="nowrap">
					<Image src={filterIcon} alt="filter-icon" height={16} width={16} />
					<Typography
						color="textPrimary"
						fontSize="14px"
						fontWeight="600"
						lineHeight="16.8px"
					>
						Filters
					</Typography>
				</Grid>
			</Grid>
			<Divider
				orientation="vertical"
				flexItem
				sx={{ paddingX: '8px', marginY: '12px', borderColor: '#F1F7FA' }}
			/>
			<Grid item overflow={{ md: 'scroll', lg: 'auto', xl: 'auto' }}>
				<Grid container gap={1} paddingX={2} flexWrap="nowrap">
					{chips.map((chip) => {
						return (
							<Grid item key={chip.id}>
								<Chip
									customStyle={
										hasSelectedOptions(chip.id) ? styles.selectedOptionsChip : styles.chip
									}
									label={chip.name}
									handleClick={(event) => handleClick(event, chip.id)}
									variant="outlined"
								/>
							</Grid>
						);
					})}
					{selectedChip &&
						(chips.find((item) => item.id === selectedChip)?.isTreeView ? (
							<TreeView
								open={isOpen}
								loading={loading}
								chip={selectedChip}
								anchorEl={anchorEl}
								handleClose={handleClose}
								handleReset={handleFilterReset}
								handleChange={handleFilterChange}
								data={options[selectedChip]}
								selectedNodes={selectedValues[selectedChip]}
								searchField={
									chips.find((item) => item.id === selectedChip)?.isSearch ?? false
								}
								selectedNodesWithObject={selectedNodesWithObject}
								setSelectedNodesWithObject={setSelectedNodesWithObject}
							/>
						) : selectedChip ? (
							<Filter
								open={isOpen}
								loading={loading}
								chip={selectedChip}
								anchorEl={anchorEl}
								handleClose={handleClose}
								handleReset={handleFilterReset}
								handleSearch={handleSearch}
								handleChange={handleFilterChange}
								options={options[selectedChip]}
								selectedValues={selectedValues[selectedChip]}
								searchField={
									chips.find((item) => item.id === selectedChip)?.isSearch ?? false
								}
							/>
						) : null)}
				</Grid>
			</Grid>
		</Grid>
	);
};
