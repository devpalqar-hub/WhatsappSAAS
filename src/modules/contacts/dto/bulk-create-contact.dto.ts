import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class BulkContactItem {
  @ApiProperty()
  phoneNumber: string;

  @ApiProperty({ required: false })
  countryCode?: string;

  @ApiProperty({ required: false })
  name?: string;

  @ApiProperty({ required: false })
  email?: string;

  @ApiProperty({ required: false })
  customField1?: string;

  @ApiProperty({ required: false })
  customField2?: string;

  @ApiProperty({ required: false })
  customField3?: string;

  @ApiProperty({ required: false })
  customField4?: string;

  @ApiProperty({ required: false })
  customField5?: string;
}

export class BulkCreateContactDto {
  @ApiProperty({ type: [BulkContactItem] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkContactItem)
  contacts: BulkContactItem[];
}
