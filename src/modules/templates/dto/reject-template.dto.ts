import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectTemplateDto {
  @ApiProperty({ example: 'Template does not comply with WhatsApp policies' })
  @IsString()
  reason: string;
}
