import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';
import { CPV1_API_URL } from '@/utils/constants';
import { LookerPayloadType } from '@/utils/types';

export const useLookerTemplateService = () => {
	const { get, post, isLoading } = useAxios(CPV1_API_URL);

	const getLookerTemplates = useCallback(() => get('/looker_templates'), [get]);

	const getLookerDashboardLink = useCallback(
		(payload: LookerPayloadType) =>
			post('/looker_dashboards/get-cpv2-link', payload, null),
		[post],
	);

	return {
		getLookerTemplates,
		getLookerDashboardLink,
		isLoadingLookerTemplates: isLoading,
	};
};
