import axios, { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { CPV2_API_URL } from '@/utils/constants';
import { store } from '../index';

const api = axios.create({
	baseURL: `${CPV2_API_URL}`,
});

api.interceptors.request.use(
	async (config: InternalAxiosRequestConfig) => {
		const { token } = store.getState().auth;
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	},
);

api.interceptors.response.use(
	(response: AxiosResponse) => {
		return response;
	},
	(error) => {
		if (error.response) {
			const errorMessage = error.response.data.message;
			const statusCode = error.response.status;
			return Promise.reject({ message: errorMessage, statusCode: statusCode });
		} else {
			return Promise.reject({ message: 'Network Error' });
		}
	},
);

export const get = (url: string, params?: Record<string, any>) => {
	return api.get(url, { params });
};

export const post = (url: string, data?: Record<string, any>) => {
	return api.post(url, data);
};

export const put = (url: string, data?: Record<string, any>) => {
	return api.put(url, data);
};

export const patch = (url: string, data?: Record<string, any>) => {
	return api.patch(url, data);
};

export const remove = (url: string, data?: Record<string, any>) => {
	return api.delete(url, { data });
};
