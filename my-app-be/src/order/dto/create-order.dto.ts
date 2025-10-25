import { IsNotEmpty, IsString, IsArray, ArrayMinSize, ValidateNested, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class CreatOrderItemDto {
  @IsNotEmpty()
  @IsString()
  product: string;

  @IsNotEmpty()
  @IsNumber()
  quantity: number;

}

export class CreateOrderDto {
  @IsNotEmpty()
  @IsString()
  user: string;

  @IsNotEmpty()
  @IsString()
  method: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreatOrderItemDto)
  items: CreatOrderItemDto[];

  @IsOptional()
  @IsString()
  ipAddr?: string;
}
