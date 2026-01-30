import Image from 'next/image';
import React, { Fragment, Dispatch, useState } from 'react';
import DeleteIcon from '@mui/icons-material/Delete';
import {
	CircularProgress,
	Grid,
	IconButton,
	Popover,
	Theme,
	Tooltip,
	Typography,
} from '@mui/material';
import DownloadIcon from '@/assets/icons/DownloadColored.svg';
import { Button, DeleteModal, Select } from '@/components';
import { TASK_STATUS, WORKFLOW_STATUS } from '@/utils/enums';
import useNotification from '@/hooks/useNotification';
import { downloadText, getCountries } from '@/utils/helpers';
import initFlatfile from '@/store/services/flatfile/flatfile.service.js';
import { useCpv1SurveyService } from '@/store/services/cpv1SurveyData.service';
import { useSurveyResultService } from '@/store/services/surveyResult.service';
import {
	OrganizationType,
	SurveyResultDataType,
	SurveyResultType,
	TaskType,
	UserType,
} from '@/utils/types';

const styles = {
	dataButtons: {
		position: 'fixed',
		display: 'flex',
		top: 138,
		transition: 'ease-in-out 300ms',
		'& button': {
			cursor: 'pointer',
			color: (theme: Theme) => theme.palette.primary.main,
		},
	},
	loader: {
		color: (theme: Theme) => theme.palette.primary.main,
	},
};

const canDownloadData = (user: UserType | null, task: TaskType) =>
	user &&
	(user.isSuperAdmin ||
		task.approver?.id === user.id ||
		task.assignedUsers?.some((u) => u.id === user.id));

type DataContentProps = {
	task: TaskType;
	surveyName: string;
	changeTaskStatus: (
		status: TASK_STATUS,
		message: string | null,
		workflowStatus: WORKFLOW_STATUS,
	) => void;
	sendToCpv1: (surveyResult: SurveyResultType) => void;
	showingSidebar: boolean;
	surveyResult: SurveyResultType;
	setSurveyResult: Dispatch<React.SetStateAction<SurveyResultType>>;
	resetSurveyResult: () => void;
	user: UserType | null;
};

//TODO: Need it for Download Template Button
// const styles = {
// 	downloadDataButton: {
// 		p: '10px 20px',
// 		border: (theme: Theme) => `1px solid ${theme.borderColor.divider}`,
// 		color: (theme: Theme) => theme.borderColor.divider,
// 	},
// };

export const DataContent = ({
	task,
	surveyName,
	sendToCpv1,
	showingSidebar,
	surveyResult,
	setSurveyResult,
	resetSurveyResult,
	changeTaskStatus,
	user,
}: DataContentProps) => {
	const { id, status } = task;
	const [sendNotification] = useNotification();
	const { cleanResultCpv1, downloadDataFromCpv1 } = useCpv1SurveyService();
	const { saveSurveyResult, deleteSurveyResult } = useSurveyResultService();
	const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
	const [isDeleteResultModalOpen, setIsDeleteResultModalOpen] = useState<boolean>(false);

	let resultData = surveyResult.resultData as SurveyResultDataType;
	const isSubmitted = surveyResult.isSubmitted as boolean;
	const isEmployeeDataSurvey = surveyName === 'Employee Data';

	const handleChangePaid = async (event: { target: { name: string; value: any } }) => {
		resultData = {
			PaidOrEarned: event.target.value,
		};
		const response = await saveSurveyResult(
			{
				task: { id },
				resultData,
			},
			null,
		);
		setSurveyResult({
			...surveyResult,
			id: response.id,
			resultData,
		});
		changeTaskStatus(TASK_STATUS.TODO, null, WORKFLOW_STATUS.SUBMISSION_PENDING);
	};

	const handleUploadData = async () => {
		const organization = task.organization as OrganizationType;
		const formattedCountries = getCountries()
			.filter((item: { id: string }) => organization.countries.includes(item.id))
			.reduce(
				(result, country) => {
					result[country.id] = country.name;
					return result;
				},
				{} as { [key: string]: string },
			);

		const importer = initFlatfile(
			{
				investor:
					organization.level === 'portco' ? organization.gpName : organization.name,
				countries: formattedCountries,
				baseEsg: false,
				displayName: organization.level === 'portco' ? organization.name : '',
			},
			surveyName,
		);

		try {
			const result = await importer.requestDataFromUser();
			importer.displaySuccess('Success!');
			const newSurveyResult = {
				isSubmitted: true,
				resultData: {
					...resultData,
					Flatfile: result.validData,
				},
			};
			const response = await saveSurveyResult(
				{
					task: { id },
					...newSurveyResult,
				},
				null,
			);
			setSurveyResult({
				id: response.id,
				...newSurveyResult,
			});
			changeTaskStatus(task.status as TASK_STATUS, null, WORKFLOW_STATUS.IN_REVIEW);
			sendToCpv1(response);
		} catch (err) {
			// if widget is closed don't show error notification
			if (err) {
				sendNotification({ msg: 'Something went wrong', variant: 'error' });
			}
		}
	};

	const handleDeleteResult = () => {
		deleteSurveyResult({ task: { id } });
		resetSurveyResult();
		closeDeleteResultModal();
		changeTaskStatus(TASK_STATUS.DONE, null, WORKFLOW_STATUS.SUBMISSION_PENDING);
		cleanResultCpv1(surveyResult.id!, task.survey!);
	};

	const openDeleteResultModal = () => {
		setIsDeleteResultModalOpen(true);
	};

	const closeDeleteResultModal = () => {
		setIsDeleteResultModalOpen(false);
	};

	const downloadResult = async (event: React.MouseEvent<HTMLButtonElement>) => {
		setAnchorEl(event.currentTarget);
		const { csv } = await downloadDataFromCpv1(surveyResult.id!, task.survey!);
		if (csv.length) {
			downloadText(csv, 'text/csv', `${task.name}.csv`);
		}
		setAnchorEl(null);
	};

	return (
		<Fragment>
			{status === TASK_STATUS.DONE || isSubmitted ? (
				<Grid container justifyContent="center" alignItems="center" height="100%">
					<Grid item>
						<Typography
							fontSize="18px"
							lineHeight="22px"
							color={(theme: Theme) => theme.textColor.primary}
							mb={2}
						>
							Thank you for uploading your data. Your results have been saved.
						</Typography>
					</Grid>
					<Grid sx={{ ...styles.dataButtons, right: showingSidebar ? 405 : 85 }}>
						{user?.isSuperAdmin && (
							<Tooltip
								title={
									<Typography fontSize={12} sx={{ textTransform: 'none' }}>
										Erase result for this task
									</Typography>
								}
							>
								<IconButton onClick={openDeleteResultModal}>
									<DeleteIcon />
								</IconButton>
							</Tooltip>
						)}
						{canDownloadData(user, task) && (
							<Tooltip
								title={
									<Typography fontSize={12} sx={{ textTransform: 'none' }}>
										Download result for this task
									</Typography>
								}
							>
								<IconButton onClick={downloadResult}>
									<Image src={DownloadIcon} alt="Download Icon" height={18} width={18} />
								</IconButton>
							</Tooltip>
						)}
					</Grid>
				</Grid>
			) : (
				<Grid
					container
					direction="column"
					sx={{
						maxWidth: '480px',
					}}
				>
					<Grid item mb={5}>
						<Typography
							fontSize="18px"
							lineHeight="22px"
							color={(theme: Theme) => theme.textColor.primary}
							mb={2}
						>
							Data Upload
						</Typography>
					</Grid>
					{isEmployeeDataSurvey && (
						<Grid item>
							<Grid container gap={2} mb={5} direction="column">
								<Grid item>
									<Select
										name="PaidOrEarned"
										label="Does this data reflect when employees earn income, or when they are paid?"
										placeholder="Select Response"
										value={resultData.PaidOrEarned}
										onChange={handleChangePaid}
										options={[
											{
												id: 'paid',
												name: 'Paid Income',
											},
											{
												id: 'earned',
												name: 'Earned Income',
											},
										]}
									/>
								</Grid>
							</Grid>
						</Grid>
					)}
					<Grid item>
						<Grid container gap={1}>
							{/* TODO: Need it for Download Template Button
							<Grid item>
								<Button text="Download Data Template" variant="outlined" customStyles={styles.downloadDataButton} />
							</Grid> */}
							<Grid item>
								<Button
									text="Upload Data"
									variant="contained"
									onClick={handleUploadData}
									disabled={isEmployeeDataSurvey ? !resultData.PaidOrEarned : false}
								/>
							</Grid>
						</Grid>
					</Grid>
				</Grid>
			)}
			<DeleteModal
				actionBtnTitle="Confirm"
				open={isDeleteResultModalOpen}
				handleClose={closeDeleteResultModal}
				handleDelete={handleDeleteResult}
				title="Delete Result?"
				entityName="this task's result"
			/>
			<Popover
				open={!!anchorEl}
				anchorEl={anchorEl}
				onClose={() => setAnchorEl(null)}
				anchorOrigin={{
					vertical: 'bottom',
					horizontal: 'right',
				}}
				transformOrigin={{
					vertical: 'top',
					horizontal: 'right',
				}}
			>
				<Grid container direction="column" alignItems="center" p={1.5}>
					<CircularProgress sx={styles.loader} size={28} />
					<Typography
						textAlign="center"
						fontSize="14px"
						lineHeight="17px"
						color={(theme: Theme) => theme.textColor.primary}
						mt={2}
					>
						Your file should download momentarily.
						<br />
						For large files this might take a minute
					</Typography>
				</Grid>
			</Popover>
		</Fragment>
	);
};

export default DataContent;
