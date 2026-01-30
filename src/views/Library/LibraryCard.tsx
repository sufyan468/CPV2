import React, { FC, ReactNode, useEffect, useState } from 'react';
import Image from 'next/image';
import {
	Grid,
	Card as MuiCard,
	CardContent,
	Typography,
	Box,
	CardMedia,
	Avatar,
	Theme,
	Tooltip,
} from '@mui/material';
import FavoriteFilledIcon from '@/assets/icons/favorite-filled.svg';
import FavoriteIcon from '@/assets/icons/favorite.svg';
import { Chip, EllipsisText } from '@/components';
import { useFavoriteArticleService } from '@/store/services/favorite-article.service';
import { getRootUrl } from '@/utils/helpers';
import { ArticleType } from '@/utils/types';

const styles = {
	card: {
		boxShadow: '0px 7px 20px rgba(40, 41, 61, 0.08);',
		position: 'relative',
		cursor: 'pointer',
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
		borderRadius: '8px ',
	},
	cardContent: {
		'&:last-child': {
			paddingBottom: 2,
		},
	},
	cardInfo: {
		padding: 1.5,
		position: 'absolute',
		bottom: 0,
		left: 0,
		alignItems: 'center',
	},
	cardInfoChip: {
		height: '30px',
		color: '#fff',
		border: '1px solid',
		backgroundColor: 'transparent',
		position: 'absolute',
		top: 12,
		left: 12,
		'& .MuiChip-label': {
			fontSize: '12px',
			textTransform: 'lowercase',
		},
	},
	category: {
		width: '72px',
		borderRadius: '4px',
		backgroundColor: (theme: Theme) => theme.palette.primary.main,
		color: '#fff',
		textAlign: 'center',
	},
	cardAvatarText: {
		fontSize: '12px',
		color: '#fff',
	},
	cardDetailPrimaryText: {
		fontSize: '18px',
		color: '#A94943',
	},
	cardDetailSecondaryText: {
		fontSize: '14px',
		color: (theme: Theme) => theme.palette.text.primary,
	},
	chip: {
		height: '22px',
		color: (theme: Theme) => theme.palette.text.primary,
		backgroundColor: '#fff',
		borderColor: (theme: Theme) => theme.palette.text.primary,
	},
	chipTextMore: {
		fontSize: '12px',
	},

	ellipses: {
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		color: '#A94943',
		display: '-webkit-box',
		WebkitLineClamp: '2',
		WebkitBoxOrient: 'vertical',
	},
	chipEllipses: {
		whiteSpace: 'nowrap',
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		height: '22px',
		color: (theme: Theme) => theme.palette.text.primary,
		backgroundColor: '#fff',
		borderColor: (theme: Theme) => theme.palette.text.primary,
	},
	tooltipText: {
		fontSize: '14px',
		paddingX: '8px',
		textAlign: 'left',
		cursor: 'pointer',
	},
};

type LibraryCardProps = {
	onClick: (e: React.MouseEvent<HTMLElement>) => void;
	article: ArticleType;
	showFavorite?: boolean;
	handleClickChip: (
		event: React.SyntheticEvent<Element, Event>,
		value: string,
		type: string,
	) => void;
};

export const LibraryCard: FC<LibraryCardProps> = ({
	onClick,
	article,
	showFavorite = true,
	handleClickChip,
}) => {
	const { createFavoriteArticle, deleteFavoriteArticle } = useFavoriteArticleService();
	const [isFavorite, setIsFavorite] = useState(false);

	useEffect(() => {
		setIsFavorite(article.isUserFavorite as boolean);
	}, [article.isUserFavorite]);

	const handleFavorite = (
		e: React.SyntheticEvent<Element, Event>,
		articleId: string,
		favorite: boolean,
	) => {
		e.preventDefault();
		e.stopPropagation();
		if (favorite) {
			createFavoriteArticle({ article: { id: articleId } });
			setIsFavorite(true);
		} else {
			deleteFavoriteArticle(articleId);
			setIsFavorite(false);
		}
	};

	return (
		<MuiCard sx={styles.card} onClick={onClick}>
			<Box position="relative">
				<CardMedia
					component="img"
					alt="card-image"
					sx={{ height: { lg: 150, xl: 200 } }}
					src={`${article.imgUrl}?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800`}
				/>
				<Chip
					handleClick={(event) =>
						handleClickChip(event, getRootUrl(article.summaryUrl), 'urls')
					}
					label={getRootUrl(article.summaryUrl)}
					customStyle={styles.cardInfoChip}
				/>
				<Grid container sx={styles.cardInfo}>
					<Grid item xs={9}>
						{article.contentAuthor && (
							<Grid
								container
								alignItems="center"
								onClick={(event) =>
									handleClickChip(event, article.contentAuthor, 'authors')
								}
							>
								<Grid item>
									<Avatar alt="Author" sx={{ height: '32px', width: '32px' }}>
										{article.contentAuthor.charAt(0)}
									</Avatar>
								</Grid>
								<Grid item pl={1}>
									<Typography sx={styles.cardAvatarText}>
										{article.contentAuthor}
									</Typography>
								</Grid>
							</Grid>
						)}
					</Grid>
				</Grid>
			</Box>

			<CardContent sx={styles.cardContent}>
				<Grid container>
					<Grid item xs={12}>
						<Grid container justifyContent="space-between">
							<Grid item xs={10} height={45}>
								<Tooltip
									placement="top"
									title={
										<Typography sx={styles.tooltipText}>
											{article.contentTitle}
										</Typography>
									}
								>
									<Typography
										sx={
											article.contentTitle.length > 50
												? styles.ellipses
												: styles.cardDetailPrimaryText
										}
									>
										{article.contentTitle}
									</Typography>
								</Tooltip>
							</Grid>
							{showFavorite && (
								<Grid item justifyContent="flex-end">
									{isFavorite ? (
										<Image
											src={FavoriteFilledIcon}
											alt="heart"
											height={20}
											width={20}
											onClick={(e) => handleFavorite(e, article.id, false)}
										/>
									) : (
										<Image
											src={FavoriteIcon}
											alt="heart"
											height={20}
											width={20}
											onClick={(e) => handleFavorite(e, article.id, true)}
										/>
									)}
								</Grid>
							)}
						</Grid>
					</Grid>
					<Grid item pt={1}>
						<Tooltip
							placement="top"
							title={
								<Typography sx={styles.tooltipText}>{article.summarySummary} </Typography>
							}
						>
							<Typography
								sx={
									article.summarySummary?.length > 50
										? [styles.ellipses, styles.cardDetailSecondaryText]
										: styles.cardDetailSecondaryText
								}
							>
								{article.summarySummary}
							</Typography>
						</Tooltip>
					</Grid>
					<Grid item pt={1} mb={1} height={75}>
						{article.summaryKeywords.length < 6 ? (
							<Grid container spacing={1} alignItems="center">
								{article.summaryKeywords.map((keyword, index: number) => (
									<Grid item key={index}>
										<Chip
											tooltipText={keyword}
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
						) : (
							<Grid container spacing={1} alignItems="center">
								{article.summaryKeywords.slice(0, 5).map((keyword, index: number) => (
									<Grid item key={index}>
										<Chip
											tooltipText={keyword}
											label={(<EllipsisText text={keyword} />) as ReactNode}
											customStyle={styles.chip}
											variant="outlined"
											size={'medium'}
											handleClick={(event) => {
												handleClickChip(event, keyword, 'keywords');
											}}
										/>
									</Grid>
								))}
								<Grid item>
									<Tooltip
										title={article.summaryKeywords
											.slice(5)
											.map((keyword, index: number) => (
												<Typography
													onClick={(event) => {
														handleClickChip(event, keyword, 'keywords');
													}}
													key={index}
													sx={styles.tooltipText}
												>
													{keyword}
												</Typography>
											))}
									>
										<Typography sx={styles.chipTextMore}>{`+${
											article.summaryKeywords.length - 5
										} More`}</Typography>
									</Tooltip>
								</Grid>
							</Grid>
						)}
					</Grid>
				</Grid>
			</CardContent>
		</MuiCard>
	);
};
