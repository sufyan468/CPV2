import React, { useEffect } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { isEmpty } from 'lodash';
import { Grid, Typography } from '@mui/material';
import { TextField, Modal, Select, Autocomplete } from '@/components';
import {
	MONTH_OPTIONS,
	QUARTER_OPTIONS,
	TIME_PERIOD_OPTIONS,
	YEAR_OPTIONS,
} from '@/utils/constants';
import { isSubmitButtonDisabled } from '@/utils/helpers';
import {
	CreateDashboardType,
	DashboardType,
	EntityType,
	LookerTemplateType,
	RoleType,
	UserType,
} from '@/utils/types';

type ManageDashboardPropsType = {
	btnTitle: string;
	dashboardData: DashboardType | null;
	handleClose: () => void;
	handleSaveDashboard: (_arg: CreateDashboardType, _resetForm: () => void) => void;
	handleSearchOrganizations?: (_arg?: string, _level?: string) => void;
	handleOrganizationUsers: (_arg: string) => void;
	handleSearchRoles?: (_arg?: string) => void;
	loading?: boolean;
	loadingOrganizations?: boolean;
	loadingRoles?: boolean;
	loadingUsers?: boolean;
	lookerTemplatesData: LookerTemplateType[];
	open: boolean;
	organizationsOptions: EntityType[];
	usersOptions: UserType[];
	userRolesOptions: RoleType[];
	title: string;
};

const ManageDashboardModal = (props: ManageDashboardPropsType) => {
	const {
		btnTitle,
		dashboardData,
		handleClose,
		handleSaveDashboard,
		handleSearchOrganizations,
		handleOrganizationUsers,
		handleSearchRoles,
		loading = false,
		loadingOrganizations,
		loadingRoles,
		loadingUsers,
		lookerTemplatesData,
		open,
		organizationsOptions,
		usersOptions,
		userRolesOptions,
		title,
	} = props;

	const initialCreateDashboardState: CreateDashboardType = {
		name: '',
		lookerTemplate: null,
		entity: null,
		visibleToUsers: [],
		visibleToRoles: [],
		year: '',
		timePeriod: '',
		correspondingNumber: '',
	};

	const validationSchema = Yup.object({
		name: Yup.string().required('Name is required'),
		lookerTemplate: Yup.object().required('Looker template is required'),
		entity: Yup.object().required('Entity is required'),
		year: Yup.string()
			.matches(/^\d{4}$/, 'Year must have 4 digits')
			.required('Year is required'),
		timePeriod: Yup.string().required('Please select a cadence'),
		correspondingNumber: Yup.string().required('Please select a time period'),
	});

	const formik = useFormik({
		initialValues: isEmpty(dashboardData)
			? initialCreateDashboardState
			: {
					...dashboardData,
					lookerTemplate:
						lookerTemplatesData.find(
							(item) => item.id === Number(dashboardData.lookerTemplateId),
						)! || null,
					entity:
						organizationsOptions.find(
							(option) =>
								option.id === (dashboardData.fund?.id ?? dashboardData.organization?.id),
						)! || null,
					...{
						...dashboardData.period,
						year: dashboardData.period.year.toString(),
					},
			  },
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: (values, { resetForm }) => {
			handleSaveDashboard(values, resetForm);
		},
	});

	const handleCloseModal = () => {
		handleClose();
		formik.resetForm();
	};

	useEffect(() => {
		if (formik.values.entity) handleOrganizationUsers(formik.values.entity.id);
	}, [formik.values.entity, handleOrganizationUsers]);

	return (
		<Modal
			title={title}
			open={open}
			handleClose={handleCloseModal}
			actionBtnTitle={btnTitle}
			actionHandler={formik.handleSubmit}
			disabledBtn={isSubmitButtonDisabled(formik.touched, formik.errors)}
			loading={loading}
		>
			<Grid container direction="column" spacing={3}>
				<Grid item>
					<TextField
						required
						id="name"
						name="name"
						label="Dashboard Name"
						placeholder="Dashboard Name"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.name}
						error={formik.touched.name && Boolean(formik.errors.name)}
						helperText={formik.touched.name && formik.errors.name}
					/>
				</Grid>
				<Grid item>
					<Autocomplete
						required
						id={'lookerTemplate'}
						name={'lookerTemplate'}
						label="Looker Template"
						placeholder="Select Template"
						value={formik.values.lookerTemplate}
						options={lookerTemplatesData}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						error={formik.touched.lookerTemplate && Boolean(formik.errors.lookerTemplate)}
						helperText={formik.touched.lookerTemplate && formik.errors.lookerTemplate}
					/>
				</Grid>
				<Grid item container direction="column" spacing={2}>
					<Grid item>
						<Typography fontSize="18px" lineHeight="21.6px" color="text.primary">
							Period
						</Typography>
					</Grid>
					<Grid item>
						<Grid container direction="column" gap={2}>
							<Grid item container alignItems="baseline" spacing={2} wrap="nowrap">
								<Grid item container spacing={1}>
									<Grid item xs={12} md={4}>
										<TextField
											required
											type="number"
											id="year"
											name="year"
											label="Year"
											placeholder="Select Year"
											onChange={formik.handleChange}
											value={formik.values.year}
											onBlur={formik.handleBlur}
											error={formik.touched.year && Boolean(formik.errors.year)}
											helperText={formik.touched.year && formik.errors.year}
										/>
									</Grid>
									<Grid item xs={12} md={4}>
										<Select
											required
											id="timePeriod"
											name="timePeriod"
											label="Cadence"
											placeholder="Select Cadence"
											value={formik.values.timePeriod}
											options={TIME_PERIOD_OPTIONS}
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											error={
												formik.touched.timePeriod && Boolean(formik.errors.timePeriod)
											}
											helperText={formik.touched.timePeriod && formik.errors.timePeriod}
										/>
									</Grid>
									<Grid item xs={12} md={4}>
										<Select
											required
											disabled={formik.values.timePeriod === ''}
											id="correspondingNumber"
											name="correspondingNumber"
											label={'Time Period'}
											placeholder="Select Time Period"
											value={formik.values.correspondingNumber}
											options={
												formik.values.timePeriod === 'quarterly'
													? QUARTER_OPTIONS
													: formik.values.timePeriod === 'monthly'
													  ? MONTH_OPTIONS
													  : YEAR_OPTIONS
											}
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											error={
												formik.touched.correspondingNumber &&
												Boolean(formik.errors.correspondingNumber)
											}
											helperText={
												formik.touched.correspondingNumber &&
												formik.errors.correspondingNumber
											}
										/>
									</Grid>
								</Grid>
							</Grid>
						</Grid>
					</Grid>
				</Grid>
				<Grid item>
					<Autocomplete
						required
						id="entity"
						name="entity"
						label="Entity"
						placeholder="Search & Select Entity"
						options={organizationsOptions}
						groupByLevel={true}
						loading={loadingOrganizations}
						value={formik.values.entity}
						onInputChange={handleSearchOrganizations}
						onChange={(event) => {
							formik.handleChange(event);
							formik.setFieldValue('visibleToUsers', []);
						}}
						onBlur={formik.handleBlur}
						error={formik.touched.entity && Boolean(formik.errors.entity)}
						helperText={formik.touched.entity && formik.errors.entity}
					/>
				</Grid>
				<Grid item>
					<Autocomplete
						id="visibleToUsers"
						name="visibleToUsers"
						label="Visible to Users"
						placeholder="Add Users"
						multiple
						optionKey="userName"
						loading={loadingUsers}
						value={formik.values.visibleToUsers}
						options={usersOptions}
						onChange={formik.handleChange}
					/>
				</Grid>
				<Grid item>
					<Autocomplete
						id="visibleToRoles"
						name="visibleToRoles"
						label="Visible to Roles"
						placeholder="Add User Role"
						multiple
						loading={loadingRoles}
						value={formik.values.visibleToRoles}
						options={userRolesOptions}
						onInputChange={handleSearchRoles}
						onChange={formik.handleChange}
					/>
				</Grid>
			</Grid>
		</Modal>
	);
};

export default ManageDashboardModal;
