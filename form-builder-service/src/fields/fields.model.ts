import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

@Schema({
  collection: 'fields',
  toJSON: {
    versionKey: false,
    transform: (doc, ret) => {
      delete (ret as any)._id;
      return ret;
    },
  },
})
export class FieldModel {
  @Prop({
    type: String,
    default: uuidv4,
    required: true,
  })
  form_uid: string;

  @Prop({ required: true })
  page_id: string;

  @Prop({ required: true })
  uid: string;

  @Prop({ required: true })
  page_title: string;

  @Prop({ type: [Object], required: true })
  components: object[];
}

export type FormFieldModelDocument = FieldModel & Document;
export const FormFieldModelSchema = SchemaFactory.createForClass(FieldModel);
