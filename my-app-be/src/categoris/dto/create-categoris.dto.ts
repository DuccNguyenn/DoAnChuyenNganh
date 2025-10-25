import { IsNotEmpty } from "class-validator";

export class CreateCategorisDto {
    @IsNotEmpty()
    name: string;
}
