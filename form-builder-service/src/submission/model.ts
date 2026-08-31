import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

@Schema({
  toJSON: {
    versionKey: false,
    transform: (doc, ret) => {
      delete (ret as any)._id;
      return ret;
    },
  },
})
export class SubmissionModel {
  @Prop({
    type: String,
    default: uuidv4,
    unique: true,
    required: true,
  })
  uid: string;

  @Prop({ required: true })
  formId: string;

  @Prop({ required: true })
  environment: string;

  @Prop({ required: true, type: Object })
  response: Record<string, any>;

  @Prop({ required: true })
  submitted_at: Date;

  @Prop({
    required: false,
    type: {
      ip: String,
    },
  })
  identifier?: {
    ip?: string;
  };
}

export type SubmissionModelDocument = SubmissionModel & Document;
export const SubmissionModelSchema =
  SchemaFactory.createForClass(SubmissionModel);
