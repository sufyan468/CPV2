import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import {
	CardContent,
	Typography,
	Divider,
	Grid,
	Card as MuiCard,
	Box,
	CardMedia,
	Avatar,
	Theme,
} from '@mui/material';
import { ChevronLeft as ChevronLeftIcon } from '@mui/icons-material';
import copy from 'clipboard-copy';
import parse from 'html-react-parser';
import { LibraryCard } from '../LibraryCard';
import CopyIcon from '@/assets/icons/Copy.svg';
import RecommendedIcon from '@/assets/icons/Recommended.svg';
import { Button, Chip, HTMLTitle, Loader, SecondaryHeader } from '@/components';
import useNotification from '@/hooks/useNotification';
import { useArticlesService } from '@/store/services/article.service';
import { getRootUrl } from '@/utils/helpers';
import { ArticleType } from '@/utils/types';

const styles = {
	card: {
		boxShadow: '0px 7px 20px rgba(40, 41, 61, 0.08);',
		position: 'relative',
		padding: 3,
	},
	cardMedia: {
		height: '250px',
		borderRadius: '8px',
	},
	cardInfoChip: {
		height: '22px',
		color: '#fff',
		border: '1px solid',
		position: 'absolute',
		bottom: 12,
		right: 12,
		'& .MuiChip-label': {
			fontSize: '12px',
			textTransform: 'lowercase',
		},
	},

	cardDetailPrimaryText: {
		fontSize: '28px',
		fontWeight: 600,
		color: '#A94943',
	},
	chip: {
		height: '22px',
		color: (theme: Theme) => theme.palette.text.primary,
		backgroundColor: '#fff',
		borderColor: (theme: Theme) => theme.palette.text.primary,
	},
	copyBtn: {
		fontSize: '13px',
		borderRadius: '40px',
		height: '36px',
		textTransform: 'none',
		border: (theme: Theme) => `1px solid ${theme.palette.text.primary}`,
		'&:hover': {
			border: (theme: Theme) => `1px solid ${theme.palette.text.primary}`,
		},
	},
	divider: {
		marginTop: '16px',
		borderTop: '1px solid #CDDEE7',
	},
	viewMoreBtn: {
		fontSize: '13px',
		textTransform: 'none',
		backgroundColor: '#fff',
		color: 'text.primary',
		border: (theme: Theme) => `1px solid ${theme.palette.text.primary}`,
		'&:hover': {
			backgroundColor: '#fff',
			color: 'text.primary',
			border: (theme: Theme) => `1px solid ${theme.palette.text.primary}`,
		},
	},
	summaryDetails: {
		wordBreak: 'break-word',
		'& p': {
			wordBreak: 'break-word',
			lineHeight: '32px',
			color: '#49545B',
			fontSize: '18px',
			fontFamily: 'MuseoSans',
		},
		'& em': {
			wordBreak: 'break-word',
			lineHeight: '32px',
			color: 'text.primary',
			fontSize: '18px',
			fontFamily: 'MuseoSans',
		},
		'& a': {
			wordBreak: 'break-word',
			lineHeight: '32px',
			color: 'text.primary',
			fontSize: '18px',
			fontFamily: 'MuseoSans',
		},
		'& h2': {
			wordBreak: 'break-word',
			lineHeight: '32px',
			color: 'text.primary',
			fontFamily: 'MuseoSans',
		},
		'& img': {
			height: '100%',
			width: '100%',
		},
		'& figcaption': {
			wordBreak: 'break-word',
			lineHeight: '32px',
			color: '#49545B',
			fontSize: '18px',
			fontFamily: 'MuseoSans',
		},
	},
};

const LibraryDetails = () => {
	const router = useRouter();
	const [sendNotification] = useNotification();
	const { id } = router.query;
	const [article, setArticle] = useState<ArticleType>({} as ArticleType);

	const scrollTopRef = useRef<HTMLDivElement | null>(null);

	const { getArticle, isLoadingArticles } = useArticlesService();

	const getArticleById = useCallback(async () => {
		const article = await getArticle(id as string);
		if (article) {
			setArticle(article);
		}
	}, [getArticle, id]);

	useEffect(() => {
		getArticleById();
	}, [getArticleById]);

	const handleCopyClick = async (url: string) => {
		await copy(url);
		sendNotification({ msg: 'Link copied to clipboard', variant: 'success' });
	};

	const handleBackClick = () => {
		router.back();
	};

	const handleClickChip = (
		event: React.SyntheticEvent<Element>,
		value: string,
		type: string,
	) => {
		event.preventDefault();
		event.stopPropagation();
		router.push(`/library?${[type]}=${value}`);
	};

	const handleClickCard = (article: ArticleType) => {
		router.push(article.id);
	};

	const parseHtmlContent = (html = '') => {
		return parse(html);
	};

	return (
		<>
			<HTMLTitle title={'Article'} />
			<SecondaryHeader
				leftCustomElement={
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
				}
				showPrimaryBtn={false}
				height={50}
			/>
			<Box ref={scrollTopRef} p={3} height="calc(100% - 50px)" overflow="auto">
				{isLoadingArticles ? (
					<Loader />
				) : (
					<>
						<MuiCard sx={styles.card}>
							<Box position="relative">
								<CardMedia
									component="img"
									alt="card-image"
									sx={styles.cardMedia}
									src={article.imgUrl}
								/>
								<Chip
									handleClick={(e) => handleCopyClick(article.summaryUrl)}
									label={getRootUrl(article.summaryUrl)}
									customStyle={styles.cardInfoChip}
								/>
							</Box>
							<CardContent>
								<Grid container spacing={2}>
									<Grid item xs={12}>
										<Typography sx={styles.cardDetailPrimaryText}>
											{article.contentTitle}
										</Typography>
									</Grid>
									<Grid item container justifyContent="space-between" xs={12}>
										<Grid item>
											{article.contentAuthor && (
												<Grid container alignItems="center">
													<Grid item>
														<Avatar alt="Author" sx={{ height: '32px', width: '32px' }}>
															{article.contentAuthor.charAt(0)}
														</Avatar>
													</Grid>
													<Grid item pl={2}>
														<Typography fontSize="14px" color="#8497A2">
															Written by {''}
															<Box component="span" color="text.primary">
																{article.contentAuthor}
															</Box>
														</Typography>
													</Grid>
												</Grid>
											)}
										</Grid>
										<Grid item>
											<Button
												onClick={() => {
													handleCopyClick(article.contentResolvedPageUrl);
												}}
												customStyles={styles.copyBtn}
												variant="outlined"
												startIcon={
													<Image src={CopyIcon} alt="img" height={15} width={15} />
												}
												text={'Copy Link'}
											/>
										</Grid>
									</Grid>
									<Grid
										item
										container
										xs={12}
										spacing={1}
										alignItems="center"
										justifyContent="flex-end"
									>
										{article.summaryKeywords?.map((keyword, index: number) => (
											<Grid item key={index}>
												<Chip
													label={keyword}
													customStyle={styles.chip}
													variant="outlined"
													size={'medium'}
													handleClick={(event) => {
														handleClickChip(event, keyword, 'keywords');
													}}
												/>
											</Grid>
										))}
									</Grid>
									<Grid item xs={12}>
										<Divider orientation="vertical" flexItem sx={styles.divider} />
									</Grid>
								</Grid>
								<Grid container spacing={2} padding="48px 64px 48px 64px">
									<Grid item xs={4} p={5}>
										<Box bgcolor="#F5F5F5" borderRadius="8px" p="16px">
											<Typography fontWeight={600} fontSize="14px">
												Summary
											</Typography>
											<Grid container display="flex" flexDirection="column">
												{article.summaryBullets?.map((bullet, index) => {
													return (
														<Grid item key={index} p={1}>
															<Typography fontWeight={600} fontSize="13px">
																{bullet}
															</Typography>
														</Grid>
													);
												})}
											</Grid>
										</Box>
									</Grid>

									<Grid item container xs={8}>
										<Grid item>
											<Typography sx={styles.cardDetailPrimaryText}>
												{article.contentTitle}
											</Typography>
										</Grid>
										<Grid item pt={2} sx={styles.summaryDetails}>
											{parseHtmlContent(article?.contentHtml)}
										</Grid>
									</Grid>
								</Grid>
							</CardContent>
						</MuiCard>
						<MuiCard sx={{ ...styles.card, marginTop: '16px', p: '0' }}>
							<Grid container>
								<Grid item xs={12} borderBottom="1px solid #CDDEE7">
									<Grid container spacing={2} alignItems="center" p={3}>
										<Grid item>
											<Image src={RecommendedIcon} alt="img" height={20} width={20} />
										</Grid>
										<Grid item>
											<Typography fontSize="18px" color="#121212">
												Recommended Articles
											</Typography>
										</Grid>
									</Grid>
								</Grid>
								<Grid item xs={12} p={3}>
									<Grid container spacing={2}>
										{article.recommendedArticles?.map((article, index) => (
											<Grid key={index} item xs={4}>
												<LibraryCard
													article={article}
													handleClickChip={handleClickChip}
													onClick={() => handleClickCard(article)}
												/>
											</Grid>
										))}
									</Grid>
								</Grid>
							</Grid>
						</MuiCard>
					</>
				)}
			</Box>
		</>
	);
};

export default LibraryDetails;
