import { IsMongoId, IsOptional } from 'class-validator';

export class UpdateCommentDto {
  @IsMongoId()
  _id: string;

  @IsOptional()
  content: string;
}
