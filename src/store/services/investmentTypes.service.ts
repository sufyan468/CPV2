import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';

export const useInvestmentTypeService = () => {
	const { get, isLoading } = useAxios();

	const getInvestmentTypes = useCallback(() => get('/investment-types'), [get]);

	return { getInvestmentTypes, isLoadingInvestmentTypes: isLoading };
};
