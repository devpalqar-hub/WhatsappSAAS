import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApproveTemplateDto {
  @ApiProperty({ example: 'whatsapp_template_12345', required: false })
  @IsString()
  @IsOptional()
  whatsappTemplateId?: string;
}
