import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Request,
  Res,
  UploadedFile,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  BadRequestException,
} from '@nestjs/common';
import { MediaService } from './media.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { AuthGuard } from '@nestjs/passport';
import { MediaAccessGuard } from './guards/media-access.guard';
import type { Response } from 'express';
import { createReadStream } from 'fs';
import { MediaOwnershipGuard } from './guards/media-ownership.guard';
import { UpdatePermissionDto } from './dto/update-permission.dto';

@Controller('media')
@UseGuards(AuthGuard('jwt'))
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          return cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (file.mimetype === 'image/jpeg') {
          cb(null, true);
        } else {
          cb(new BadRequestException('Only JPEG files are allowed!'), false);
        }
      },
    }),
  )
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
    @Request() req,
  ) {
    const ownerId = req.user.userId;
    return this.mediaService.create(file, ownerId);
  }

  @Get('my')
  async getMyMedia(@Request() req) {
    const ownerId = req.user.userId;
    return this.mediaService.findAllByOwner(ownerId);
  }

  @Get(':id')
  @UseGuards(MediaAccessGuard) 
  async getMediaDetails(@Param('id') id: string) {
    return this.mediaService.findOneById(id);
  }

  @Get(':id/download')
  @UseGuards(MediaAccessGuard) 
  async downloadMedia(@Param('id') id: string, @Res() res: Response) {
    const media = await this.mediaService.findOneById(id);

    const fileStream = createReadStream(join(process.cwd(), media.filePath));

    res.setHeader('Content-Type', media.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${media.fileName}"`,
    );

    fileStream.pipe(res);
  }

  @Delete(':id')
  @UseGuards(MediaOwnershipGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeMedia(@Param('id') id: string) {
    return this.mediaService.remove(id);
  }

  @Post(':id/permissions')
  @UseGuards(MediaOwnershipGuard)
  @HttpCode(HttpStatus.OK)
  async updatePermissions(
    @Param('id') id: string,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ) {
    const { userId, action } = updatePermissionDto;
    return this.mediaService.updatePermissions(id, userId, action);
  }
}