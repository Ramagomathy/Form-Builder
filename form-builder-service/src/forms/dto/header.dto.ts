import { Expose } from 'class-transformer';
import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { appMessages } from 'src/utils/app.messages';

export class FormHeadersDto {
  @ApiProperty({ 
    description: 'User ID',
    example: 'user123',
    required: true,
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  @Expose({ name: 'user_id' })
  'user_id': string;

  @ApiProperty({ 
    description: 'Organization UID',
    example: 'org-abc-123',
    required: true,
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  @Expose({ name: 'organization_uid' })
  'organization_uid': string;
}
