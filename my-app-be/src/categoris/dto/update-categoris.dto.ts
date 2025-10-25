
import { IsMongoId, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateCategorisDto  {
  @IsMongoId()
  @IsNotEmpty()
  _id: string;

  @IsOptional()
  name: string;

  @IsOptional()
  Description: string;
}
