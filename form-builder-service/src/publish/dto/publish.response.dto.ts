import { ApiProperty } from '@nestjs/swagger';
import { PUBLISH_STATUS } from '../../utils/app.constants';

export class PublishResponseDto {
  @ApiProperty({ description: 'Publish record UID', example: 'publish-123' })
  uid: string;

  @ApiProperty({
    description: 'UID of the published form',
    example: 'form-123',
  })
  formId: string;

  @ApiProperty({ description: 'Published pages with their components' })
  pages: Record<string, any>[];

  @ApiProperty({
    description: 'Environments this publish record covers',
    example: ['development', 'production'],
  })
  environments: string[];

  @ApiProperty({ description: 'When the form was published' })
  publishedAt: string;

  @ApiProperty({
    description: 'User ID that published the form',
    example: 'user123',
  })
  publishedBy: string;

  @ApiProperty({ description: 'Publish status', enum: PUBLISH_STATUS })
  status: PUBLISH_STATUS;

  @ApiProperty({ description: 'Optional status message', required: false })
  message?: string;
}

export class GetAllPublishesResponseDto {
  @ApiProperty({ description: 'Publish records', type: [PublishResponseDto] })
  publishes: PublishResponseDto[];

  @ApiProperty({ description: 'Number of publish records', example: 2 })
  count: number;

  @ApiProperty({
    description: 'Form UID the records were filtered by, when provided',
    example: 'form-123',
    required: false,
  })
  formId?: string;
}

export class DeletePublishResponseDto {
  @ApiProperty({
    description: 'Result message',
    example: 'Publish record deleted successfully',
  })
  message: string;

  @ApiProperty({
    description: 'UID of the deleted publish record',
    example: 'publish-123',
  })
  deletedPublishId: string;
}
