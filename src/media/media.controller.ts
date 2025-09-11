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
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth()
@ApiTags('Media')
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
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'File uploaded successfully.'})
  @ApiResponse({ status: 400, description: 'Invalid file type or size.'})
  @ApiResponse({ status: 401, description: 'Unauthorized.'})
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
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
  @ApiResponse({ status: 200, description: 'List of media owned by the user.'})
  @ApiResponse({ status: 401, description: 'Unauthorized.'})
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
  @ApiResponse({ status: 200, description: 'Media details.'})
  @ApiResponse({ status: 401, description: 'Unauthorized.'})
  @ApiResponse({ status: 403, description: 'Forbidden resource.'})
  @ApiResponse({ status: 404, description: 'Media not found.'}) 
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
  @ApiResponse({ status: 204, description: 'Media deleted successfully.'})
  @ApiResponse({ status: 401, description: 'Unauthorized.'})
  @ApiResponse({ status: 403, description: 'Forbidden resource.'})
  @ApiResponse({ status: 404, description: 'Media not found.'})
  async removeMedia(@Param('id') id: string) {
    return this.mediaService.remove(id);
  }

  @Get(':id/permissions')
  @UseGuards(MediaOwnershipGuard)
  @ApiResponse({ status: 200, description: 'List of users with permission.'})
  @ApiResponse({ status: 401, description: 'Unauthorized.'})
  @ApiResponse({ status: 403, description: 'Forbidden resource.'})
  @ApiResponse({ status: 404, description: 'Media not found.'})
  async getPermissions(@Param('id') id: string) {
    return this.mediaService.getPermissions(id);
  }

  @Post(':id/permissions')
  @UseGuards(MediaOwnershipGuard)
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Permissions updated successfully.'})
  @ApiResponse({ status: 401, description: 'Unauthorized.'})
  @ApiResponse({ status: 403, description: 'Forbidden resource.'})
  @ApiResponse({ status: 404, description: 'Media or user not found.'})
  async updatePermissions(
    @Param('id') id: string,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ) {
    const { userId, action } = updatePermissionDto;
    return this.mediaService.updatePermissions(id, userId, action);
  }
}