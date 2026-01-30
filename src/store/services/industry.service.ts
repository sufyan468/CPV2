import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';

export const useIndustryService = () => {
	const { get, isLoading } = useAxios();

	const getIndustries = useCallback(() => get('/industries'), [get]);

	return { getIndustries, isLoadingIndustries: isLoading };
};
