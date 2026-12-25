import { uploadApi } from '@/lib/api';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToCloudinary(
  file: File,
  folder = 'friendspace'
): Promise<string> {
  const dataUrl = await fileToDataUrl(file);
  const res = await uploadApi.uploadImage(dataUrl, folder);
  if (!res.data?.url) {
    throw new Error('Backend did not return an image URL');
  }
  return res.data.url;
}
