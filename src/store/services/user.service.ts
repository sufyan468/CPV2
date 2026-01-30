import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';
import { SearchPayloadType } from '@/utils/types';

export const useUserService = () => {
	const { get, post, patch, remove, isLoading } = useAxios();

	const getUsers = useCallback(
		(query?: Record<string, any>) => get('/users', query),
		[get],
	);

	const getAllSuperAdmins = useCallback(() => get('/users/super-admins'), [get]);

	const getMentionableUsers = useCallback(
		(taskId: string) => get(`/users/mentionable/${taskId}`),
		[get],
	);

	const searchUsers = useCallback(
		(query: SearchPayloadType) => get('/users/search', query),
		[get],
	);

	const createUser = (data: Record<string, unknown>) => post('/users', data);

	const updateUser = (id: string, data: Record<string, unknown>) =>
		patch(`/users/${id}`, data);

	const deleteUser = (id: string) => remove(`/users/${id}`);

	const changePassword = (data: Record<string, unknown>, msg: string) =>
		patch('/users/changePassword', data, msg);

	const getUsersByOrganizationsIds = useCallback(
		(query: Record<string, unknown>) => get('/users/common-users', query),
		[get],
	);

	const sendResetPasswordLink = (email: string, message: string) =>
		post('/users/send-reset-password-link', { email }, message);

	return {
		getUsers,
		getAllSuperAdmins,
		getMentionableUsers,
		deleteUser,
		createUser,
		updateUser,
		searchUsers,
		changePassword,
		getUsersByOrganizationsIds,
		sendResetPasswordLink,
		isLoadingUsers: isLoading,
	};
};
