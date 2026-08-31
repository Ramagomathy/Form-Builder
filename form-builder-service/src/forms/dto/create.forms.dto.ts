import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { appMessages } from '../../utils/app.messages';
import { FORM_TYPES } from '../../utils/app.constants';

export class CreateFormDto {
  @ApiProperty({
    description: 'Name of the form',
    example: 'Customer Feedback Form',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  title: string;

  @ApiProperty({
    description: 'Description of the form',
    example: 'A form to collect customer feedback',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  description?: string;

  @ApiProperty({
    description: 'Type of the form',
    enum: FORM_TYPES,
    example: FORM_TYPES.SINGLE,
  })
  @IsEnum(FORM_TYPES, { message: appMessages.generic.constants.ENUM })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  type: FORM_TYPES;
}
