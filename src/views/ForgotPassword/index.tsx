import React, { CSSProperties } from 'react';
import * as Yup from 'yup';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { Grid, Theme, Typography } from '@mui/material';
import { useFormik } from 'formik';
import TableclothLogo from '@/assets/icons/TableclothLogo.svg';
import { Button, TextField } from '@/components';
import useSafeReplace from '@/hooks/useSafeReplace';
import { RootState } from '@/store/slices';
import { useUserService } from '@/store/services/user.service';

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
	textLogin: {
		fontSize: '12px',
		color: (theme: Theme) => theme.palette.primary.main,
		cursor: 'pointer',
	},
};

const ForgotPassword = () => {
	const router = useRouter();
	const { safeReplace } = useSafeReplace();
	const { sendResetPasswordLink } = useUserService();
	const user = useSelector((state: RootState) => state.auth);

	const handleLogin = () => {
		safeReplace('/login');
	};

	if (user.token && router.pathname === '/forgot-password') {
		safeReplace('/');
		return <></>;
	}
	const validationSchema = Yup.object({
		email: Yup.string().email('Invalid email').required('Please enter your email'),
	});

	const formik = useFormik!({
		initialValues: { email: '' },
		validationSchema: validationSchema,
		enableReinitialize: true,
		onSubmit: async (values) => {
			sendResetPasswordLink(
				values.email.toLocaleLowerCase().trim(),
				'A password reset link has been sent to your email.',
			);
		},
	});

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
				container
				item
				flex="1"
				alignContent="center"
				px={{ xs: 2, sm: 4, md: 8 }}
				gap={5}
			>
				<Image src={TableclothLogo} alt="" height={75} />
				<Grid container item gap={5}>
					<Grid container direction="column" gap={1.5}>
						<Grid item>
							<Typography sx={styles.text}>Reset Your Password</Typography>
						</Grid>
					</Grid>
					<Grid container direction="column" gap={2}>
						<Grid item>
							<TextField
								id="email"
								name="email"
								label="Email Address"
								placeholder="Email Address"
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.email}
								error={formik.touched.email && Boolean(formik.errors.email)}
								helperText={formik.touched.email && formik.errors.email}
							/>
						</Grid>
						<Grid item>
							<Button text="Send Reset Link" fullWidth onClick={formik.handleSubmit} />
						</Grid>
						<Grid item>
							<Grid container item justifyContent="flex-end">
								<Typography sx={styles.textLogin} onClick={handleLogin}>
									Login Instead
								</Typography>
							</Grid>
						</Grid>
					</Grid>
				</Grid>
			</Grid>
		</Grid>
	);
};

export default ForgotPassword;
