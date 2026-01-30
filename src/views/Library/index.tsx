import React, { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { Box, Grid, Typography } from '@mui/material';
import { debounce, isEmpty } from 'lodash';
import algoliasearch from 'algoliasearch';
import { LibraryCard } from './LibraryCard';
import { FilterChips, Loader, Pagination, SecondaryHeader, Switch } from '@/components';
import { useArticlesService } from '@/store/services/article.service';
import {
	ALGOLIA_API_KEY,
	ALGOLIA_APP_ID,
	ALGOLIA_ARTICLE_INDEX,
	PAGINATION_INITIAL_STATE,
} from '@/utils/constants';
import {
	ArticleType,
	PaginationMetaType,
	SelectOptionsType,
	LibraryFilterChipsType,
} from '@/utils/types';

const algoliaClient = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_API_KEY);
const articleIndex = algoliaClient.initIndex(ALGOLIA_ARTICLE_INDEX);

const styles = {
	loaderContainer: {
		height: '100%',
		width: '100%',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	},
};

const LIBRARY_FILTER_CHIPS = [
	{ id: 'authors', name: 'Author', isSearch: true },
	{ id: 'urls', name: 'Domain', isSearch: true },
	{ id: 'keywords', name: 'Topic', isSearch: true },
];

const Library = () => {
	const router = useRouter();
	const { query } = router;
	const [articles, setArticles] = useState<ArticleType[] | Record<string, any>[]>([]);
	const [articlesPaginationData, setArticlesPaginationData] =
		useState<PaginationMetaType>(PAGINATION_INITIAL_STATE as PaginationMetaType);
	const [isShowFavorite, setIsShowFavorite] = useState(false);
	const [filtersOptions, setFiltersOptions] = useState<{
		[key: string]: SelectOptionsType[];
	}>({
		authors: [],
		urls: [],
		keywords: [],
	});
	const [selectedChipFilterOptions, setSelectedChipFilterOptions] = useState<{
		[key: string]: SelectOptionsType[];
	}>({
		authors: [],
		urls: [],
		keywords: [],
	});
	const [selectedFilterChip, setSelectedFilterChip] = useState<string>('');
	const [selectedFilterValues, setSelectedFilterValues] = useState<{
		[key: string]: string[];
	}>({});
	const [searchText, setSearchText] = useState<string>('');
	const [isLoadingSearchArticles, setIsLoadingSearchArticles] = useState(false);
	const [isOptionsLoading, setIsOptionsLoading] = useState(false);
	const { getArticles, getArticleKeywords, isLoadingArticles } = useArticlesService();

	const getArticlesApiCall = useCallback(
		async (pageNumber: number = PAGINATION_INITIAL_STATE.page) => {
			const query: Record<string, any> = {
				summaryKeywords: selectedFilterValues.keywords,
				contentAuthor: selectedFilterValues.authors,
				summaryUrl: selectedFilterValues.urls,
			};
			query.showFavorites = isShowFavorite;
			query.page = pageNumber;
			const result = await getArticles(query);
			setArticles(result.data);
			setArticlesPaginationData(result.meta);
		},
		[
			getArticles,
			isShowFavorite,
			selectedFilterValues.authors,
			selectedFilterValues.keywords,
			selectedFilterValues.urls,
		],
	);

	const getArticlesKeywordsApiCall = useCallback(async () => {
		const result = await getArticleKeywords();
		setFiltersOptions({
			keywords: result.keywords,
			urls: result.urls,
			authors: result.authors,
		});
	}, [getArticleKeywords]);

	const searchArticlesCallback = useCallback(
		async (text: string, pageNumber: number = PAGINATION_INITIAL_STATE.page) => {
			if (text) {
				setIsLoadingSearchArticles(true);
				router.replace(router.pathname);
				setIsShowFavorite(false);
				const page = pageNumber - 1;
				const { hits, hitsPerPage, nbHits, nbPages } = await articleIndex.search(text, {
					page,
				});
				const paginationData = {
					page: page + 1,
					take: hitsPerPage,
					pageCount: nbPages,
					itemCount: nbHits,
					hasPreviousPage: page > 0,
					hasNextPage: page < nbPages - 1,
				};
				setArticles(hits);
				setArticlesPaginationData(paginationData);
				setIsLoadingSearchArticles(false);
			}
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[],
	);

	const debouncedSearchArticlesCallback = useMemo(() => {
		return debounce(searchArticlesCallback, 500);
	}, [searchArticlesCallback]);

	useEffect(() => {
		const filterChips: string[] = LIBRARY_FILTER_CHIPS.map(
			(chip: LibraryFilterChipsType) => chip.id,
		);
		const queryParams = Object.keys(query).reduce((acc: any, key: string) => {
			if (filterChips.includes(key)) {
				acc[key] = Array.isArray(query[key]) ? query[key] : [query[key]];
				return acc;
			}
		}, {});
		setSelectedFilterValues(queryParams);
	}, [query]);

	useEffect(() => {
		if (searchText) {
			debouncedSearchArticlesCallback(searchText);
		} else {
			getArticlesApiCall();
		}
		return () => {
			debouncedSearchArticlesCallback.cancel();
		};
	}, [getArticlesApiCall, searchText, debouncedSearchArticlesCallback]);

	useEffect(() => {
		getArticlesKeywordsApiCall();
	}, [getArticlesKeywordsApiCall]);

	const handleClickCard = (e: React.MouseEvent<HTMLElement>, articleId: string) => {
		e.preventDefault();
		e.stopPropagation();
		router.push(`library/details/${articleId}`);
	};

	const handleChangePagination = (_event: ChangeEvent<unknown>, page: number) => {
		if (searchText) {
			searchArticlesCallback(searchText, page);
		} else {
			getArticlesApiCall(page);
		}
	};

	const handleFiltersSelectedChip = (chip: string) => {
		setSelectedFilterChip(chip);
		setSelectedChipFilterOptions({
			...selectedChipFilterOptions,
			[chip]: filtersOptions[chip],
		});
	};

	const handleChangeFilters = (selectedValues: { [key: string]: string[] }) => {
		setSearchText('');
		const { keywords, authors, urls } = selectedValues;
		router.replace(
			`${router.pathname}?${
				authors?.length
					? `${authors.map((author) => `authors=${author}`).join('&')}&`
					: ''
			}${
				keywords?.length
					? `${keywords.map((keyword) => `keywords=${keyword}`).join('&')}&`
					: ''
			}${urls?.length ? urls.map((url) => `urls=${url}`).join('&') : ''}
			`,
		);
	};

	const handleSearchChange = async (value: string) => {
		setIsOptionsLoading(true);
		const filteredValues = value
			? filtersOptions[selectedFilterChip].filter(
					(option) => option.name?.toLowerCase().includes(value.toLowerCase()),
			  )
			: filtersOptions[selectedFilterChip];
		setSelectedChipFilterOptions({
			...selectedChipFilterOptions,
			[selectedFilterChip]: filteredValues,
		});
		const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
		await delay(1000);
		setIsOptionsLoading(false);
	};

	const handleResetFilters = (chip: string) => {
		const updatedFilterValues = { ...selectedFilterValues, [chip]: [] };
		handleChangeFilters(updatedFilterValues);
	};

	const handleClearFilters = () => {
		setSelectedFilterValues({});
		router.replace(router.pathname);
	};

	const handleClickChip = (
		e: React.SyntheticEvent<Element, Event>,
		keyword: string,
		type: string,
	) => {
		e.preventDefault();
		e.stopPropagation();
		const valueId = filtersOptions[type].find((option) => option.name === keyword)?.id;
		const isValueExist = selectedFilterValues[type]?.some((value) => value === keyword);
		if (!isValueExist) {
			const filterValues = {
				...selectedFilterValues,
				...(valueId && { [type]: [...(selectedFilterValues[type] || []), valueId] }),
			};
			handleChangeFilters(filterValues);
		}
	};

	return (
		<>
			<SecondaryHeader
				handleChangeSearch={(event: React.ChangeEvent<HTMLInputElement>) =>
					setSearchText(event.target.value)
				}
				searchPlaceholder="Search library..."
				searchText={searchText}
				showPrimaryBtn={false}
				showSearch={true}
				title="Library"
			/>
			<Grid container alignItems="center" bgcolor="#fff" pr={3}>
				<Grid item flex={1}>
					<FilterChips
						chips={LIBRARY_FILTER_CHIPS}
						loading={isOptionsLoading}
						selectedChip={selectedFilterChip}
						selectedValues={selectedFilterValues}
						handleChange={handleChangeFilters}
						handleReset={handleResetFilters}
						handleSearch={handleSearchChange}
						handleSelectedChip={handleFiltersSelectedChip}
						options={{ ...selectedChipFilterOptions }}
					/>
				</Grid>
				{!isEmpty(selectedFilterValues) && (
					<Grid
						sx={{ cursor: 'pointer' }}
						item
						pr={2}
						onClick={() => handleClearFilters()}
					>
						<Typography color={'text.primary'}>Clear Filters</Typography>
					</Grid>
				)}
				<Grid item>
					<Switch
						name="favorite"
						label="Favorite"
						checked={isShowFavorite}
						onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
							setSearchText('');
							setIsShowFavorite(event.target.checked);
						}}
					/>
				</Grid>
			</Grid>
			<Grid container wrap="nowrap" height="calc(100% - 210px)" px={3} pt={3}>
				<Grid container spacing={2} overflow="auto">
					{isLoadingArticles || isLoadingSearchArticles ? (
						<Box sx={styles.loaderContainer}>
							<Loader backdrop={false} />
						</Box>
					) : (
						articles.map((article, index) => (
							<Grid item key={`${index}`} xs={12} md={6} lg={3}>
								<LibraryCard
									article={article as ArticleType}
									showFavorite={!searchText}
									handleClickChip={handleClickChip}
									onClick={(e: React.MouseEvent<HTMLElement>) =>
										handleClickCard(e, article.id)
									}
								/>
							</Grid>
						))
					)}
				</Grid>
			</Grid>
			<Pagination
				currentPage={articlesPaginationData.page}
				onChangeHandler={handleChangePagination}
				totalPages={articlesPaginationData.pageCount}
			/>
		</>
	);
};

export default Library;
