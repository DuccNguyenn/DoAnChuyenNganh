import { IsMongoId, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateProductDto {
  @IsMongoId()
  @IsNotEmpty()
  _id: string;

  @IsNotEmpty()
  @IsOptional()
  categori: string;

  @IsOptional()
  name: string;

  @IsNotEmpty()
  @IsOptional()
  image: string;

  @IsNotEmpty()
  @IsOptional()
  price: number;

  @IsNotEmpty()
  @IsOptional()
  quantity: number;

  @IsNotEmpty()
  @IsOptional()
  description: string;
}
