const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const MAX_OUTPUT_HEIGHT = 720;
const OUTPUT_QUALITY = 0.88;

function loadImage(source: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.decoding = 'async';
		image.onload = () => resolve(image);
		image.onerror = () =>
			reject(new Error('That image couldn’t be read. Try another JPG, PNG, or WebP file.'));
		image.src = source;
	});
}

/**
 * Reads and compresses an uploaded photo into a JPEG data URL.
 *
 * @param file - Image file selected by the user.
 * @returns Data URL ready to store in the document.
 */
export async function readPhotoFile(file: File): Promise<string> {
	if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
		throw new Error('Choose a JPG, PNG, or WebP image.');
	}
	if (file.size > MAX_SOURCE_BYTES) {
		throw new Error('Photo must be 15 MB or smaller.');
	}
	const objectUrl = URL.createObjectURL(file);
	try {
		const image = await loadImage(objectUrl);
		const scale = Math.min(1, MAX_OUTPUT_HEIGHT / image.naturalHeight);
		const width = Math.max(1, Math.round(image.naturalWidth * scale));
		const height = Math.max(1, Math.round(image.naturalHeight * scale));
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const context = canvas.getContext('2d');
		if (!context) {
			throw new Error('This browser can’t process the photo.');
		}
		context.fillStyle = '#ffffff';
		context.fillRect(0, 0, width, height);
		context.drawImage(image, 0, 0, width, height);
		return canvas.toDataURL('image/jpeg', OUTPUT_QUALITY);
	} finally {
		URL.revokeObjectURL(objectUrl);
	}
}
