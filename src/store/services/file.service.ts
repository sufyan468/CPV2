import { useCallback } from 'react';
import { useAxios } from '@/hooks/useAxios';
import { DeleteFilesAndFoldersType, UpdateFileType } from '@/utils/types';

export const useFileService = () => {
	const { get, post, patch, remove, isLoading } = useAxios();

	const url = '/files';

	const getFilesAndFolders = useCallback(
		(query?: Record<string, any>) => get(`${url}/filesAndFolders`, query),
		[get],
	);

	const createFiles = (reqData: Record<string, any>) => post(url, reqData);

	const updateFile = (id: string, reqData: UpdateFileType) =>
		patch(`${url}/${id}`, reqData);

	const deleteFile = (id: string) => remove(`${url}/${id}`);

	const deleteFilesAndFolders = (reqData: DeleteFilesAndFoldersType) =>
		remove(url, reqData);

	return {
		getFilesAndFolders,
		createFiles,
		updateFile,
		deleteFile,
		deleteFilesAndFolders,
		isLoadingFile: isLoading,
	};
};
