import {
  IsString,
  IsNotEmpty,
  IsIn,
  IsOptional,
  Min,
  Max,
} from 'class-validator';
import { appMessages } from '../../utils/app.messages';
import { Transform } from 'class-transformer';

export class SubmissionQueryDto {
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  environment: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @Min(0)
  skip: number = 0;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @Min(1)
  @Max(200)
  limit: number = 100;

  @IsOptional()
  @IsIn(['asc', 'desc'], {
    message: appMessages.generic.constants.ENUM,
  })
  sortOrder: string = 'desc';

  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  sortField: string = 'submitted_at';
}
