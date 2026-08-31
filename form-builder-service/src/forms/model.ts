import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { FORM_STATUS, FORM_TYPES } from '../utils/app.constants';

@Schema({
  toJSON: {
    versionKey: false,
    transform: (doc, ret) => {
      delete (ret as any)._id;
      return ret;
    },
  },
})
export class FormModel {
  @Prop({
    type: String,
    default: uuidv4,
    unique: true,
    required: true,
  })
  uid: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: false })
  description: string;

  @Prop({ required: true, enum: FORM_TYPES })
  type: FORM_TYPES;

  @Prop({ required: true, default: FORM_STATUS.DRAFT })
  status: FORM_STATUS;

  @Prop({ required: true })
  organization_uid: string;

  @Prop({ required: true })
  created_by: string;

  @Prop({ required: true })
  created_at: Date;

  @Prop({ required: false })
  updated_by?: string;

  @Prop({ required: false })
  updated_at: Date;

  @Prop({ required: false })
  deleted_by?: string;

  @Prop({ required: false })
  deleted_at?: Date;

  @Prop({ required: false, type: Object })
  connectivity_options?: {
    project_name: string;
    project_key: string;
    access_token: string;
    region: string;
    environments?: string[];
  };

  @Prop({ required: false, default: 1, type: Number })
  page_count?: number;

  @Prop({ required: false, type: [Object], default: [] })
  order?: number[];

  @Prop({ required: false, default: false, type: Boolean })
  analytics?: boolean;

  @Prop({ required: false, default: false, type: Boolean })
  advanced_analytics?: boolean;
}

export type FormModelDocument = FormModel & Document;
export const FormModelSchema = SchemaFactory.createForClass(FormModel);
