import { useAxios } from '@/hooks/useAxios';
import { CommentsFilterType, CommentType } from '@/utils/types';
import { useCallback } from 'react';

export const useCommentService = () => {
	const { get, post, remove, isLoading } = useAxios();

	const getComments = useCallback(
		(queryFilters: CommentsFilterType) => get('/comments', queryFilters),
		[get],
	);
	const createComment = (reqData: Omit<CommentType, 'user' | 'id'>) =>
		post('/comments', reqData);
	const deleteComment = (id: string) => remove(`/comments/${id}`);

	return { getComments, createComment, isLoadingComments: isLoading, deleteComment };
};
