import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { appMessages } from '../../utils/app.messages';

export class ConditionDto {
  @ApiProperty({
    description: 'Field ID for the condition',
    example: 'field-123',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  fieldId: string;

  @ApiProperty({
    description: 'Operator for the condition',
    example: 'equals',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  operator?: string;

  @ApiProperty({
    description: 'Value for the condition',
    example: 'true',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  value?: string;
}

export class FormFieldTypeDto {
  @ApiProperty({
    description: 'Unique identifier for the field',
    example: 'field-123',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  id: string;

  @ApiProperty({
    description: 'Label for the field',
    example: 'Full Name',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  label: string;

  @ApiProperty({
    description: 'Value/type of the field',
    example: 'text',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  value: string;

  @ApiProperty({
    description: 'Whether the field is required',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  required: boolean;

  @ApiProperty({
    description: 'Button type for button fields',
    example: 'submit',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  buttonType?: string;

  @ApiProperty({
    description: 'Options for select/radio/checkbox fields',
    example: ['Option 1', 'Option 2'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true, message: appMessages.generic.constants.STRING })
  options?: string[];

  @ApiProperty({
    description: 'Child fields for nested structures',
    type: [FormFieldTypeDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FormFieldTypeDto)
  children?: FormFieldTypeDto[];

  @ApiProperty({
    description: 'Condition for showing/hiding the field',
    type: ConditionDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ConditionDto)
  condition?: ConditionDto;
}

export class CreateFieldDto {
  @ApiProperty({
    description: 'Unique identifier for the form (auto-generated if not provided)',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: false,
  })
  @IsOptional()
  @IsString({ message: appMessages.generic.constants.STRING })
  form_uid?: string;

  @ApiProperty({
    description: 'Page ID',
    example: 'page-1',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  page_id: string;

  @ApiProperty({
    description: 'Page title',
    example: 'Personal Information',
  })
  @IsString({ message: appMessages.generic.constants.STRING })
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  page_title: string;

  @IsArray()
  @IsNotEmpty({ message: appMessages.generic.constants.NOT_EMPTY })
  components: object[];
}
