import { useAxios } from '@/hooks/useAxios';
import { CreateFavoriteArticleType } from '@/utils/types';

export const useFavoriteArticleService = () => {
	const { post, remove, isLoading } = useAxios();

	const createFavoriteArticle = (reqData: CreateFavoriteArticleType) =>
		post('/favorite-articles', reqData, null);

	const deleteFavoriteArticle = (id: string) =>
		remove(`/favorite-articles/${id}`, undefined, null);

	return {
		createFavoriteArticle,
		deleteFavoriteArticle,
		isLoadingFavoriteArticle: isLoading,
	};
};
