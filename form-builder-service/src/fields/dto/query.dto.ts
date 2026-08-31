import { Transform } from 'class-transformer';
import { IsOptional, IsString, Max, Min, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { appMessages } from '../../utils/app.messages';

export class FieldQueryDto {
  @ApiProperty({
    description: 'Number of records to skip',
    example: 0,
    default: 0,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @Min(0)
  skip: number = 0;

  @ApiProperty({
    description: 'Number of records to return',
    example: 10,
    default: 10,
    minimum: 1,
    maximum: 100,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @Min(1)
  @Max(100)
  limit: number = 10;

  @ApiProperty({
    description: 'Sort order (asc or desc)',
    example: 'desc',
    default: 'desc',
    enum: ['asc', 'desc'],
    required: false,
  })
  @IsOptional()
  @IsIn(['asc', 'desc'], {
    message: appMessages.generic.constants.ENUM,
  })
  sortOrder: string = 'desc';

  @ApiProperty({
    description: 'Field to sort by',
    example: 'created_at',
    default: 'created_at',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  sortField: string = 'created_at';

  @ApiProperty({
    description: 'Search query',
    example: '',
    default: '',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  search: string = '';
}
