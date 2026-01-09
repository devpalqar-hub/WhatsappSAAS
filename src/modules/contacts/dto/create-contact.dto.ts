import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsUUID, IsEmail, IsPhoneNumber } from 'class-validator';

export class CreateContactDto {
  @ApiProperty({ example: 'uuid-of-contact-list' })
  @IsUUID()
  @IsNotEmpty()
  contactListId: string;

  @ApiProperty({ example: '9876543210' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiProperty({ example: '+91', required: false })
  @IsString()
  @IsOptional()
  countryCode?: string;

  @ApiProperty({ example: 'John Doe', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'john@example.com', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  customField1?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  customField2?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  customField3?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  customField4?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  customField5?: string;
}
