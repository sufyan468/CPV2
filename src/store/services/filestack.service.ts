import { init } from 'filestack-js';

type FilestackUploadOptions = {
	file: File;
	onSuccess: (url: string) => void;
	onError: (error: Error) => void;
	progress: (percentage: number) => void;
	maxSize?: number;
};

const uploadFileToFilestack = async ({
	file,
	onSuccess,
	onError,
	progress,
	maxSize,
}: FilestackUploadOptions) => {
	const onProgress = (evt: any) => {
		progress(evt.totalPercent);
	};
	try {
		if (maxSize && file.size > maxSize) {
			onError(new Error('File size exceeds maximum of 20mb'));
			return;
		}
		const client = init(process.env.NEXT_PUBLIC_FILESTACK_KEY || '');
		await client
			.upload(file, {
				onProgress,
				partSize: maxSize,
			})
			.then((res) => {
				onSuccess(res.url);
			});
	} catch (error: any) {
		onError(error);
	}
};

export default uploadFileToFilestack;
