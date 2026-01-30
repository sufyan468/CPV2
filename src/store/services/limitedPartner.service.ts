import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';
import { CreateLimitedPartner } from '@/utils/types';

export const useLimitedPartnerService = () => {
	const { get, post, patch, isLoading } = useAxios();

	const getLimitedPartners = useCallback(
		(page: number) => get('/organizations', { page, take: 12, level: 'lp' }),
		[get],
	);

	const createLimitedPartner = (reqData: CreateLimitedPartner) =>
		post('/organizations', reqData);

	const updateLimitedPartner = (id: string = '', reqData: CreateLimitedPartner) =>
		patch(`/organizations/${id}`, reqData);

	return {
		getLimitedPartners,
		updateLimitedPartner,
		createLimitedPartner,
		isLoadingLimitedPartners: isLoading,
	};
};
