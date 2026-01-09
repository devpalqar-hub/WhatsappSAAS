import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateContactListDto {
  @ApiProperty({ example: 'Marketing Leads' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Contacts from marketing campaign', required: false })
  @IsString()
  @IsOptional()
  description?: string;
}
