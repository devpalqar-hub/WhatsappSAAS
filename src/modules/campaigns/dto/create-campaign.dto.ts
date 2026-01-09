import { IsString, IsArray, IsOptional, IsDateString, IsObject, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCampaignDto {
  @ApiProperty({ example: 'Summer Sale Campaign' })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ example: 'abc123-template-id' })
  @IsString()
  templateId: string;

  @ApiProperty({ example: 'list-id-1' })
  @IsString()
  contactListId: string;

  @ApiProperty({ example: '2024-12-31T10:00:00Z', required: false })
  @IsDateString()
  @IsOptional()
  scheduledAt?: Date;

  @ApiProperty({ example: { discount: '20%', productName: 'Premium Plan' }, required: false })
  @IsObject()
  @IsOptional()
  variables?: any;
}
