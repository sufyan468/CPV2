import React, { Fragment, useCallback, useEffect, useState } from 'react';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { isEmpty } from 'lodash';
import { AppProps } from 'next/app';
import { useSelector, useDispatch } from 'react-redux';
import { BaseLayout } from '@/layout';
import { useLogout } from '@/hooks/useLogout';
import { Loader } from '@/components';
import { APP_ROUTES } from '@/utils/constants';
import { RootState } from '@/store/slices';
import { GET_AUTH_ME, LOGOUT } from '@/store/actions';
import { useAuthService } from './store/services/auth.service';
import { LevelType } from './utils/types';
import PrivateRoute from './components/PrivateRoute';
import { getDefaultAccount } from './utils/helpers';
import useHubspotChat from './hooks/useHubspotChat';

function AppContent({ Component, pageProps, router }: AppProps) {
	const { logout } = useLogout();
	const dispatch = useDispatch();
	const [routes, setRoutes] = useState<string[]>([]);
	const { token, impersonatedUserId } = useSelector((state: RootState) => state.auth);
	const { data: user, meLoading } = useSelector((state: RootState) => state.me);
	const { getLoggedInUserDetails } = useAuthService();
	const { openHandler } = useHubspotChat();

	useEffect(() => {
		if (user) {
			openHandler();
		}
	}, [user, openHandler]);

	useEffect(() => {
		if (token) {
			const { exp } = jwt.decode(token) as JwtPayload;
			if (exp) {
				if (exp * 1000 < Date.now()) {
					logout({
						async openUrl() {
							window.location.replace('/login');
						},
					});
					dispatch(LOGOUT());
				}
			}
		}
	}, [token, dispatch, logout]);

	const getAuthMe = useCallback(() => {
		dispatch(GET_AUTH_ME({ getLoggedInUserDetails, impersonatedUserId }));
	}, [dispatch, getLoggedInUserDetails, impersonatedUserId]);

	useEffect(() => {
		if (token && isEmpty(user)) {
			getAuthMe();
		}
	}, [getAuthMe, token, user]);

	useEffect(() => {
		if (!isEmpty(user)) {
			if (user.isSuperAdmin) {
				const allRoutes = APP_ROUTES.map((route) => route.path);
				setRoutes([...allRoutes]);
			} else {
				const routes = APP_ROUTES.filter((route) =>
					route.visibleTo.includes(
						getDefaultAccount(user)?.organization.level as LevelType,
					),
				).map((route) => route.path);
				setRoutes([...routes]);
			}
		}
	}, [user]);

	let LayoutComponent = null;
	if (routes.length) {
		const showHeaderAndSideMenu = routes.includes(router.pathname);
		if (showHeaderAndSideMenu && !isEmpty(user)) {
			LayoutComponent = BaseLayout;
		} else if (
			!showHeaderAndSideMenu &&
			router.pathname !== '/login' &&
			router.pathname !== '/_error' &&
			!isEmpty(user)
		) {
			LayoutComponent = PrivateRoute;
		} else {
			LayoutComponent = Fragment;
		}
	} else {
		LayoutComponent = Fragment;
	}

	if ((meLoading || isEmpty(user)) && token) {
		return <Loader />;
	}

	return (
		<LayoutComponent>
			<Component {...pageProps} />
		</LayoutComponent>
	);
}

export default AppContent;
