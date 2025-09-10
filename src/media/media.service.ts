import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Media, MediaDocument } from './schemas/media.schema';

@Injectable()
export class MediaService {
  constructor(@InjectModel(Media.name) private mediaModel: Model<MediaDocument>) {}

  async create(
    file: Express.Multer.File,
    ownerId: string,
  ): Promise<MediaDocument> {
    const newMedia = new this.mediaModel({
      ownerId,
      fileName: file.originalname,
      filePath: file.path,
      mimeType: file.mimetype,
      size: file.size,
    });
    return newMedia.save();
  }
}