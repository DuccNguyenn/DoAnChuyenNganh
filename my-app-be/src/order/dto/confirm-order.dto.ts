import { IsMongoId, IsNotEmpty } from 'class-validator';

export class ConfirmOrderItemDto {
  @IsNotEmpty({ message: 'Không được để trống oderId' })
  @IsMongoId()
  orderId: string;

  @IsNotEmpty({ message: 'Không được để trống productId' })
  @IsMongoId()
  productId: string;
}
