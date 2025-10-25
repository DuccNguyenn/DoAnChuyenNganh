import { IsMongoId } from 'class-validator';

export class UpdateOrderDto {
  @IsMongoId()
  _id: string;
}
