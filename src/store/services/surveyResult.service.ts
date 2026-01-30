import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';
import { SurveyResultType } from '@/utils/types';

export const useSurveyResultService = () => {
	const { post, get, remove, isLoading } = useAxios();

	const getSurveyResultByTaskId = useCallback(
		(id: string) => get(`/survey-results?taskId=${id}`),
		[get],
	);

	const saveSurveyResult = (data: SurveyResultType, message: string | null) => {
		return post('/survey-results', data, message);
	};

	const deleteSurveyResult = (data: SurveyResultType) => remove('/survey-results', data);

	return {
		getSurveyResultByTaskId,
		saveSurveyResult,
		deleteSurveyResult,
		isLoadingSurveyResult: isLoading,
	};
};
