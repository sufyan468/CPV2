import React, { useCallback, useEffect, useState } from 'react';
import { Grid } from '@mui/material';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { isEmpty } from 'lodash';
import { getCountries } from '@/utils/helpers';
import {
	TextField,
	Modal,
	Select,
	UploadFile,
	AddressField,
	Autocomplete,
} from '@/components';
import { ORGANIZATION_STATUS } from '@/utils/constants';
import { isSubmitButtonDisabled } from '@/utils/helpers';
import { GeneralPartnerModal } from '@/utils/types';
import { useLimitedPartnerService } from '@/store/services/limitedPartner.service';

type ManageGeneralPartnerModalPropsType = {
	open: boolean;
	title: string;
	btnTitle: string;
	loading?: boolean;
	handleClose: () => void;
	imageUploadProgress: number;
	selectedGeneralPartner: GeneralPartnerModal | null;
	handleGeneralPartner: (
		_generalPartner: GeneralPartnerModal,
		_resetForm: () => void,
	) => void;
};

const InitialGeneralPartnerState = {
	name: '',
	address: '',
	file: {} as File,
	status: '',
	limitedPartner: null,
	aum: '',
	countries: undefined,
};

export const ManageGeneralPartnerModal = (props: ManageGeneralPartnerModalPropsType) => {
	const {
		open,
		handleClose,
		handleGeneralPartner,
		loading,
		title,
		btnTitle,
		imageUploadProgress,
		selectedGeneralPartner,
	} = props;
	const [limitedPartners, setLimitedPartners] = useState([]);
	const { getLimitedPartners: getLimitedPartnersService } = useLimitedPartnerService();

	const validationSchema = Yup.object({
		name: Yup.string().required('Name is required'),
		status: Yup.string().required('Status is required'),
		limitedPartner: Yup.object().notRequired(),
		address: Yup.string().required('Address is required'),
		aum: Yup.number()
			.typeError('Must be a number')
			.positive('Must be a positive number')
			.required('AUM is required'),
		countries: Yup.array().notRequired(),
	});

	const formik = useFormik({
		initialValues: isEmpty(selectedGeneralPartner)
			? InitialGeneralPartnerState
			: selectedGeneralPartner,
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: (values, { resetForm }) => {
			handleGeneralPartner(values, resetForm);
		},
	});

	const handleCloseModal = () => {
		handleClose();
		formik.resetForm();
	};

	const getLimitedPartners = useCallback(async () => {
		const result = await getLimitedPartnersService(1);
		setLimitedPartners(result.data);
	}, [getLimitedPartnersService]);

	useEffect(() => {
		if (open) {
			getLimitedPartners();
		}
	}, [open, getLimitedPartners]);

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
						label="General Partner Name"
						placeholder="General Partner Name"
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
						label="General Partner Image"
						onChange={formik.handleChange}
						progress={imageUploadProgress}
					/>
				</Grid>
				<Grid item xs={12}>
					<Select
						required
						id="status"
						name="status"
						label="General Partner Status"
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
					<Autocomplete
						id="limitedPartner"
						name="limitedPartner"
						label="Limited Partner"
						placeholder="Select Limited Partner"
						value={formik.values.limitedPartner}
						options={limitedPartners}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						error={formik.touched.limitedPartner && Boolean(formik.errors.limitedPartner)}
						helperText={formik.touched.limitedPartner && formik.errors.limitedPartner}
					/>
				</Grid>
				<Grid item xs={12}>
					<TextField
						required
						id="aum"
						name="aum"
						type="text"
						label="AUM (In millions)"
						placeholder="AUM"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.aum}
						error={formik.touched.aum && Boolean(formik.errors.aum)}
						helperText={formik.touched.aum && formik.errors.aum}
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
