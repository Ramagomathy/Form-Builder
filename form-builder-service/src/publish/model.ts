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
export class PublishModel {
  @Prop({
    type: String,
    default: uuidv4,
    unique: true,
    required: true,
  })
  uid: string;

  @Prop({
    type: Object,
    required: true,
  })
  form: {
    uid: string;
    title: string;
    description: string;
    type: string;
  };

  @Prop({
    type: Object,
    required: true,
  })
  project: {
    project_name: string;
    project_key: string;
    access_token: string;
    region: string;
  };

  @Prop({
    type: Object,
    required: true,
  })
  pages: Record<string, any>[];

  @Prop({
    type: String,
    required: true,
  })
  environment_uid: string;

  @Prop({ required: true })
  created_at: Date;

  @Prop({ required: false, type: String })
  published_by?: string;
}

export type PublishModelDocument = PublishModel & Document;
export const PublishModelSchema = SchemaFactory.createForClass(PublishModel);
