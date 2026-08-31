import {
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSubmissionDto {
  @ApiProperty({ description: 'UID of the form being submitted', example: 'form-123' })
  @IsString()
  @IsNotEmpty()
  formId: string;

  @ApiProperty({ description: 'Form title at submission time', required: false })
  @IsOptional()
  @IsString()
  formTitle?: string;

  @ApiProperty({ description: 'Field id to submitted value' })
  @IsObject()
  submittedData: Record<string, unknown>;

  @ApiProperty({
    description: "Visitor identity. Defaults to the request IP when omitted.",
    required: false,
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ description: 'Seconds taken to complete the form', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  completionTime?: number;

  @ApiProperty({ description: 'ISO timestamp of submission', required: false })
  @IsOptional()
  @IsString()
  timestamp?: string;
}
