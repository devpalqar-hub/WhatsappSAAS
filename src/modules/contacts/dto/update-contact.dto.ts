import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEmail } from 'class-validator';

export class UpdateContactDto {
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
