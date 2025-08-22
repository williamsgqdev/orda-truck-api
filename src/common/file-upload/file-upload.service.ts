import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

@Injectable()
export class FileUploadService {
  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: configService.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: configService.getOrThrow<string>('CLOUDINARY_API_KEY'),
      api_secret: configService.getOrThrow<string>('CLOUDINARY_API_SECRET'),
    });
  }
  async uploadToCloudinary(file: Express.Multer.File) {
    return new Promise((resolve) => {
      cloudinary.uploader
        .upload_stream(
          { type: 'authenticated', access_mode: 'authenticated' },
          (error, uploadResult) => {
            return resolve(uploadResult);
          },
        )
        .end(file.buffer);
    })
      .then((uploadResult: UploadApiResponse) => {
        console.log('Buffer upload_stream wth promise success');
        return uploadResult.secure_url;
      })
      .catch((error) => {
        console.log('Error uploading file to cloudinary', error);
        throw new InternalServerErrorException(
          'OOps something went wrong, unable to upload image',
        );
      });
  }

  async deleteFromCloudinary(url: string) {
    // implement delete logic here
    const lastIndex = url.split('/').length - 1;
    const publicId = url.split('/')[lastIndex].split('.')[0];
    const resource =
      url.split('/')[lastIndex].split('.')[1] === 'pdf' ? 'raw' : 'image';
    const d = await cloudinary.uploader.destroy(publicId, {
      type: 'authenticated',
      invalidate: true,
      resource_type: resource,
    });

    console.log({ d });
  }
}
