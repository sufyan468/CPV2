import React, { useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { Menu as MuiMenu, Grid, Theme, Typography, Box } from '@mui/material';
import NotificationIcon from '@/assets/icons/NotificationIcon.svg';
import { Tabs, Button, NoData, NotificationMenuItem, Loader } from '@/components';
import { PAGINATION_INITIAL_STATE } from '@/utils/constants';
import {
	AnchorOriginType,
	NotificationType,
	PaginationMetaType,
	TransformOriginType,
} from '@/utils/types';
import { NOTIFICATION_TYPE } from '@/utils/enums';

const styles = {
	container: {
		height: '400px',
		overflowY: 'scroll',
	},
	paper: {
		width: '400px',
		mt: 2,
		borderRadius: '0px',
		backgroundColor: (theme: Theme) => theme.palette.common.white,
		p: 0,
		'& ul, & li': {
			p: 0,
		},
		'&: hover': {
			backgroundColor: (theme: Theme) => theme.palette.common.white,
		},
	},
	menuItem: {
		fontSize: '13px',
		height: '48px',
		minWidth: '200px',
		background: (theme: Theme) => theme.palette.common.white,
		borderColor: (theme: Theme) => theme.borderColor.toolbar,
	},
	notificationHeader: {
		px: 3,
		pt: 3,
		background: (theme: Theme) => theme.palette.common.white,
	},
	heading: {
		fontSize: '18px',
		color: '#121212',
	},
	button: {
		fontSize: '13px',
		background: 'transparent',
		color: (theme: Theme) => theme.palette.secondary.light,
		lineHeight: '14.4px',
		textTransform: 'initial',
		p: 0,
		'&:hover': {
			background: 'transparent',
		},
	},
	loadingContainer: {
		height: '400px',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	},
};

type NotificationMenuProps = {
	anchorEl: HTMLElement | null;
	anchorOrigin?: AnchorOriginType;
	transformOrigin?: TransformOriginType;
	handleClose: () => void;
	open: boolean;
	readNotificationsData: NotificationType[];
	unreadNotificationsData: NotificationType[];
	paginationMeta: PaginationMetaType;
	setPaginationMeta: React.Dispatch<React.SetStateAction<PaginationMetaType>>;
	isLoadingNotifications: boolean;
	getNotificationsCallback: (page: number, isRead: boolean) => void;
	selectedTab: number;
	setSelectedTab: React.Dispatch<React.SetStateAction<number>>;
	markAllAsReadCallBack: () => void;
	markNotificationAsReadCallBack: (notificationId: string) => void;
};

const NOTIFICATIONS_TABS = ['Unread', 'Read'];

export const NotificationsMenu = ({
	anchorEl,
	open,
	anchorOrigin = {
		vertical: 'bottom',
		horizontal: 'right',
	},
	transformOrigin = {
		vertical: 'top',
		horizontal: 'right',
	},
	handleClose,
	readNotificationsData,
	unreadNotificationsData,
	paginationMeta,
	setPaginationMeta,
	isLoadingNotifications,
	getNotificationsCallback,
	selectedTab,
	setSelectedTab,
	markAllAsReadCallBack,
	markNotificationAsReadCallBack,
}: NotificationMenuProps) => {
	const router = useRouter();
	const loaderRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (open) {
			getNotificationsCallback(paginationMeta.page, selectedTab !== 0);
		}
	}, [getNotificationsCallback, open, paginationMeta.page, selectedTab]);

	const handleInfiniteScroll = useCallback(
		(entries: IntersectionObserverEntry[]) => {
			const target = entries[0];

			if (
				target.isIntersecting &&
				paginationMeta.hasNextPage &&
				!isLoadingNotifications
			) {
				setPaginationMeta((prev) => ({ ...prev, page: prev.page + 1 }));
			}
		},
		[isLoadingNotifications, paginationMeta.hasNextPage, setPaginationMeta],
	);

	useEffect(() => {
		let observerRefValue: HTMLDivElement | null = null;
		const options = {
			root: null,
			rootMargin: '0px',
			threshold: 0.5,
		};
		const observer = new IntersectionObserver(handleInfiniteScroll, options);
		if (loaderRef.current) {
			observer.observe(loaderRef.current);
			observerRefValue = loaderRef.current;
		}
		return () => {
			if (observerRefValue) {
				observer.unobserve(observerRefValue as HTMLDivElement);
			}
		};
	}, [handleInfiniteScroll, loaderRef, paginationMeta.hasNextPage]);

	const handleTabChange = (event: React.ChangeEvent<{}>, newValue: number) => {
		setSelectedTab(newValue);
		setPaginationMeta(PAGINATION_INITIAL_STATE as PaginationMetaType);
	};

	const handleNotificationClick = (notification: NotificationType) => {
		if (selectedTab === 0) {
			markNotificationAsReadCallBack(notification.id);
		}
		handleClose();
		const path = notification.dashboard
			? `/dashboards/${notification.dashboard.friendlyId}`
			: notification.organization
			  ? notification.organization.level === 'lp'
					? 'limited-partners'
					: notification.organization.level === 'gp'
					  ? 'general-partners'
					  : 'portfolio-companies'
			  : `/tasks/details/TC-${notification.task?.friendlyId} ${
						notification.type === NOTIFICATION_TYPE.USER_MENTIONED_IN_TASK_NOTES
							? '?showNotes=true'
							: notification.type === NOTIFICATION_TYPE.USER_MENTIONED_IN_TASK_SUMMARY
							  ? '?showSummary=true'
							  : ''
			    }`;

		router.replace(path);
	};

	return (
		<MuiMenu
			sx={{ height: '800px' }}
			anchorEl={anchorEl}
			open={Boolean(anchorEl)}
			onClose={handleClose}
			PaperProps={{ sx: styles.paper }}
			anchorOrigin={anchorOrigin}
			transformOrigin={transformOrigin}
		>
			<Grid container gap={2}>
				<Grid item sx={styles.notificationHeader} xs={12}>
					<Grid container gap={1.25} alignItems="center">
						<Grid item mt={0.5}>
							<Image
								src={NotificationIcon}
								alt="Notification Icon"
								width={18.67}
								height={18.67}
							/>
						</Grid>
						<Grid item>
							<Typography variant="body1" sx={styles.heading}>
								Notifications
							</Typography>
						</Grid>
					</Grid>
				</Grid>
				<Grid item xs={12}>
					<Tabs
						padding={'24px 24px 12px 24px'}
						labels={NOTIFICATIONS_TABS}
						selectedTab={selectedTab}
						handleTabChange={handleTabChange}
						background="#f9f9fb"
						variant="fullWidth"
						components={[
							<Grid container gap={1} key={'unRead'}>
								<Grid item xs={12} textAlign="right">
									<Button
										text="Mark all as read"
										customStyles={styles.button}
										onClick={() => markAllAsReadCallBack()}
									/>
								</Grid>
								<Grid item xs={12} sx={styles.container}>
									{isLoadingNotifications && paginationMeta.page === 1 ? (
										<Box sx={styles.loadingContainer}>
											<Loader backdrop={false} />
										</Box>
									) : unreadNotificationsData.length === 0 ? (
										<NoData
											primaryText="Congrats! You have seen all notifications."
											primaryTextSize="14px"
											backgroundColor="transparent"
										/>
									) : (
										unreadNotificationsData.map((notification: NotificationType) => (
											<NotificationMenuItem
												key={notification.id}
												notification={notification}
												onClick={() => handleNotificationClick(notification)}
											/>
										))
									)}
									{selectedTab === 0 && (
										<div ref={loaderRef} style={{ height: '20px' }} />
									)}
								</Grid>
							</Grid>,
							<Grid key={'read'} sx={{ height: '426.5px', overflowY: 'scroll' }}>
								{isLoadingNotifications && paginationMeta.page === 1 ? (
									<Box sx={styles.loadingContainer}>
										<Loader backdrop={false} />
									</Box>
								) : readNotificationsData.length === 0 ? (
									<NoData
										primaryText="You haven't read any notification."
										primaryTextSize="14px"
										backgroundColor="transparent"
									/>
								) : (
									readNotificationsData.map((notification: NotificationType) => (
										<NotificationMenuItem
											key={notification.id}
											notification={notification}
											onClick={() => handleNotificationClick(notification)}
										/>
									))
								)}
								<div ref={loaderRef} style={{ height: '20px' }} />
							</Grid>,
						]}
					/>
				</Grid>
			</Grid>
		</MuiMenu>
	);
};
