'use server';
import {v2 as cloudinary} from 'cloudinary';

cloudinary.config({ 
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

export async function uploadAvatar(userId: string, dataUri: string) {
  try {
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'avatars',
      public_id: userId,
      overwrite: true,
      transformation: [
        {width: 200, height: 200, crop: 'fill', gravity: 'face'}
      ]
    });
    return { success: true, url: result.secure_url };
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    return { success: false, error: 'Failed to upload image.' };
  }
}
