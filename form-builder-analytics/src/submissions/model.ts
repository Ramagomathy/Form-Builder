import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  collection: 'submissions',
  toJSON: { versionKey: false },
})
export class SubmissionModel {
  @Prop({ type: String, required: true, index: true })
  formId: string;

  @Prop({ type: String, default: '' })
  formTitle: string;

  /** Visitor identity. The SDK sends the caller's public IP. */
  @Prop({ type: String, required: true, index: true })
  userId: string;

  /** Field id -> submitted value, exactly as the form rendered it. */
  @Prop({ type: Object, required: true })
  submittedData: Record<string, unknown>;

  @Prop({
    type: Object,
    default: {},
  })
  metadata: {
    completionTime?: number;
    userAgent?: string;
    ipAddress?: string;
  };

  @Prop({ type: Date, required: true, index: true })
  timestamp: Date;
}

export type SubmissionDocument = SubmissionModel & Document;
export const SubmissionSchema = SchemaFactory.createForClass(SubmissionModel);
