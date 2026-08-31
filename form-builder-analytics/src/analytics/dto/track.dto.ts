import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TrackEventDto {
  @ApiProperty({ description: 'UID of the form the event came from' })
  @IsString()
  @IsNotEmpty()
  formId: string;

  @ApiProperty({ description: 'Interaction type, e.g. focus / change / blur' })
  @IsString()
  @IsNotEmpty()
  eventType: string;

  @ApiProperty({ description: 'Id of the field interacted with', required: false })
  @IsOptional()
  @IsString()
  fieldId?: string;

  @ApiProperty({ description: 'Human-readable field label', required: false })
  @IsOptional()
  @IsString()
  fieldLabel?: string;

  @ApiProperty({
    description: 'Value at the time of the event. Null for non-value events.',
    required: false,
    nullable: true,
  })
  @IsOptional()
  value?: string | null;

  @ApiProperty({
    description: 'Visitor identity. Defaults to the request IP when omitted.',
    required: false,
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ description: 'ISO timestamp of the event', required: false })
  @IsOptional()
  @IsString()
  timestamp?: string;
}
