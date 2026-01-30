import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';
import { DashboardFiltersType } from '@/utils/types';

export const useDashboardService = () => {
	const { get, post, patch, remove, isLoading } = useAxios();

	const getDashboards = useCallback(
		(queryFilters: DashboardFiltersType) => get('/dashboards', queryFilters),
		[get],
	);

	const createDashboard = useCallback(
		(data: Record<string, any>) => post('/dashboards', data),
		[post],
	);

	const getDashboard = useCallback((id: string) => get(`/dashboards/${id}`), [get]);

	const updateDashboard = useCallback(
		(id: string, data: Record<string, any>) => patch(`/dashboards/${id}`, data),
		[patch],
	);

	const deleteDashboard = useCallback(
		(id: string) => remove(`/dashboards/${id}`),
		[remove],
	);

	return {
		getDashboards,
		createDashboard,
		getDashboard,
		updateDashboard,
		deleteDashboard,
		isLoadingDashboards: isLoading,
	};
};
