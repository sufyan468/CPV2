import Image from 'next/image';
import React, { Dispatch, useEffect, useState, useMemo } from 'react';
import { debounce } from 'lodash';
import { Survey } from 'survey-react-ui';
import { Model, SurveyModel, setLicenseKey as setSurveyJSLicense } from 'survey-core';
import { SurveyPDF } from 'survey-pdf';
import { Menu } from '@/components';
import DownloadIcon from '@/assets/icons/DownloadColored.svg';
import { Grid, IconButton, Tooltip, Typography } from '@mui/material';
import { SURVEYJS_LICENSE_KEY } from '@/utils/constants';
import { SurveyType, SurveyResultType, TaskType } from '@/utils/types';
import { TASK_STATUS, WORKFLOW_STATUS } from '@/utils/enums';
import UndoIcon from '@mui/icons-material/Undo';
import { Theme } from '@mui/material/styles';
import { useCpv1SurveyService } from '@/store/services/cpv1SurveyData.service';
import { useSurveyResultService } from '@/store/services/surveyResult.service';

import 'survey-core/defaultV2.min.css';

setSurveyJSLicense(SURVEYJS_LICENSE_KEY);

const styles = {
	surveyButtons: {
		position: 'fixed',
		display: 'flex',
		top: 138,
		transition: 'ease-in-out 300ms',
		'& button': {
			cursor: 'pointer',
			color: (theme: Theme) => theme.palette.primary.main,
		},
	},
};

const savePdf = (
	survey: SurveyType,
	surveyJSData: JSON,
	showInvisibleElements: boolean,
) => {
	const json = JSON.parse(survey.json);
	json.logo = '/TableclothLogo.svg';
	json.logoWidth = 202;
	json.logoHeight = 76;
	const surveyPdf = new SurveyPDF(json, {
		format: 'a3',
	});
	// Adds copyright and page number to the footer
	surveyPdf.onRenderFooter.add((_, canvas: any) => {
		canvas.drawText({
			text: `© ${new Date().getFullYear()} Tablecloth.io`,
			fontSize: 13,
		});
		canvas.drawText({
			text: 'Page ' + canvas.pageNumber + ' of ' + canvas.pageCount,
			fontSize: 10,
			horizontalAlign: 'right',
			verticalAlign: 'bottom',
			margins: { right: 15 },
		});
	});
	surveyPdf.showInvisibleElements = showInvisibleElements;
	surveyPdf.data = surveyJSData;
	surveyPdf.save(survey.name);
};

type SurveyContentType = {
	task: TaskType;
	survey: SurveyType;
	taskStatus?: TASK_STATUS;
	changeTaskStatus: (
		status: TASK_STATUS,
		message: string | null,
		workflowStatus: WORKFLOW_STATUS,
	) => void;
	sendToCpv1: (surveyResult: SurveyResultType) => void;
	showingSidebar: boolean;
	surveyResult: SurveyResultType;
	setSurveyResult: Dispatch<React.SetStateAction<SurveyResultType>>;
};

const SurveyContent = ({
	task,
	survey,
	taskStatus,
	sendToCpv1,
	changeTaskStatus,
	showingSidebar,
	surveyResult,
	setSurveyResult,
}: SurveyContentType) => {
	const surveyJSON = useMemo(() => new Model(survey.json), [survey.json]);
	const { cleanResultCpv1 } = useCpv1SurveyService();
	const { saveSurveyResult } = useSurveyResultService();
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const currentPageNo = surveyResult.currentPageNo as number;
	const resultData = surveyResult.resultData as JSON;
	const isSubmitted = surveyResult.isSubmitted as boolean;

	surveyJSON.taskStatus = taskStatus;

	const isSurveyCompleted = () => (surveyJSON as Record<string, any>).isCompleted;

	const saveResult = async (
		resultData: Record<string, any>,
		status: TASK_STATUS,
		message: string | null,
		currentPageNo?: number,
		isSubmitted = false,
	) => {
		const newSurveyResult = {
			isSubmitted,
			resultData,
			currentPageNo,
		};
		const result = await saveSurveyResult(
			{ task: { id: task.id }, ...newSurveyResult },
			null,
		);
		setSurveyResult({
			id: result.id,
			...newSurveyResult,
		});
		await changeTaskStatus(status, message, WORKFLOW_STATUS.IN_REVIEW);
		return result;
	};

	const debounceFunction = debounce((result: SurveyModel) => {
		if (!isSurveyCompleted()) {
			saveResult(result.data, surveyJSON.taskStatus, null, surveyJSON.currentPageNo);
		}
	}, 1000);

	const handleChange = (result: SurveyModel) => {
		if (surveyJSON.isUpdateValueTextOnTyping) {
			debounceFunction(result);
		}
	};

	const handleSurveyComplete = async (sender: SurveyModel) => {
		const surveyResult = await saveResult(
			sender.data,
			TASK_STATUS.IN_PROGRESS,
			'Survey Completed',
			surveyJSON.currentPageNo,
			true,
		);
		sendToCpv1(surveyResult);
	};

	const handleSurveyReopen = () => {
		(surveyJSON as Record<string, any>).isCompleted = false;
		setSurveyResult({
			...surveyResult,
			isSubmitted: false,
		});
		saveSurveyResult({ task: { id: task.id }, isSubmitted: false }, null);
		changeTaskStatus(TASK_STATUS.DONE, null, WORKFLOW_STATUS.SUBMISSION_PENDING);
		cleanResultCpv1(surveyResult.id!, task.survey!);
	};

	const onCurrentPageChanged = (result: SurveyModel) => {
		const { currentPageNo } = surveyJSON;
		saveResult(result.data, surveyJSON.taskStatus, null, currentPageNo);
	};

	useEffect(() => {
		if (surveyJSON) {
			surveyJSON.data = resultData;
			surveyJSON.currentPageNo = currentPageNo ?? 0;
			surveyJSON.textUpdateMode = 'onTyping';
			surveyJSON.onValueChanged.add(handleChange);
			surveyJSON.onCompleting.add(handleSurveyComplete);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [surveyJSON]);

	return (
		<Grid container justifyContent="center" alignItems="center" height="100%">
			{isSubmitted || isSurveyCompleted() ? (
				<Grid item>
					<Typography
						fontSize="18px"
						lineHeight="22px"
						color={(theme: Theme) => theme.textColor.primary}
						mb={2}
					>
						Thank you for completing the survey. Your results have been saved.
					</Typography>
				</Grid>
			) : (
				<Survey model={surveyJSON} onCurrentPageChanged={onCurrentPageChanged} />
			)}
			<Grid sx={{ ...styles.surveyButtons, right: showingSidebar ? 405 : 85 }}>
				{(isSubmitted || isSurveyCompleted()) && (
					<Tooltip
						title={
							<Typography fontSize={12} sx={{ textTransform: 'none' }}>
								Reopen this survey (keep answers)
							</Typography>
						}
					>
						<IconButton onClick={handleSurveyReopen}>
							<UndoIcon />
						</IconButton>
					</Tooltip>
				)}
				<Tooltip
					title={
						<Typography fontSize={12} sx={{ textTransform: 'none' }}>
							Save survey PDF
						</Typography>
					}
				>
					<IconButton onClick={(event) => setAnchorEl(event.currentTarget)}>
						<Image src={DownloadIcon} alt="Download Icon" height={18} width={18} />
					</IconButton>
				</Tooltip>
			</Grid>
			<Menu
				items={[
					{
						name: 'Visible Questions',
						onClick: () => savePdf(survey, surveyJSON.data, false),
					},
					{
						name: 'All Questions',
						onClick: () => savePdf(survey, surveyJSON.data, true),
					},
				]}
				anchorEl={anchorEl}
				handleClose={() => setAnchorEl(null)}
			/>
		</Grid>
	);
};

export default SurveyContent;
