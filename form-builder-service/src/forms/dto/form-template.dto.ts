import { ApiProperty } from '@nestjs/swagger';
import { FORM_STATUS, FORM_TYPES } from '../../utils/app.constants';

export class FormFieldTemplateDto {
  @ApiProperty({ description: 'Field unique ID', example: 'field-123' })
  uid: string;

  @ApiProperty({ description: 'Field type', example: 'text' })
  field_type: string;

  @ApiProperty({ description: 'Field label', example: 'Full Name' })
  label: string;

  @ApiProperty({ description: 'Placeholder text', required: false, example: 'Enter your name' })
  placeholder?: string;

  @ApiProperty({ description: 'Whether field is required', required: false, example: true })
  required?: boolean;

  @ApiProperty({ description: 'Default value', required: false, example: '' })
  default_value?: unknown;

  @ApiProperty({ description: 'Validation regex pattern', required: false, example: '^[a-zA-Z\\s]+$' })
  validation_regex?: string;

  @ApiProperty({ description: 'Additional metadata', required: false, example: { options: ['Option 1', 'Option 2'] } })
  meta?: Record<string, unknown>;
}

export class FormTemplateDto {
  @ApiProperty({ description: 'Form unique ID', example: 'form-123' })
  uid: string;

  @ApiProperty({ description: 'Form name', example: 'Customer Feedback Form' })
  name: string;

  @ApiProperty({ description: 'Form description', example: 'Collect customer feedback' })
  description: string;

  @ApiProperty({ description: 'Form type', enum: FORM_TYPES, example: FORM_TYPES.SINGLE })
  type: FORM_TYPES;

  @ApiProperty({ description: 'Form status', enum: FORM_STATUS, example: FORM_STATUS.PUBLISHED })
  status: FORM_STATUS;

  @ApiProperty({ description: 'Organization UID', example: 'org-456' })
  organization_uid: string;

  @ApiProperty({ description: 'Array of form fields', type: [FormFieldTemplateDto] })
  fields: FormFieldTemplateDto[];

  @ApiProperty({ description: 'Created by user ID', example: 'user-789' })
  created_by: string;

  @ApiProperty({ description: 'Created at timestamp' })
  created_at: Date;

  @ApiProperty({ description: 'Updated by user ID', required: false, example: 'user-789' })
  updated_by?: string;

  @ApiProperty({ description: 'Updated at timestamp' })
  updated_at: Date;
}

