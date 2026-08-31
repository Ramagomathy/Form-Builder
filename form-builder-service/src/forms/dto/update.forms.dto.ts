import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsObject,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { appMessages } from '../../utils/app.messages';
import { Type } from 'class-transformer';

export class ProjectOptionsDto {
  @ApiProperty({
    description: 'Name of the project the form is connected to',
    example: 'Marketing Website',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  project_name: string;

  @ApiProperty({
    description: 'Unique key identifying the project',
    example: 'marketing_website',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  project_key: string;

  @ApiProperty({
    description:
      'Write-only credential used to authenticate with the project. It is never returned in responses.',
    example: 'xxxxxxxxxxxxxxxxxxxx',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  access_token: string;

  @ApiProperty({
    description: 'Region the project is hosted in',
    example: 'us-east-1',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  region: string;

  @ApiProperty({
    description: 'Deploy targets the form can be published to',
    example: ['development', 'staging', 'production'],
    required: false,
  })
  @IsOptional()
  @IsArray({ message: appMessages.generic.constants.ARRAY })
  @IsString({ message: appMessages.generic.constants.STRING, each: true })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY, each: true })
  environments?: string[];
}
export class UpdateFormDto {
  @ApiProperty({
    description: 'Name of the form',
    example: 'Updated Customer Feedback Form',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  name: string;

  @ApiProperty({
    description: 'Description of the form',
    example: 'An updated description for the form',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  description?: string;

  @IsOptional()
  @IsObject({ message: appMessages.generic.constants.OBJECT })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  @ValidateNested({ each: true })
  @Type(() => ProjectOptionsDto)
  connectivity_options?: ProjectOptionsDto;
}
