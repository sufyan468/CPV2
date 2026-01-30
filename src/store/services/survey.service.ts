import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';
import { CPV1_API_URL } from '@/utils/constants';

export const useSurveyService = () => {
	const { get, isLoading } = useAxios(CPV1_API_URL);

	const getSurveys = useCallback(() => get('/surveys'), [get]);

	const getSurvey = useCallback((id: number) => get(`/surveys/${id}`), [get]);

	return { getSurveys, getSurvey, isLoadingSurveys: isLoading };
};
