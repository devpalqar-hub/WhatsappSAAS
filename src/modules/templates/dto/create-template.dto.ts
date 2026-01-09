import { IsString, IsEnum, IsOptional, IsBoolean, IsObject, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TemplateCategory } from '../../../common/enums';

export class CreateTemplateDto {
  @ApiProperty({ example: 'welcome_message' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ enum: TemplateCategory, example: TemplateCategory.MARKETING })
  @IsEnum(TemplateCategory)
  category: TemplateCategory;

  @ApiProperty({ example: 'en', required: false })
  @IsString()
  @IsOptional()
  language?: string;

  @ApiProperty({ example: 'TEXT', required: false })
  @IsString()
  @IsOptional()
  headerType?: string;

  @ApiProperty({ example: 'Welcome to our service!', required: false })
  @IsString()
  @IsOptional()
  headerContent?: string;

  @ApiProperty({ example: 'Hello {{1}}, your order {{2}} is confirmed!' })
  @IsString()
  @MaxLength(1000)
  bodyText: string;

  @ApiProperty({ example: 'Thank you for choosing us.', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  footerText?: string;

  @ApiProperty({ example: { count: 2, names: ['name', 'orderId'] }, required: false })
  @IsObject()
  @IsOptional()
  variables?: any;

  @ApiProperty({ example: false, required: false })
  @IsBoolean()
  @IsOptional()
  hasButtons?: boolean;

  @ApiProperty({ example: [{ type: 'QUICK_REPLY', text: 'Yes' }], required: false })
  @IsOptional()
  buttons?: any;

  @ApiProperty({ example: 'https://example.com/image.jpg', required: false })
  @IsString()
  @IsOptional()
  mediaUrl?: string;

  @ApiProperty({ example: 'IMAGE', required: false })
  @IsString()
  @IsOptional()
  mediaType?: string;
}
