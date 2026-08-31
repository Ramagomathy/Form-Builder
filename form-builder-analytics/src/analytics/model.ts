import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/**
 * One interaction event emitted by a rendered form (focus, change, blur, …).
 *
 * The tracker payload carries no visitor id, so `userId` is resolved from the
 * request IP on the way in — that is what lets the advanced-analytics views
 * group events per visitor.
 */
@Schema({
  collection: 'analytics_events',
  toJSON: { versionKey: false },
})
export class AnalyticsEventModel {
  @Prop({ type: String, required: true, index: true })
  formId: string;

  @Prop({ type: String, required: true, index: true })
  userId: string;

  @Prop({ type: String, required: true })
  eventType: string;

  @Prop({ type: String, default: '' })
  fieldId: string;

  @Prop({ type: String, default: '' })
  fieldLabel: string;

  @Prop({ type: String, default: null })
  value: string | null;

  @Prop({ type: Date, required: true, index: true })
  timestamp: Date;
}

export type AnalyticsEventDocument = AnalyticsEventModel & Document;
export const AnalyticsEventSchema =
  SchemaFactory.createForClass(AnalyticsEventModel);
