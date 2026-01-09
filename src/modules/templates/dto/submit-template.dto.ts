import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubmitTemplateDto {
  // Empty DTO, just for documentation
  @ApiProperty({ description: 'No body required' })
  @IsOptional()
  placeholder?: string;
}
