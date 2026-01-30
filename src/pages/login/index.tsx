import { SetStateAction, useEffect, useState, KeyboardEvent, CSSProperties } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import auth0 from 'auth0-js';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { RootState } from '@/store/slices';
import TableclothLogo from '@/assets/icons/TableclothLogo.svg';
import { getFullUrl } from '@/utils/helpers';
import { Grid, Typography, Theme } from '@mui/material';
import { TextField, Button } from '@/components';
import useNotification from '@/hooks/useNotification';
import { AUTH0_AUDIENCE, AUTH0_DOMAIN, AUTH0_CLIENT_ID } from '@/utils/constants';
import {
	LOG_IN_PENDING,
	LOG_IN_ERROR,
	SAVE_TOKEN,
	LOG_IN_SUCCESS,
	RESET_LOGOUT,
} from '@/store/actions';
import useSafeReplace from '@/hooks/useSafeReplace';

const styles = {
	container: {
		height: '100vh',
		overflow: 'hidden',
	},
	video: {
		width: '100%',
		height: '100%',
		objectFit: 'cover',
	},
	text: {
		fontSize: '24px',
		fontWeight: '600',
		lineHeight: '28.8px',
		color: 'text.primary',
	},
	forgotPassword: {
		color: (theme: Theme) => theme.palette.primary.main,
		cursor: 'pointer',
		fontSize: '12px',
	},
};

function Login() {
	const router = useRouter();
	const dispatch = useDispatch();
	const [email, setEmail] = useState('');
	const { safeReplace } = useSafeReplace();
	const [password, setPassword] = useState('');

	const user = useSelector((state: RootState) => state.auth);
	const { loading, error } = user;
	const [sendNotification] = useNotification();

	useEffect(() => {
		if (error && !loading) {
			sendNotification({ msg: error.message, variant: 'error' });
		}
	}, [error, loading, sendNotification]);

	useEffect(() => {
		if (user.logout) {
			dispatch(RESET_LOGOUT());
		}
	}, [dispatch, user.logout]);

	useEffect(() => {
		//This is the param that is being returned from the auth0 callback.
		//We are using this to show the user the success message after they have changed their password.
		if (router.asPath.includes('success=true') && !user.token) {
			sendNotification({
				msg: 'You can now login with your updated password.',
				variant: 'success',
			});
		}
	}, [router.asPath, sendNotification, user.token]);

	const handleLogin = () => {
		dispatch(LOG_IN_PENDING());
		const webAuth = new auth0.WebAuth({
			domain: AUTH0_DOMAIN,
			clientID: AUTH0_CLIENT_ID,
			redirectUri: getFullUrl('/'),
		});

		return webAuth.client.login(
			{
				username: email,
				password: password,
				scope: 'openid profile email',
				realm: 'Username-Password-Authentication',
				audience: AUTH0_AUDIENCE,
			},
			(error, authInfo) => {
				if (error) {
					dispatch(LOG_IN_ERROR({ error: error.description }));
				} else {
					dispatch(LOG_IN_SUCCESS());
					dispatch(SAVE_TOKEN({ token: authInfo.accessToken }));
				}
			},
		);
	};

	if (user.token && router.pathname.includes('/login')) {
		const redirectUrl = localStorage.getItem('redirectUrl') || '/';
		safeReplace(redirectUrl.toString());
		return;
	}

	const handleForgotPassword = () => {
		safeReplace('/forgot-password');
	};

	return (
		<Grid container sx={styles.container}>
			<Grid item flex={{ xs: '1', sm: '2', md: '3' }} width="100%" position="relative">
				<video
					src="https://cdn.filestackcontent.com/LTfDyVk8RWkwfxqfo5eG"
					autoPlay
					loop
					muted
					style={styles.video as CSSProperties}
				></video>
			</Grid>
			<Grid
				item
				container
				flex="1"
				alignContent="flex-start"
				px={{ xs: 2, sm: 4, md: 8 }}
				pt="188px"
				gap={5}
			>
				<Image priority src={TableclothLogo} alt="" height={75} />
				<Grid item container direction="column" gap={2}>
					<Grid item>
						<Typography sx={styles.text}>Sign In</Typography>
					</Grid>
					<Grid item>
						<TextField
							name="email"
							label="Email"
							value={email}
							onChange={(e: { target: { value: SetStateAction<string> } }) =>
								setEmail(e.target.value)
							}
						/>
					</Grid>
					<Grid item>
						<TextField
							name="password"
							label="Password"
							value={password}
							onChange={(e: { target: { value: SetStateAction<string> } }) => {
								setPassword(e.target.value);
							}}
							type="password"
							InputProps={{
								onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
									if (e.key === 'Enter') {
										e.preventDefault();
										handleLogin();
									}
								},
							}}
						/>
					</Grid>
					<Grid item>
						<Button text="log in" fullWidth onClick={handleLogin} />
					</Grid>
					<Grid container item justifyContent="flex-end">
						<Typography sx={styles.forgotPassword} onClick={handleForgotPassword}>
							Forgot Password?
						</Typography>
					</Grid>
				</Grid>
			</Grid>
		</Grid>
	);
}

Login.displayName = 'Login';

export default Login;
