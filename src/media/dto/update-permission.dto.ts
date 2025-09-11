import { IsEnum, IsMongoId, IsNotEmpty } from 'class-validator';

export class UpdatePermissionDto {
  @IsNotEmpty()
  @IsMongoId() 
  userId: string;

  @IsNotEmpty()
  @IsEnum(['add', 'remove'], { message: 'Action must be either "add" or "remove"' })
  action: 'add' | 'remove';
}