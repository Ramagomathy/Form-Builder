import { IsBoolean, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { appMessages } from '../../utils/app.messages';

export class UpdateFormAnalyticsDto {
  @ApiProperty({
    description: 'Whether analytics tracking is enabled for the form',
    example: true,
  })
  @IsBoolean({ message: appMessages.generic.constants.BOOLEAN })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  analytics: boolean;
}

export class UpdateFormAdvanceAnalyticsDto {
  @ApiProperty({
    description:
      'Whether advanced analytics is enabled for the form. Advanced ' +
      'analytics is a superset of analytics, so enabling it also enables ' +
      'analytics.',
    example: true,
  })
  @IsBoolean({ message: appMessages.generic.constants.BOOLEAN })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  advanceAnalytics: boolean;
}
