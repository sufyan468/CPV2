import { useAxios } from '@/hooks/useAxios';
import { CreateGeneralPartner } from '@/utils/types';
import { useCallback } from 'react';

export const useGeneralPartnerService = () => {
	const { get, post, patch, isLoading } = useAxios();

	const getGeneralPartners = useCallback(
		(page: number) => get('/organizations', { page, take: 12, level: 'gp' }),
		[get],
	);

	const createGeneralPartner = (reqData: CreateGeneralPartner) =>
		post('/organizations', reqData);

	const updateGeneralPartner = (id: string = '', reqData: CreateGeneralPartner) =>
		patch(`/organizations/${id}`, reqData);

	return {
		getGeneralPartners,
		createGeneralPartner,
		updateGeneralPartner,
		isLoadingGeneralPartners: isLoading,
	};
};
