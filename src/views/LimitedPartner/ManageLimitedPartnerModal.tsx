import React from 'react';
import { Grid } from '@mui/material';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { isEmpty } from 'lodash';
import {
	TextField,
	Modal,
	Select,
	UploadFile,
	AddressField,
	Autocomplete,
} from '@/components';
import { ORGANIZATION_STATUS } from '@/utils/constants';
import { LimitedPartnerModal } from '@/utils/types';
import { isSubmitButtonDisabled, getCountries } from '@/utils/helpers';

type ManageLimitedPartnerModalPropsType = {
	open: boolean;
	title: string;
	btnTitle: string;
	loading?: boolean;
	handleClose: () => void;
	imageUploadProgress: number;
	selectedLimitedPartner: LimitedPartnerModal | null;
	handleLimitedPartner: (_arg: LimitedPartnerModal, _resetForm: () => void) => void;
};

const InitialLimitedPartnerState = {
	name: '',
	address: '',
	file: {} as File,
	countries: undefined,
	status: '',
};

export const ManageLimitedPartnerModal = (props: ManageLimitedPartnerModalPropsType) => {
	const {
		open,
		handleClose,
		handleLimitedPartner,
		loading,
		title,
		btnTitle,
		selectedLimitedPartner,
		imageUploadProgress,
	} = props;

	const validationSchema = Yup.object({
		name: Yup.string().required('Name is required'),
		status: Yup.string().required('Status is required'),
		address: Yup.string().required('Address is required'),
		countries: Yup.array().notRequired(),
	});

	const formik = useFormik({
		initialValues: isEmpty(selectedLimitedPartner)
			? InitialLimitedPartnerState
			: selectedLimitedPartner,
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: (values, { resetForm }) => {
			handleLimitedPartner(values, resetForm);
		},
	});

	const handleCloseModal = () => {
		handleClose();
		formik.resetForm();
	};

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
			<Grid container spacing={2.8}>
				<Grid item xs={12}>
					<TextField
						required
						id="name"
						name="name"
						type="text"
						label="Limited Partner Name"
						placeholder="Limited Partner Name"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.name}
						error={formik.touched.name && Boolean(formik.errors.name)}
						helperText={formik.touched.name && formik.errors.name}
					/>
				</Grid>
				<Grid item xs={12}>
					<UploadFile
						name="file"
						loading={loading}
						files={formik.values.file}
						label="Limited Partner Image"
						onChange={formik.handleChange}
						progress={imageUploadProgress}
					/>
				</Grid>
				<Grid item xs={12}>
					<Select
						required
						id="status"
						name="status"
						label="Limited Partner Status"
						placeholder="Select Status"
						value={formik.values.status}
						options={ORGANIZATION_STATUS}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						error={formik.touched.status && Boolean(formik.errors.status)}
						helperText={formik.touched.status && formik.errors.status}
					/>
				</Grid>
				<Grid item xs={12}>
					<AddressField
						required
						id="address"
						label="Address"
						name="address"
						placeholder="Address"
						onChange={(event) => {
							formik.setFieldValue('address', event.target.value);
						}}
						onBlur={formik.handleBlur}
						value={formik.values.address}
						error={formik.touched.address && Boolean(formik.errors.address)}
						helperText={formik.touched.address && formik.errors.address}
					/>
				</Grid>
				<Grid item xs={12}>
					<Autocomplete
						id="countries"
						name="countries"
						label="Countries"
						multiple={true}
						placeholder="Select Countries"
						value={formik.values?.countries}
						options={getCountries()}
						onChange={formik.handleChange}
					/>
				</Grid>
			</Grid>
		</Modal>
	);
};
