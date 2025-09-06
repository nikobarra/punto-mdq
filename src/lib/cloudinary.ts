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

export async function uploadExperienceImages(experienceId: string, dataUris: string[]) {
  try {
    const uploadPromises = dataUris.map((uri, index) => {
      return cloudinary.uploader.upload(uri, {
        folder: `experiences/${experienceId}`,
        public_id: `image_${index}`,
        overwrite: true,
        transformation: [
          { width: 1200, height: 800, crop: 'limit' }
        ]
      });
    });

    const results = await Promise.all(uploadPromises);
    const urls = results.map(result => result.secure_url);

    return { success: true, urls };
  } catch (error) {
    console.error("Cloudinary Experience Upload Error:", error);
    return { success: false, error: 'Failed to upload experience images.' };
  }
}
