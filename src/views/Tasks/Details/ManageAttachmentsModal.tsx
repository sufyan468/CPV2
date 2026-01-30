import { Grid } from '@mui/material';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { Modal, UploadFile } from '@/components';
import { isSubmitButtonDisabled } from '@/utils/helpers';

type ManageAttachmentsModalPropType = {
	open: boolean;
	title: string;
	loading?: boolean;
	actionBtnTitle: string;
	handleClose: () => void;
	submitFiles: (filesData: Record<string, any>, resetForm: () => void) => void;
};

const InitialCreateFilesState = {
	files: [] as File[],
};

export const ManageAttachmentsModal = (props: ManageAttachmentsModalPropType) => {
	const { open, title, actionBtnTitle, loading, handleClose, submitFiles } = props;
	const validationSchema = Yup.object({
		files: Yup.array().min(1, 'Please choose a file'),
	});

	const formik = useFormik({
		initialValues: InitialCreateFilesState,
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: (values, { resetForm }) => {
			submitFiles(values, resetForm);
		},
	});

	const handleSelectFiles = (filesData: Record<string, any>) => {
		formik.setFieldValue('files', [...formik.values.files, ...filesData.files]);
	};

	const handleCloseModal = () => {
		formik.resetForm();
		handleClose();
	};

	return (
		<Modal
			open={open}
			title={title}
			loading={loading}
			handleClose={handleCloseModal}
			actionBtnTitle={actionBtnTitle}
			actionHandler={formik.handleSubmit}
			disabledBtn={isSubmitButtonDisabled(formik.touched, formik.errors)}
		>
			<Grid container spacing={3}>
				<Grid item xs={12}>
					<UploadFile
						required
						name="files"
						label="Files"
						loading={loading}
						allowedImage={false}
						handleFiles={handleSelectFiles}
						files={formik.values.files}
						onChange={formik.handleChange}
						secondaryText="Maximum file size: 20mb"
						helperText={formik.touched.files && formik.errors.files}
						error={formik.touched.files && Boolean(formik.errors.files)}
					/>
				</Grid>
			</Grid>
		</Modal>
	);
};
