import { createClient } from 'pexels';
import { NEXT_PUBLIC_PEXELS_KEY } from '@/utils/constants';
import { getRandomInt } from '@/utils/helpers';

const client = createClient(NEXT_PUBLIC_PEXELS_KEY);

const getPexelsPhotos = async (query: string = 'abstract', page?: number) => {
	try {
		const data = await client.photos.search({
			query,
			per_page: 80,
			page: page || getRandomInt(),
		});
		return data;
	} catch (error: any) {
		return error;
	}
};

export default getPexelsPhotos;
