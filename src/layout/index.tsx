import React, { useState, ReactNode, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { isEmpty } from 'lodash';
import Pusher from 'pusher-js';
import {
	Grid,
	Box,
	AppBar,
	Toolbar,
	Avatar,
	Typography,
	Drawer,
	IconButton,
	Breadcrumbs,
	List,
	ListItem,
	ListItemButton,
	ListItemIcon,
	ListItemText,
	Theme,
	Badge as MuiBadge,
} from '@mui/material';
import {
	Menu as MenuIcon,
	ArrowBackIosRounded as ArrowBackIosRoundedIcon,
	KeyboardArrowDown as KeyboardArrowDownIcon,
	KeyboardArrowUp as KeyboardArrowUpIcon,
	ExpandMoreOutlined as ExpandMoreOutlinedIcon,
	NavigateNext as NavigateNextIcon,
} from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import {
	LOGOUT,
	GET_PHASES,
	GET_AUTH_ME,
	RESET_IMPERSONATED_USER,
	RESET_CHIPS_FILTER,
} from '@/store/actions';
import logo from '@/assets/icons/Logo.svg';
import NotificationIcon from '@/assets/icons/NotificationFilledIcon.svg';
import HelpIcon from '@/assets/icons/HelpCircleIcon.svg';
import { RootState } from '@/store/slices';
import { useLogout } from '@/hooks/useLogout';
import {
	NotificationType,
	PaginationMetaType,
	SidebarMenuType,
	TaskMenuItemsType,
} from '@/utils/types';
import MenuLeft from '@/assets/icons/MenuLeft.svg';
import MenuRight from '@/assets/icons/MenuRight.svg';
import useNotification from '@/hooks/useNotification';
import {
	Badge,
	NotificationsMenu,
	PasswordChangeAlert,
	ProfileMenu,
	Button,
} from '@/components';
import { usePhaseService } from '@/store/services/phase.service';
import { useNotificationService } from '@/store/services/notification.service';
import { sideMenuOptions } from './sideMenuOptions';
import { getPathVisibility, optimizeImg, getDefaultAccount } from '@/utils/helpers';
import useHubspotChat from '@/hooks/useHubspotChat';
import { useAuthService } from '@/store/services/auth.service';
import { PUSHER_KEY, PUSHER_CLUSTER, PAGINATION_INITIAL_STATE } from '@/utils/constants';

type MakeStyle = {
	isDrawerOpen: boolean;
	showSubMenu: boolean;
};

type BaseLayoutPropType = {
	children: ReactNode;
};

const makeStyles = ({ isDrawerOpen, showSubMenu }: MakeStyle) => ({
	root: {
		minHeight: '100vh',
		transition: 'ease-in-out 500ms',
	},
	appBar: {
		transition: 'ease-in-out 300ms',
		backgroundColor: '#fff',
		borderBottom: (theme: Theme) => `1px solid ${theme.borderColor.toolbar}`,
		'&.MuiToolbar-root': {
			minHeight: 53,
		},
	},
	drawerPaper: {
		borderRight: '1px solid #eef0f3',
		top: { xs: 0, sm: 53 },
		overflow: 'auto',
		height: 'calc(100vh - 53px)',
	},
	drawerContent: {
		width: isDrawerOpen ? 240 : 68,
		height: '100%',
		transition: 'ease-in-out 300ms',
		padding: { xs: '12px 10px 0', sm: '24px 10px 0' },
	},
	container: {
		left: { xs: 0, sm: isDrawerOpen ? 240 : 68 },
		transition: 'ease-in-out 300ms',
		right: 0,
		bottom: 0,
		top: 53,
		position: 'fixed',
		overflowY: 'auto',
	},
	avatar: { width: '24px', height: '24px' },
	iconButtons: {
		color: (theme: Theme) => theme.palette.text.secondary,
	},
	itemBorderLeft: {
		borderLeft: '1px solid #F1F7FA',
	},
	itemBorderRight: {
		borderRight: '1px solid #F1F7FA',
	},
	appBarTextColor: { color: (theme: Theme) => theme.textColor.primary },
	menuBtn: { pb: '12px', pl: '12px' },
	listBtn: {
		display: 'flex',
		alignItems: 'center',
		width: '100%',
		padding: '12px 10px',
		justifyContent: isDrawerOpen ? 'initial' : 'center',
		borderBottomLeftRadius: showSubMenu ? '0px' : '8px',
		borderBottomRightRadius: showSubMenu ? '0px' : '8px',
		borderTopLeftRadius: '8px',
		borderTopRightRadius: '8px',
	},
	listIcon: {
		minWidth: 0,
		mr: isDrawerOpen ? 1.2 : 'auto',
	},
	listText: {
		fontSize: '13px',
		fontFamily: (theme: Theme) => theme.typography,
		opacity: isDrawerOpen ? 1 : 0,
		fontWeight: 600,
		lineHeight: '16px',
		whiteSpace: 'nowrap',
		color: (theme: Theme) => theme.textColor.primary,
	},
	subMenuContainer: {
		borderBottomLeftRadius: '8px',
		borderBottomRightRadius: '8px',
		backgroundColor: '#F3F8F9',
		p: '0 12px 10px 10px',
	},
	subMenuItems: {
		display: 'flex',
		width: '100%',
		justifyContent: 'space-between',
		alignItems: 'center',
		p: '10px 12px 10px 39px',
		cursor: 'pointer',
		transition: 'all 0.5s ease',
		borderRadius: '5px',
		'&:hover': {
			background: (theme: Theme) => theme.borderColor.searchField,
			pl: '46px',
		},
		'&.Mui-selected': {
			background: (theme: Theme) => theme.borderColor.searchField,
			borderRadius: '5px',
		},
	},
	subItemsText: {
		fontWeight: 600,
		fontFamily: (theme: Theme) => theme.typography,
		fontSize: '13px',
		lineHeight: '16px',
		color: (theme: Theme) => theme.textColor.primary,
	},
	breadcrumbsContainer: {
		padding: '4px',
		borderRadius: '4px',
		marginLeft: 1,
	},
	notificationBadge: {
		span: {
			top: '5px',
			backgroundColor: (theme: Theme) => theme.palette.error.main,
			color: '#fff',
			fontSize: '10px',
			width: '21px',
			height: '21px',
			borderRadius: '50%',
		},
	},
});

// stackoverflow.com/a/179514
const deleteAllCookies = () => {
	const cookies = document.cookie.split(';');
	for (let i = 0; i < cookies.length; i++) {
		const cookie = cookies[i];
		const eqPos = cookie.indexOf('=');
		const cookieName = eqPos > -1 ? cookie.substring(0, eqPos) : cookie;
		document.cookie = cookieName + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
	}
};

const PUSHER_EVENT_NAME = 'notification';

export const BaseLayout = ({ children }: BaseLayoutPropType) => {
	const router = useRouter();
	const dispatch = useDispatch();
	const { logout } = useLogout();
	const [sendNotification] = useNotification();
	const { closeHandler } = useHubspotChat();

	const [isDrawerOpen, setDrawerOpen] = useState(false);
	const [showSubMenu, setShowSubMenu] = useState<boolean>(false);
	const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
	const [notificationAnchorEl, setNotificationAnchorEl] = useState<HTMLDivElement | null>(
		null,
	);
	const [selectedTab, setSelectedTab] = useState<number>(0);
	const [readNotificationsData, setReadNotificationsData] = useState<NotificationType[]>(
		[],
	);
	const [unreadNotificationsData, setUnreadNotificationsData] = useState<
		NotificationType[]
	>([]);
	const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);
	const [paginationMeta, setPaginationMeta] = useState<PaginationMetaType>(
		PAGINATION_INITIAL_STATE as PaginationMetaType,
	);

	const {
		getNotifications,
		markAllNotificationsAsRead,
		markNotificationAsRead,
		isLoadingNotifications,
	} = useNotificationService();
	const { data: user, error: user_error } = useSelector((state: RootState) => state.me);
	const { error: auth_error, impersonatedUserId } = useSelector(
		(state: RootState) => state.auth,
	);
	const { taskSubMenuItems, currentPhase } = useSelector(
		(state: RootState) => state.phase,
	);
	const { getPhases } = usePhaseService();
	const { getLoggedInUserDetails } = useAuthService();

	const handleSetAnchorEL = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
		setAnchorEl(e.currentTarget);
	};

	const handleSetNotificationAnchorEL = (
		e: React.MouseEvent<HTMLDivElement, MouseEvent>,
	) => {
		setNotificationAnchorEl(e.currentTarget);
	};

	const styles = makeStyles({
		isDrawerOpen,
		showSubMenu,
	});

	const getSideMenuOptions = () => {
		const sidebarOptions = user?.isSuperAdmin
			? sideMenuOptions
			: (sideMenuOptions as SidebarMenuType[]).filter((option) =>
					getPathVisibility(option.path).includes(
						getDefaultAccount(user!)?.organization.level!,
					),
			  );

		return sidebarOptions;
	};

	const handleToggleDrawer = () => {
		setDrawerOpen(!isDrawerOpen);
	};

	const handleSubMenu = () => {
		setShowSubMenu(!showSubMenu);
	};

	const getNotificationsCallback = useCallback(
		async (page: number, isRead: boolean) => {
			const result = await getNotifications({
				isRead,
				page,
			});

			if (page === 1 && selectedTab === 0 && isRead === false) {
				setUnreadNotificationsData(result.data);
			} else if (isRead === false && paginationMeta.page > 1) {
				setUnreadNotificationsData((prev) => [...prev, ...result.data]);
			}

			if (page === 1 && selectedTab === 1 && isRead === true) {
				setReadNotificationsData(result.data);
			} else if (isRead === true && paginationMeta.page > 1) {
				setReadNotificationsData((prev) => [...prev, ...result.data]);
			}

			if (selectedTab === 0) {
				setUnreadNotificationsCount(result.meta.itemCount);
			}

			setPaginationMeta(result.meta);
		},
		[getNotifications, paginationMeta.page, selectedTab],
	);

	const handleNewNotificationsCallback = useCallback(async () => {
		const result = await getNotifications({
			isRead: false,
			page: 1,
		});

		if (result.meta.itemCount > paginationMeta.itemCount && !isLoadingNotifications) {
			const newNotificationCount = result.meta.itemCount - paginationMeta.itemCount;

			setPaginationMeta((prevMeta) => ({
				...prevMeta,
				itemCount: result.meta.itemCount,
			}));

			setUnreadNotificationsData((prev) => {
				prev.unshift(...result.data.slice(0, newNotificationCount));
				return [...prev];
			});
		}

		setUnreadNotificationsCount(result.meta.itemCount);
	}, [getNotifications, isLoadingNotifications, paginationMeta.itemCount]);

	const handleMarkAllAsReadNotificationsCallback = useCallback(async () => {
		markAllNotificationsAsRead();
		setUnreadNotificationsCount(0);
		setUnreadNotificationsData([]);
	}, [markAllNotificationsAsRead]);

	const handleMarkAsReadNotificationCallBack = useCallback(
		async (notificationId: string) => {
			const result = await markNotificationAsRead(notificationId);
			if (result) {
				setUnreadNotificationsCount((prev) => prev - 1);
				setUnreadNotificationsData((prev) =>
					prev.filter((notification) => notification.id !== notificationId),
				);
			}
		},
		[markNotificationAsRead],
	);

	useEffect(() => {
		const pusher = new Pusher(PUSHER_KEY, { cluster: PUSHER_CLUSTER });
		const channel = pusher.subscribe(`userId-${user?.id}`);

		channel.bind(PUSHER_EVENT_NAME, async () => {
			await handleNewNotificationsCallback();
		});

		return () => {
			pusher.unsubscribe(`userId-${user?.id}`);
			pusher.disconnect();
		};
	}, [handleNewNotificationsCallback, user?.id]);

	useEffect(() => {
		if (!notificationAnchorEl) {
			getNotificationsCallback(1, false);
		}
	}, [getNotificationsCallback, notificationAnchorEl]);

	useEffect(() => {
		dispatch(GET_PHASES({ getPhases }));
	}, [dispatch, getPhases]);

	useEffect(() => {
		if (isDrawerOpen === false) {
			setShowSubMenu(false);
		}
	}, [isDrawerOpen, showSubMenu]);

	const handleProfile = () => {
		setDrawerOpen(false);
		router.push('/profile');
	};

	const handleSelectedRoute = (path: string) => {
		return router.asPath === path;
	};

	//TODO: The global error handling can handle in a single state in redux toolkit.
	useEffect(() => {
		if (auth_error || user_error) {
			sendNotification({
				msg: auth_error ? auth_error.message : user_error?.message,
				variant: 'error',
			});
		}
	}, [auth_error, user_error, sendNotification]);

	const handleRouteChange = (path: string, _query: any) => {
		path !== router.pathname && router.push(`${path}`);
	};

	const handleLogout = useCallback(() => {
		deleteAllCookies();
		closeHandler();
		logout({
			async openUrl() {
				window.location.replace('/login');
			},
		});
		dispatch(RESET_CHIPS_FILTER());
		dispatch(LOGOUT());
		dispatch(RESET_IMPERSONATED_USER());
	}, [dispatch, logout, closeHandler]);

	const handleTaskRoute = () => {
		if (isDrawerOpen) {
			setShowSubMenu(!showSubMenu);
		} else {
			setShowSubMenu(false);
			router.push(`/tasks/${currentPhase}`);
		}
	};

	const handleHelpIconClick = () => {
		window.open('https://help.tablecloth.io', '_blank');
	};

	const getAuthMe = useCallback(() => {
		dispatch(GET_AUTH_ME({ getLoggedInUserDetails }));
	}, [dispatch, getLoggedInUserDetails]);

	const loginAsTcUser = useCallback(() => {
		dispatch(RESET_IMPERSONATED_USER());
		getAuthMe();
	}, [dispatch, getAuthMe]);

	return (
		<Box sx={styles.root}>
			<AppBar elevation={0}>
				<Toolbar disableGutters sx={styles.appBar}>
					<Grid
						container
						justifyContent="space-between"
						alignItems="center"
						height="52px"
					>
						<Grid item px="10px" pt="5px" sx={styles.itemBorderRight}>
							<Grid
								container
								alignItems="center"
								sx={{
									display: {
										xs: 'none',
										sm: 'block',
										cursor: 'pointer',
									},
								}}
								onClick={() => {
									router.push('/');
								}}
							>
								<Image src={logo} alt="logo" height={38} />
							</Grid>
							<Grid
								container
								alignItems="center"
								sx={{ display: { xs: 'block', sm: 'none' } }}
							>
								<IconButton onClick={handleToggleDrawer}>
									<MenuIcon />
								</IconButton>
							</Grid>
						</Grid>
						{user?.isSuperAdmin ? (
							<></>
						) : (
							<Grid item sx={styles.breadcrumbsContainer}>
								<Breadcrumbs
									separator={<NavigateNextIcon fontSize="small" />}
									aria-label="breadcrumb"
									sx={{
										display: {
											backgroundColor: 'white',
											padding: '8px 12px',
											xs: 'none',
											sm: 'block',
										},
									}}
								>
									<Typography lineHeight="21px" fontSize="16px">
										{
											user?.userOrganizationRoles.find(
												(orgRoles) => orgRoles.isDefaultAccount,
											)!.organization.name
										}
									</Typography>
								</Breadcrumbs>
							</Grid>
						)}
						<Grid item flexGrow={1}>
							{impersonatedUserId ? (
								<Grid container justifyContent="flex-end" pr={2}>
									<Button
										text="Back to your account"
										customStyles={{ height: 35 }}
										onClick={loginAsTcUser}
									/>
								</Grid>
							) : (
								<></>
							)}
						</Grid>
						<Grid item sx={styles.itemBorderLeft} p={2} height="inherit">
							<Grid onClick={handleHelpIconClick} sx={{ p: 0, cursor: 'pointer' }}>
								<Image src={HelpIcon} alt="Help" />
							</Grid>
						</Grid>

						<Grid item sx={styles.itemBorderLeft} p={2} height="inherit">
							<Grid
								onClick={handleSetNotificationAnchorEL}
								sx={{ p: 0, cursor: 'pointer' }}
							>
								<MuiBadge
									badgeContent={unreadNotificationsCount}
									color="error"
									sx={styles.notificationBadge}
								>
									<Image src={NotificationIcon} alt="Notifications" />
								</MuiBadge>
							</Grid>
						</Grid>
						<Grid item px="9px" sx={styles.itemBorderLeft} height="inherit">
							<Grid
								container
								alignItems="center"
								gap={1}
								height="inherit"
								onClick={handleSetAnchorEL}
								sx={{ cursor: 'pointer' }}
							>
								<Avatar
									alt={'profile'}
									src={optimizeImg(user?.pictureUrl as string, 32)}
									sx={styles.avatar}
								/>
								<Typography
									sx={{
										...styles.appBarTextColor,
										display: { xs: 'none', md: 'block' },
									}}
									variant="body2"
								>
									{user?.userName}
								</Typography>
								<IconButton sx={styles.iconButtons}>
									<ExpandMoreOutlinedIcon />
								</IconButton>
							</Grid>
						</Grid>
					</Grid>
				</Toolbar>
			</AppBar>

			<>
				<Drawer
					open
					variant="persistent"
					PaperProps={{ sx: styles.drawerPaper }}
					sx={{ display: { xs: 'none', sm: 'block' } }}
				>
					<Grid container direction="column" sx={styles.drawerContent} flexWrap="nowrap">
						<Grid item flexGrow={1}>
							<List>
								{getSideMenuOptions().map(({ name, icon, path, isMulti }) => (
									<Box key={name} sx={{ py: '6px' }}>
										<ListItem disablePadding sx={{ py: isMulti ? '0px' : '6px' }}>
											<ListItemButton
												sx={{
													...styles.listBtn,
													background: isMulti && showSubMenu ? '#F3F8F9' : '',
												}}
												onClick={
													isMulti
														? handleTaskRoute
														: () => handleRouteChange(path, router.query)
												}
												selected={handleSelectedRoute(path)}
											>
												<ListItemIcon sx={styles.listIcon}>
													<Image src={icon} alt="" />
												</ListItemIcon>
												<Box sx={{ flex: '1 1 auto' }}>
													{isDrawerOpen && (
														<Typography sx={styles.listText}>{name}</Typography>
													)}
												</Box>
												{isDrawerOpen && isMulti ? (
													<Box
														onClick={handleSubMenu}
														sx={{ textAlign: 'right', pr: '18px' }}
													>
														{showSubMenu ? (
															<KeyboardArrowUpIcon />
														) : (
															<KeyboardArrowDownIcon />
														)}
													</Box>
												) : null}
											</ListItemButton>
										</ListItem>
										{showSubMenu && isMulti && (
											<Box sx={styles.subMenuContainer}>
												{taskSubMenuItems &&
													taskSubMenuItems.map((item: TaskMenuItemsType) => (
														<ListItem disablePadding key={item.name}>
															<ListItemButton
																sx={styles.subMenuItems}
																onClick={() =>
																	handleRouteChange(
																		`/tasks/${item.name.toLowerCase()}`,
																		router.query,
																	)
																}
																selected={handleSelectedRoute(
																	`/tasks/${item.name.toLowerCase()}`,
																)}
															>
																<Box>
																	<Box sx={styles.subItemsText}>{item.name}</Box>
																</Box>
																<Badge count={item.taskCount} />
															</ListItemButton>
														</ListItem>
													))}
											</Box>
										)}
									</Box>
								))}
							</List>
						</Grid>
						<Grid item>
							<IconButton sx={styles.menuBtn} onClick={handleToggleDrawer}>
								<Image src={isDrawerOpen ? MenuRight : MenuLeft} alt="" />
							</IconButton>
						</Grid>
					</Grid>
				</Drawer>
				<Drawer
					open={isDrawerOpen}
					variant="temporary"
					PaperProps={{ sx: styles.drawerPaper }}
					sx={{ display: { xs: 'block', sm: 'none' } }}
					onClose={handleToggleDrawer}
				>
					<Grid container direction="column" sx={styles.drawerContent}>
						<Grid
							item
							sx={{
								borderBottom: (theme: Theme) => {
									return `1px solid ${theme.borderColor.toolbar}`;
								},
								paddingBottom: 1,
							}}
						>
							<Grid container justifyContent="space-between">
								<Image src={logo} alt="logo" height={38} />
								<IconButton onClick={handleToggleDrawer}>
									<ArrowBackIosRoundedIcon />
								</IconButton>
							</Grid>
						</Grid>
						<Grid item flexGrow={1}>
							<List>
								{getSideMenuOptions().map(({ name, icon, path }) => (
									<ListItem key={name} disablePadding sx={{ py: '6px' }}>
										<ListItemButton
											sx={styles.listBtn}
											onClick={() => {}}
											selected={path === router.pathname}
										>
											<ListItemIcon sx={styles.listIcon}>
												<Image src={icon} alt="" />
											</ListItemIcon>
											{isDrawerOpen && (
												<ListItemText primary={name} sx={styles.listText} />
											)}
										</ListItemButton>
									</ListItem>
								))}
							</List>
						</Grid>
					</Grid>
				</Drawer>
			</>

			<Box component="main" sx={styles.container}>
				{/*
				TODO: Might need this in future
				{React.isValidElement(children) &&
					React.cloneElement(children as React.ReactElement<any>, {
						breadcrumbs,
						setBreadcrumbs,
					})} */}
				{children}
				{/* {React.Children.map<React.ReactNode, React.ReactNode>(
					children,
					(child) => {
						if (React.isValidElement(child)) {
							return React.cloneElement(child, {
								breadcrumbs,
								setBreadcrumbs,
							} as any);
						}
					},
				)} */}
			</Box>
			<ProfileMenu
				anchorEl={anchorEl}
				profileHandler={handleProfile}
				handleClose={() => {
					setAnchorEl(null);
				}}
				handleLogout={handleLogout}
			/>
			{!isEmpty(user) && (
				<NotificationsMenu
					anchorEl={notificationAnchorEl}
					handleClose={() => {
						setNotificationAnchorEl(null);
						setSelectedTab(0);
					}}
					open={Boolean(notificationAnchorEl)}
					readNotificationsData={readNotificationsData}
					unreadNotificationsData={unreadNotificationsData}
					paginationMeta={paginationMeta}
					setPaginationMeta={setPaginationMeta}
					getNotificationsCallback={getNotificationsCallback}
					selectedTab={selectedTab}
					setSelectedTab={setSelectedTab}
					isLoadingNotifications={isLoadingNotifications}
					markAllAsReadCallBack={handleMarkAllAsReadNotificationsCallback}
					markNotificationAsReadCallBack={handleMarkAsReadNotificationCallBack}
				/>
			)}
			<PasswordChangeAlert />
		</Box>
	);
};
