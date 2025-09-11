import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Media, MediaDocument } from './schemas/media.schema';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { UsersService } from '../users/users.service';

@Injectable()
export class MediaService {
  constructor(
    @InjectModel(Media.name) private mediaModel: Model<MediaDocument>,
    private usersService: UsersService,
  ) {}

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

  async findAllByOwner(ownerId: string): Promise<MediaDocument[]> {
    return this.mediaModel.find({ ownerId }).exec();
  }

  async findOneById(id: string): Promise<MediaDocument> {
    const media = await this.mediaModel.findById(id).exec();
    if (!media) {
      throw new NotFoundException(`Media with ID ${id} not found`);
    }
    return media;
  }

  async remove(id: string): Promise<{ message: string }> {
    const media = await this.findOneById(id);

    try {
      await unlink(join(process.cwd(), media.filePath));
    } catch (error) {
      console.error(`Could not delete file ${media.filePath}:`, error);
    }

    await this.mediaModel.findByIdAndDelete(id).exec();

    return { message: 'Media deleted successfully' };
  }

  async updatePermissions(
    mediaId: string,
    userIdToUpdate: string,
    action: 'add' | 'remove',
  ): Promise<MediaDocument> {
    const userExists = await this.usersService.findById(userIdToUpdate);
    if (!userExists) {
      throw new NotFoundException(`User with ID ${userIdToUpdate} not found`);
    }

    let updateQuery;
    if (action === 'add') {
      updateQuery = { $addToSet: { allowedUserIds: userIdToUpdate } };
    } else {
      updateQuery = { $pull: { allowedUserIds: userIdToUpdate } };
    }

    const updatedMedia = await this.mediaModel.findByIdAndUpdate(
      mediaId,
      updateQuery,
      { new: true },
    ).exec();

    if (!updatedMedia) {
      throw new NotFoundException(`Media with ID ${mediaId} not found`);
    }
    
    return updatedMedia;
  }

  async getPermissions(mediaId: string) {
    const media = await this.mediaModel
      .findById(mediaId)
      .populate('allowedUserIds', 'email role')
      .exec();

    if (!media) {
      throw new NotFoundException(`Media with ID ${mediaId} not found`);
    }

    return media.allowedUserIds;
  }
}