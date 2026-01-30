import { isEmpty } from 'lodash';
import useNotification from './useNotification';
import getPexelsPhotos from '@/store/services/pexels.service';
import { getRandomInt, uploadFile } from '@/utils/helpers';

export const useImageUpload = () => {
	const [sendNotification] = useNotification();

	const handleImageUpload = async (
		file: any,
		handleImageUploading: (loading: boolean) => void,
		handleImageUploadProgress?: (progress: number) => void,
	) => {
		if (typeof file === 'string' && file) {
			return file;
		} else {
			try {
				if (isEmpty(file)) {
					const res = await getPexelsPhotos();
					return res.photos[getRandomInt()]?.src.portrait;
				} else {
					handleImageUploading(true);
					const imageUrl = await uploadFile(file, handleImageUploadProgress);
					handleImageUploading(false);
					return imageUrl;
				}
			} catch (error: any) {
				sendNotification({ msg: error.message, variant: 'error' });
				handleImageUploading(false);
				return;
			}
		}
	};
	return { handleImageUpload };
};
