import { Type } from "class-transformer";
import { IsArray, IsMongoId, IsNumber, Min, ValidateNested } from "class-validator";


export class CreateCartItemDto {
    @IsMongoId()
    product: string

    @IsNumber()
    @Min(0)
    quantity: number
}

export class CreateCartDto {
    @IsMongoId()
    user: string

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateCartItemDto)
    items: CreateCartItemDto[]
}
