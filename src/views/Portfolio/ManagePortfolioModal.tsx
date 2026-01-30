import React, { useEffect } from 'react';
import { Grid } from '@mui/material';
import * as Yup from 'yup';
import { isEmpty } from 'lodash';
import { useFormik } from 'formik';
import {
	TextField,
	Modal,
	Select,
	DatePicker,
	AddressField,
	Autocomplete,
} from '@/components';
import { COMPANY_STATUS } from '@/utils/constants';
import { getCountries, isSubmitButtonDisabled } from '@/utils/helpers';
import { PortcoType, SelectOptionsType } from '@/utils/types';

type ManagePortfolioCompanyModalPropsType = {
	open: boolean;
	title: string;
	btnTitle: string;
	loading?: boolean;
	handleClose: () => void;
	submitPortco: (_portco: PortcoType, _resetForm: () => void) => void;
	phaseOptions: Record<string, any>[];
	industryOptions: Record<string, any>[];
	investmentTypeOptions: Record<string, any>[];
	generalPartnerOptions: Record<string, any>[];
	fundOptions: Record<string, any>[];
	selectedPortco: PortcoType | null;
	isLoadingOrganizations: boolean;
	handleSearchGPs?: (_arg: string) => void;
	handleGetFundsByGPId: (_id: string) => void;
};

const InitialPortcoState = {
	name: '',
	generalPartner: null,
	address: '',
	countries: undefined,
	portco: {
		fund: null,
		phase: '',
		homeOfficeAddress: '',
		industry: '',
		status: '',
		investmentAmount: '',
		investmentType: '',
		investmentDate: '',
	},
};

const validationSchema = Yup.object({
	name: Yup.string().required('Name is required'),
	generalPartner: Yup.object().required('General partner is required'),
	address: Yup.string().notRequired(),
	portco: Yup.object().shape({
		fund: Yup.object().required('Fund is required'),
		phase: Yup.string().notRequired(),
		industry: Yup.string().notRequired(),
		status: Yup.string().notRequired(),
		homeOfficeAddress: Yup.string().notRequired(),
		investmentAmount: Yup.number()
			.typeError('Must be a number')
			.positive('Must be a positive number')
			.notRequired(),
		investmentType: Yup.string().notRequired(),
		investmentDate: Yup.date().notRequired(),
		countries: Yup.array().notRequired(),
	}),
});

export const ManagePortfolioModal = (props: ManagePortfolioCompanyModalPropsType) => {
	const {
		open,
		handleClose,
		submitPortco,
		loading,
		title,
		btnTitle,
		phaseOptions,
		industryOptions,
		investmentTypeOptions,
		generalPartnerOptions,
		fundOptions,
		isLoadingOrganizations,
		handleSearchGPs,
		handleGetFundsByGPId,
		selectedPortco,
	} = props;

	const formik = useFormik({
		initialValues: isEmpty(selectedPortco) ? InitialPortcoState : selectedPortco,
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: (values, { resetForm }) => {
			submitPortco(values, resetForm);
		},
	});

	const handleCloseModal = () => {
		handleClose();
		formik.resetForm();
	};

	useEffect(() => {
		if (formik.values.generalPartner) {
			handleGetFundsByGPId(formik.values.generalPartner?.['id']);
		}
	}, [formik.values.generalPartner, handleGetFundsByGPId]);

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
						name="name"
						id="name"
						label="Portfolio Company Name"
						placeholder="Portfolio Company Name"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.name}
						error={formik.touched.name && Boolean(formik.errors.name)}
						helperText={formik.touched.name && formik.errors.name}
					/>
				</Grid>
				<Grid item container spacing={3}>
					<Grid item xs={6}>
						<Autocomplete
							required
							id="generalPartner"
							name="generalPartner"
							label="Associated General Partner"
							placeholder="Select General Partner"
							options={generalPartnerOptions}
							loading={isLoadingOrganizations}
							value={formik.values.generalPartner}
							onInputChange={handleSearchGPs}
							onChange={(e) => {
								formik.handleChange(e);
								formik.setFieldValue('portco.fund', null);
							}}
							onBlur={formik.handleBlur}
							error={
								formik.touched.generalPartner && Boolean(formik.errors.generalPartner)
							}
							helperText={formik.touched.generalPartner && formik.errors.generalPartner}
						/>
					</Grid>
					<Grid item xs={6}>
						<Autocomplete
							required
							id="fund"
							name="portco.fund"
							label="Associated Fund"
							placeholder="Select Associated Fund"
							disabled={!formik.values.generalPartner}
							options={fundOptions}
							value={formik.values.portco.fund}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							error={formik.touched.portco?.fund && Boolean(formik.errors.portco?.fund)}
							helperText={formik.touched.portco?.fund && formik.errors.portco?.fund}
						/>
					</Grid>
				</Grid>
				<Grid item xs={12}>
					<Select
						id="phase"
						name="portco.phase"
						label="Phase"
						placeholder="Select Phase"
						options={phaseOptions}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.portco.phase}
						error={formik.touched.portco?.phase && Boolean(formik.errors.portco?.phase)}
						helperText={formik.touched.portco?.phase && formik.errors.portco?.phase}
					/>
				</Grid>
				<Grid item xs={12}>
					<Select
						id="industry"
						name="portco.industry"
						label="Industry"
						placeholder="Select Industry"
						options={industryOptions}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.portco.industry}
						error={
							formik.touched.portco?.industry && Boolean(formik.errors.portco?.industry)
						}
						helperText={formik.touched.portco?.industry && formik.errors.portco?.industry}
					/>
				</Grid>
				<Grid item xs={12}>
					<Select
						id="status"
						name="portco.status"
						label="Portfolio Company Status"
						placeholder="Select Status"
						options={COMPANY_STATUS}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.portco.status}
						error={formik.touched.portco?.status && Boolean(formik.errors.portco?.status)}
						helperText={formik.touched.portco?.status && formik.errors.portco?.status}
					/>
				</Grid>
				<Grid item xs={12}>
					<AddressField
						id="address"
						type="text"
						label="City"
						name="address"
						placeholder="City"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.address}
						error={formik.touched.address && Boolean(formik.errors.address)}
						helperText={formik.touched.address && formik.errors.address}
					/>
				</Grid>
				<Grid item xs={12}>
					<AddressField
						id="homeOfficeAddress"
						type="text"
						label="Home Office City"
						name="portco.homeOfficeAddress"
						placeholder="City"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.portco.homeOfficeAddress}
						error={
							formik.touched.portco?.homeOfficeAddress &&
							Boolean(formik.errors.portco?.homeOfficeAddress)
						}
						helperText={
							formik.touched.portco?.homeOfficeAddress &&
							formik.errors.portco?.homeOfficeAddress
						}
					/>
				</Grid>
				<Grid item xs={12}>
					<TextField
						id="investmentAmount"
						name="portco.investmentAmount"
						label="Investment Amount (In millions)"
						placeholder="Amount"
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.portco.investmentAmount}
						error={
							formik.touched.portco?.investmentAmount &&
							Boolean(formik.errors.portco?.investmentAmount)
						}
						helperText={
							formik.touched.portco?.investmentAmount &&
							formik.errors.portco?.investmentAmount
						}
					/>
				</Grid>
				<Grid item container spacing={3}>
					<Grid item xs={6}>
						<DatePicker
							id="investmentDate"
							name="portco.investmentDate"
							label="Investment Date"
							placeholder="Select Date"
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.portco.investmentDate}
							error={
								formik.touched.portco?.investmentDate &&
								Boolean(formik.errors.portco?.investmentDate)
							}
							helperText={
								formik.touched.portco?.investmentDate &&
								formik.errors.portco?.investmentDate
							}
						/>
					</Grid>
					<Grid item xs={6}>
						<Select
							id="investmentType"
							name="portco.investmentType"
							label="Investment Type"
							placeholder="Select Type"
							optionKey="type"
							options={investmentTypeOptions}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.portco.investmentType}
							error={
								formik.touched.portco?.investmentType &&
								Boolean(formik.errors.portco?.investmentType)
							}
							helperText={
								formik.touched.portco?.investmentType &&
								formik.errors.portco?.investmentType
							}
						/>
					</Grid>
				</Grid>
				<Grid item xs={12}>
					<Autocomplete
						id="countries"
						name="countries"
						label="Countries"
						multiple={true}
						placeholder="Select Countries"
						value={formik.values?.countries as SelectOptionsType[]}
						options={getCountries()}
						onChange={formik.handleChange}
					/>
				</Grid>
			</Grid>
		</Modal>
	);
};
