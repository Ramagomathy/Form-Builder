import { IsString, IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { appMessages } from '../../utils/app.messages';

export class CreateSubmissionDto {
  @ApiProperty({
    description: 'Form ID',
    example: 'form-123',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  formId: string;

  @ApiProperty({
    description: 'Environment',
    example: 'production',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  environment: string;

  @ApiProperty({
    description: 'Form response data',
    example: { field1: 'value1', field2: 'value2' },
  })
  @IsObject({ message: appMessages.generic.constants.OBJECT })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  response: Record<string, any>;
}
