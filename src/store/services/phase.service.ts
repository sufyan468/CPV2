import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';

export const usePhaseService = () => {
	const { get, isLoading } = useAxios();

	const getPhases = useCallback(
		(query?: { isCount?: boolean; taskFilters?: Record<string, any> }) =>
			get('/phases', { ...query }),
		[get],
	);

	return { getPhases, isLoadingPhases: isLoading };
};
