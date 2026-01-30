import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';
import { SearchPayloadType } from '@/utils/types';

export const useRoleService = () => {
	const { get, post, patch, remove, isLoading } = useAxios();

	const getRoles = useCallback(
		(page?: number) =>
			get('/roles', {
				page,
			}),
		[get],
	);

	const searchRoles = useCallback(
		(query: SearchPayloadType) => get('/roles/search', query),
		[get],
	);

	const createRole = (data: Record<string, any>) => post('/roles', data);

	const updateRole = (id: string, data: Record<string, any>) =>
		patch(`/roles/${id}`, data);

	const deleteRole = (id: string) => remove(`/roles/${id}`);

	const getAssignedRolesByOrganizationIds = useCallback(
		(query: Record<string, unknown>) => get('/roles/assigned-roles', query),
		[get],
	);

	return {
		getRoles,
		searchRoles,
		createRole,
		updateRole,
		deleteRole,
		getAssignedRolesByOrganizationIds,
		isLoadingRoles: isLoading,
	};
};
