import React, { useRef, ChangeEvent, FC, useState } from 'react';
import * as Yup from 'yup';
import router from 'next/router';
import { File } from 'buffer';
import Image from 'next/image';
import { isEmpty } from 'lodash';
import { useFormik } from 'formik';
import { useSelector, useDispatch } from 'react-redux';
import { Avatar, Grid, IconButton, Typography, Theme, Divider } from '@mui/material';
import { RootState } from '@/store/slices';
import { GET_AUTH_ME_SUCCESS } from '@/store/actions';
import CameraIcon from '@/assets/icons/Camera.svg';
import { useUserService } from '@/store/services/user.service';
import { PHONE_NUMBER_REGEX, URL_REGEX } from '@/utils/constants';
import { optimizeProfileImg, uploadFile, isSubmitButtonDisabled } from '@/utils/helpers';
import { Button, PhoneNumberInput, SecondaryHeader, TextField } from '@/components';
import useNotification from '@/hooks/useNotification';

const styles = {
	mainContainer: {
		padding: 3,
		backgroundColor: (theme: Theme) => theme.palette.secondary.main,
	},
	container: {
		backgroundColor: '#fff',
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
		borderRadius: '8px',
	},
	divider: {
		borderColor: (theme: Theme) => theme.borderColor.searchField,
	},
	title: {
		color: 'text.primary',
		fontSize: '18px',
		lineHeight: '21.8px',
		padding: '16px 24px',
	},
	avatar: {
		width: 150,
		height: 150,
		margin: 'auto',
		position: 'relative',
		cursor: 'pointer',
	},
	btn: {
		padding: '16px 24px',
	},
};

type PasswordManagementType = {
	newPassword: string;
	confirmPassword: string;
};

const InitialPasswordManagementState: PasswordManagementType = {
	newPassword: '',
	confirmPassword: '',
};

type ProfileInformationType = {
	email: string;
	title: string;
	userName: string;
	pictureUrl: string;
	linkedInUrl: string;
	file: File | string;
	phoneNumber: string | null;
};

const InitialProfileInformationState: ProfileInformationType = {
	email: '',
	title: '',
	userName: '',
	pictureUrl: '',
	phoneNumber: '',
	linkedInUrl: '',
	file: {} as File,
};

const Profile: FC = () => {
	const dispatch = useDispatch();
	const [loading, setLoading] = useState(false);
	const fileInputRef = useRef({} as HTMLInputElement);
	const user = useSelector((state: RootState) => state.me.data);
	const { updateUser, changePassword, isLoadingUsers } = useUserService();
	const [sendNotification] = useNotification();

	const validationPasswordSchema = Yup.object({
		newPassword: Yup.string()
			.required('Password is required')
			.matches(
				/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d!@#$%^&*()\-_=+{};:,<.>?]{8,}$/,
				'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, and one number',
			),
		confirmPassword: Yup.string()
			.required('Confirm Password is required')
			.oneOf([Yup.ref('newPassword'), ''], 'Passwords must match'),
	});

	const validationProfileSchema = Yup.object({
		userName: Yup.string().required('User name is required'),
		title: Yup.string().required('User title is required'),
		email: Yup.string().email('Invalid email').required('Please enter your email'),
		linkedInUrl: Yup.string()
			.matches(URL_REGEX, 'Please enter a correct URL')
			.notRequired(),
		phoneNumber: Yup.string()
			.matches(PHONE_NUMBER_REGEX, 'Invalid phone number format')
			.notRequired(),
	});

	const passwordFormik = useFormik({
		initialValues: InitialPasswordManagementState,
		enableReinitialize: true,
		validationSchema: validationPasswordSchema,
		onSubmit: async (values, { resetForm }) => {
			const result = await changePassword(
				{
					password: values.newPassword,
				},
				'Your password has been changed. You will be redirected to the login screen.',
			);
			if (result) {
				setTimeout(() => {
					resetForm();
					router.push(result.ticket);
					window.localStorage.clear();
				}, 3000);
			}
		},
	});

	const informationFormik = useFormik({
		initialValues: isEmpty(user)
			? InitialProfileInformationState
			: {
					file: '',
					email: user.email,
					userName: user.userName,
					title: user.title,
					pictureUrl: user.pictureUrl,
					phoneNumber: user.phoneNumber,
					linkedInUrl: user.linkedInUrl,
			  },
		enableReinitialize: true,
		validationSchema: validationProfileSchema,
		onSubmit: async (profile) => {
			setLoading(true);
			let imageUrl: string | null = '';
			if (typeof profile.file === 'string') {
				imageUrl = profile.pictureUrl;
			} else {
				try {
					imageUrl = await uploadFile(profile.file as any);
				} catch (error: any) {
					sendNotification({ msg: error.message, variant: 'error' });
					setLoading(false);
					return;
				}
			}
			const payload = {
				email: profile.email,
				title: profile.title.trim(),
				phoneNumber: profile.phoneNumber,
				userName: profile.userName.trim(),
				linkedInUrl: profile.linkedInUrl?.trim(),
				pictureUrl: imageUrl,
			};
			const updatedProfile = await updateUser(user?.id as string, payload);
			if (updatedProfile) {
				dispatch(GET_AUTH_ME_SUCCESS({ result: { ...user, ...updatedProfile } }));
			}
			setLoading(false);
		},
	});

	const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
		if (event.target.files && event.target.files[0]) {
			informationFormik.setValues({
				...informationFormik.values,
				file: event.target.files[0] as unknown as File,
				pictureUrl: URL.createObjectURL(event.target.files[0]),
			});
		}
	};

	const handleImageRemove = () => {
		informationFormik.setValues({
			...informationFormik.values,
			file: '',
			pictureUrl: '',
		});
	};

	const handleDivClick = () => {
		fileInputRef.current.click();
	};

	return (
		<>
			<SecondaryHeader title={'Profile'} showPrimaryBtn={false} />
			<Grid container sx={styles.mainContainer} gap={3}>
				<Grid item xs={12}>
					<Grid container sx={styles.container}>
						<Grid item xs={12}>
							<Typography sx={styles.title}>Profile Information</Typography>
							<Divider flexItem sx={styles.divider} />
						</Grid>
						<Grid item xs={12}>
							<Grid
								container
								p={3}
								gap="41px"
								height="100%"
								justifyContent={{ xs: 'center', md: 'flex-start' }}
							>
								<Grid item>
									<Grid container direction="column" gap={1}>
										<Grid item>
											<input
												type="file"
												accept="image/*"
												onChange={handleImageChange}
												ref={fileInputRef}
												style={{ display: 'none' }}
											/>
											<Avatar
												sx={{
													...styles.avatar,
													overflow: !informationFormik.values.pictureUrl
														? 'unset'
														: 'hidden',
												}}
												alt="image"
												src={optimizeProfileImg(informationFormik.values.pictureUrl)}
												onClick={handleDivClick}
											>
												{!informationFormik.values.pictureUrl && (
													<IconButton
														disableRipple
														sx={{
															position: 'absolute',
															top: -5,
															right: 3,
														}}
													>
														<Image alt="icon" height={30} width={30} src={CameraIcon} />
													</IconButton>
												)}
											</Avatar>
										</Grid>
										<Grid item>
											<Typography color="textSecondary" fontSize="10px" lineHeight="12px">
												Allowed *.jpeg, *.jpg, *.png, *.gif
											</Typography>
										</Grid>
										<Grid item>
											{informationFormik.values.pictureUrl && (
												<Button
													text="Remove Photo"
													variant="outlined"
													color="error"
													onClick={handleImageRemove}
													fullWidth
													disabled={loading}
												/>
											)}
										</Grid>
									</Grid>
								</Grid>
								<Grid item flexGrow={1}>
									<Grid container direction="column" gap={3}>
										<Grid item container spacing={3}>
											<Grid item xs={12} md={4}>
												<TextField
													required
													label="Name"
													id="userName"
													name="userName"
													placeholder="Name"
													onBlur={informationFormik.handleBlur}
													onChange={informationFormik.handleChange}
													value={informationFormik.values.userName}
													error={
														informationFormik.touched.userName &&
														Boolean(informationFormik.errors.userName)
													}
													helperText={
														informationFormik.touched.userName &&
														informationFormik.errors.userName
													}
												/>
											</Grid>
											<Grid item xs={12} md={4}>
												<TextField
													required
													type="text"
													id="title"
													name="title"
													label="User Title"
													placeholder="User Title"
													value={informationFormik.values.title}
													onChange={informationFormik.handleChange}
													onBlur={informationFormik.handleBlur}
													error={
														informationFormik.touched.title &&
														Boolean(informationFormik.errors.title)
													}
													helperText={
														informationFormik.touched.title &&
														informationFormik.errors.title
													}
												/>
											</Grid>
										</Grid>
										<Grid item container spacing={3}>
											<Grid item xs={12} md={4}>
												<TextField
													required
													id="email"
													name="email"
													placeholder="Email"
													label="Email Address"
													onBlur={informationFormik.handleBlur}
													onChange={informationFormik.handleChange}
													value={informationFormik.values.email}
													error={
														informationFormik.touched.email &&
														Boolean(informationFormik.errors.email)
													}
													helperText={
														informationFormik.touched.email &&
														informationFormik.errors.email
													}
												/>
											</Grid>
											<Grid item xs={12} md={4}>
												<TextField
													id="phoneNumber"
													name="phoneNumber"
													label="Phone Number"
													placeholder="Phone Number"
													onBlur={informationFormik.handleBlur}
													onChange={(e) => {
														informationFormik.handleChange(e);
														// Reset phone number validation after user clears the field
														!e.target.value.match(/\d/) &&
															informationFormik.setFieldValue('phoneNumber', '');
													}}
													value={informationFormik.values.phoneNumber || ''}
													error={
														informationFormik.touched.phoneNumber &&
														Boolean(informationFormik.errors.phoneNumber)
													}
													helperText={
														informationFormik.touched.phoneNumber &&
														informationFormik.errors.phoneNumber
													}
													InputProps={{
														inputComponent: PhoneNumberInput,
													}}
												/>
											</Grid>
										</Grid>
										<Grid item container spacing={3}>
											<Grid item xs={12} md={8}>
												<TextField
													type="text"
													id="linkedInUrl"
													name="linkedInUrl"
													label="LinkedIn URL"
													placeholder="LinkedIn URL"
													onChange={informationFormik.handleChange}
													onBlur={informationFormik.handleBlur}
													value={informationFormik.values.linkedInUrl}
													error={
														informationFormik.touched.linkedInUrl &&
														Boolean(informationFormik.errors.linkedInUrl)
													}
													helperText={
														informationFormik.touched.linkedInUrl &&
														informationFormik.errors.linkedInUrl
													}
												/>
											</Grid>
										</Grid>
									</Grid>
								</Grid>
							</Grid>
							<Divider flexItem sx={styles.divider} />
						</Grid>
						<Grid item xs={12}>
							<Grid container justifyContent="right" sx={styles.btn}>
								<Button
									variant="contained"
									text="Update"
									onClick={informationFormik.submitForm}
									disabled={isSubmitButtonDisabled(
										informationFormik.touched,
										informationFormik.errors,
									)}
									loading={loading}
								/>
							</Grid>
						</Grid>
					</Grid>
				</Grid>
				<Grid item xs={12}>
					<Grid container sx={styles.container}>
						<Grid item xs={12}>
							<Typography sx={styles.title}>Password Management</Typography>
							<Divider flexItem sx={styles.divider} />
						</Grid>
						<Grid item xs={12}>
							<Grid container p={3}>
								<Grid item xs={12} md={5}>
									<Grid container direction="column" spacing={3}>
										<Grid item xs={12}>
											<TextField
												required
												type="password"
												id="newPassword"
												name="newPassword"
												label="New Password"
												placeholder="New Password"
												onChange={passwordFormik.handleChange}
												onBlur={passwordFormik.handleBlur}
												value={passwordFormik.values.newPassword}
												error={
													passwordFormik.touched.newPassword &&
													Boolean(passwordFormik.errors.newPassword)
												}
												helperText={
													passwordFormik.touched.newPassword &&
													passwordFormik.errors.newPassword
												}
											/>
										</Grid>
										<Grid item xs={12}>
											<TextField
												required
												type="password"
												id="confirmPassword"
												name="confirmPassword"
												label="Confirm New Password"
												placeholder="Confirm New Password"
												onChange={passwordFormik.handleChange}
												onBlur={passwordFormik.handleBlur}
												value={passwordFormik.values.confirmPassword}
												error={
													passwordFormik.touched.confirmPassword &&
													Boolean(passwordFormik.errors.confirmPassword)
												}
												helperText={
													passwordFormik.touched.confirmPassword &&
													passwordFormik.errors.confirmPassword
												}
											/>
										</Grid>
									</Grid>
								</Grid>
							</Grid>
							<Divider flexItem sx={styles.divider} />
						</Grid>
						<Grid item xs={12}>
							<Grid container justifyContent="right" sx={styles.btn}>
								<Button
									variant="contained"
									text="Update"
									onClick={passwordFormik.submitForm}
									disabled={isSubmitButtonDisabled(
										passwordFormik.touched,
										passwordFormik.errors,
									)}
									loading={isLoadingUsers}
								/>
							</Grid>
						</Grid>
					</Grid>
				</Grid>
			</Grid>
		</>
	);
};

export default Profile;
