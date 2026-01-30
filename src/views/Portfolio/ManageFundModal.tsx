import React from 'react';
import { Grid } from '@mui/material';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { isEmpty } from 'lodash';
import { TextField, Modal, UploadFile, Autocomplete } from '@/components';
import { FundType } from '@/utils/types';
import { isSubmitButtonDisabled } from '@/utils/helpers';

type ManageFundModalPropsType = {
	open: boolean;
	handleClose: () => void;
	loading?: boolean;
	title: string;
	btnTitle: string;
	submitFund: (_arg: FundType, _resetForm: () => void) => void;
	selectedFund: FundType | null;
	generalPartnerOptions: Record<string, any>[];
	isLoadingOrganizations: boolean;
	handleSearchOrganizations?: (_arg: string) => void;
};

const InitialFundState = {
	name: '',
	file: {} as File,
	generalPartner: null,
	investmentAmount: '',
};

export const ManageFundModal = (props: ManageFundModalPropsType) => {
	const {
		open,
		handleClose,
		submitFund,
		loading,
		title,
		btnTitle,
		selectedFund,
		handleSearchOrganizations,
		isLoadingOrganizations,
		generalPartnerOptions,
	} = props;

	const validationSchema = Yup.object({
		name: Yup.string().required('Name is required'),
		generalPartner: Yup.object().required('General partner is required'),
	});

	const formik = useFormik({
		initialValues: isEmpty(selectedFund) ? InitialFundState : selectedFund,
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: (values, { resetForm }) => {
			submitFund(values, resetForm);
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
						label="Fund Name"
						placeholder="Fund Name"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.name}
						error={formik.touched.name && Boolean(formik.errors.name)}
						helperText={formik.touched.name && formik.errors.name}
					/>
				</Grid>
				<Grid item xs={12}>
					<Autocomplete
						required
						id="generalPartner"
						name="generalPartner"
						label="Associated General Partner"
						placeholder="Select General Partner"
						options={generalPartnerOptions}
						loading={isLoadingOrganizations}
						value={formik.values.generalPartner}
						onInputChange={handleSearchOrganizations}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						error={formik.touched.generalPartner && Boolean(formik.errors.generalPartner)}
						helperText={formik.touched.generalPartner && formik.errors.generalPartner}
					/>
				</Grid>
				<Grid item xs={12}>
					<UploadFile
						label="Fund Image"
						files={formik.values?.file || ''}
						name="file"
						onChange={formik.handleChange}
					/>
				</Grid>
				<Grid item xs={12}>
					<TextField
						id="investmentAmount"
						name="investmentAmount"
						label="Investment Amount (In millions)"
						placeholder="Amount"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.investmentAmount}
						error={
							formik.touched.investmentAmount && Boolean(formik.errors.investmentAmount)
						}
						helperText={formik.touched.investmentAmount && formik.errors.investmentAmount}
					/>
				</Grid>
			</Grid>
		</Modal>
	);
};
