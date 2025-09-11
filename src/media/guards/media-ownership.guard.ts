import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { MediaService } from '../media.service';

@Injectable()
export class MediaOwnershipGuard implements CanActivate {
  constructor(private readonly mediaService: MediaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const mediaId = request.params.id;

    if (!user || !mediaId) {
      return false;
    }

    const media = await this.mediaService.findOneById(mediaId);

    const isOwner = media.ownerId.toString() === user.userId;

    if (isOwner) {
      return true;
    }

    throw new ForbiddenException("You don't have permission to perform this action.");
  }
}