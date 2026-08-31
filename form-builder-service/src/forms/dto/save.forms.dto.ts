import { IsArray, ValidateNested, IsNotEmpty, IsString } from 'class-validator';
import { appMessages } from 'src/utils/app.messages';
import { FormFieldTypeDto } from 'src/fields/dto/create.fields.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class PagesDto {
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  page_id: string;

  @ApiProperty({
    description: 'Page title',
    example: 'Personal Information',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  page_title: string;

  @IsArray()
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  components: object[];
}

export class SaveFormDto {
  @ApiProperty({
    description: 'Array of pages',
    type: [PagesDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PagesDto)
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  pages?: PagesDto[];
}
