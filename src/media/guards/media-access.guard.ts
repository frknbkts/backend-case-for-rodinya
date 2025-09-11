import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { MediaService } from '../media.service';

@Injectable()
export class MediaAccessGuard implements CanActivate {
  constructor(private readonly mediaService: MediaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const mediaId = request.params.id;

    if (!user || !mediaId) {
      return false;
    }

    const media = await this.mediaService.findOneById(mediaId);

    if (!media) {
        throw new NotFoundException(`Media with ID ${mediaId} not found`);
    }

    const isOwner = media.ownerId.toString() === user.userId;
    const isAllowed = media.allowedUserIds.some(
      (allowedId) => allowedId.toString() === user.userId,
    );

    if (isOwner || isAllowed) {
      return true;
    }

    throw new ForbiddenException("You don't have permission to access this resource.");
  }
}