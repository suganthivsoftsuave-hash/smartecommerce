import { IsArray, IsNumber, IsOptional, IsString, IsUrl, Min } from "class-validator";

export class CreateProductDto {
  @IsString()
  name: string;

  @IsString()
  productType: string;

  @IsNumber()
  @Min(0)
  basePrice: number;

  @IsNumber()
  @Min(0)
  stock: number;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  imageUrls?: string[];
}
