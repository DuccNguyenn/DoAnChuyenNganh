import { IsMongoId, IsString } from "class-validator"

export class CreateCommentDto {

    @IsString()
    content : string

    @IsMongoId()
    productId : string

    @IsMongoId()
    userId : string
}
