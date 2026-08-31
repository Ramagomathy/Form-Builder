import { Transform } from 'class-transformer';
import { IsOptional, IsString, Max, Min, IsIn, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { appMessages } from '../../utils/app.messages';
import { FORM_STATUS } from '../../utils/app.constants';

export class FormQueryDto {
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
    example: 'updated_at',
    default: 'updated_at',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  sortField: string = 'updated_at';

  @ApiProperty({
    description: 'Search query',
    example: '',
    default: '',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  search: string = '';

  @ApiProperty({
    description: 'Form status filter',
    enum: FORM_STATUS,
    example: FORM_STATUS.DRAFT,
    default: FORM_STATUS.DRAFT,
    required: false,
  })
  @IsOptional()
  @IsEnum(FORM_STATUS, {
    message: appMessages.generic.constants.ENUM,
  })
  status?: FORM_STATUS = FORM_STATUS.DRAFT;
}

export class FormPageQueryDto extends FormQueryDto {
  @ApiProperty({
    description: 'Page number',
    example: 1,
    default: 1,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @Min(1)
  page_id: string;
}
