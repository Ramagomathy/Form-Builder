import {
  IsString,
  IsNotEmpty,
  IsArray,
  ArrayMinSize,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { appMessages } from '../../utils/app.messages';

export class PublishBodyDto {
  @IsArray({
    message: appMessages.generic.constants.ARRAY,
  })
  @ArrayMinSize(1, { message: 'At least one page is required' })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  pages: object[];

  @IsArray({ message: appMessages.generic.constants.ARRAY })
  @ArrayMinSize(1, {
    message: 'At least one environment is required to publish the form',
  })
  @IsString({ message: appMessages.generic.constants.STRING, each: true })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY, each: true })
  environments: string[];
}

export class RepublishBodyDto {
  @ApiProperty({
    description: 'UID of the form to republish',
    example: 'form-123',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  formId: string;

  @ApiProperty({
    description:
      'UID of the publish record to republish. Kept for parity with the ' +
      'request path, which is the authoritative value.',
    example: 'publish-123',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  publishId?: string;

  @ApiProperty({
    description:
      'Environments to republish to. Defaults to the environment of the ' +
      'existing publish record.',
    example: ['development', 'production'],
    required: false,
  })
  @IsOptional()
  @IsArray({ message: appMessages.generic.constants.ARRAY })
  @ArrayMinSize(1, {
    message: 'At least one environment is required to republish the form',
  })
  @IsString({ message: appMessages.generic.constants.STRING, each: true })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY, each: true })
  environments?: string[];
}
