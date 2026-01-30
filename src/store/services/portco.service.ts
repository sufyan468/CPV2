import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';
import { PortcoType } from '@/utils/types';

export const usePortcoService = () => {
	const { get, post, patch, remove, isLoading } = useAxios();

	const getPortcos = useCallback(
		(params: Record<string, any>) => get('/organizations', { ...params }),
		[get],
	);

	const createPortco = (reqData: PortcoType) => post('/organizations', reqData);

	const updatePortco = (id: string, reqData: PortcoType) =>
		patch(`/organizations/${id}`, reqData);

	const deletePortco = (id: string) => remove(`/organizations/${id}`);

	return {
		getPortcos,
		createPortco,
		updatePortco,
		deletePortco,
		isLoadingPortco: isLoading,
	};
};
