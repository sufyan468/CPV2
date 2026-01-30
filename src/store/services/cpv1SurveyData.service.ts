import { useAxios } from '@/hooks/useAxios';
import { CPV1_API_URL, SKIP_BIGQUERY } from '@/utils/constants';
import { SurveyResultCPV1PayloadType } from '@/utils/types';

export const useCpv1SurveyService = () => {
	const { post, isLoading } = useAxios(CPV1_API_URL);

	const cleanResultCpv1 = (surveyResultId: string, surveyId: string) => {
		if (SKIP_BIGQUERY) return;
		post(
			'/survey-results/destroy-from-cpv2',
			{
				cpv2_survey_result_id: surveyResultId,
				survey_id: surveyId,
			},
			null,
		);
	};

	const downloadDataFromCpv1 = (surveyResultId: string, surveyId: string) => {
		if (SKIP_BIGQUERY) return;
		return post(
			'/survey-results/download-to-cpv2',
			{
				cpv2_survey_result_id: surveyResultId,
				survey_id: surveyId,
			},
			null,
		);
	};

	const sendSurveyDataToCpv1 = (
		data: SurveyResultCPV1PayloadType,
		message?: string | null,
	) => {
		if (SKIP_BIGQUERY) return;
		post('/survey-results/upload-from-cpv2', data, message);
	};

	return { cleanResultCpv1, downloadDataFromCpv1, sendSurveyDataToCpv1, isLoading };
};
