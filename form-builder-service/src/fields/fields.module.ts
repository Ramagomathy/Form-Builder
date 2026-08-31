import { forwardRef, Module } from '@nestjs/common';
import { FieldController } from './fields.controller';
import { FieldsService } from './fields.service';
import { MongooseModule } from '@nestjs/mongoose';
import { FieldModel, FormFieldModelSchema } from './fields.model';
import { FormModel, FormModelSchema } from 'src/forms/model';
import { FormsModule } from '../forms/forms.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: FieldModel.name, schema: FormFieldModelSchema },
      { name: FormModel.name, schema: FormModelSchema },
    ]),
    forwardRef(() => FormsModule),
  ],
  controllers: [FieldController],
  providers: [FieldsService],
  exports: [FieldsService],
})
export class FieldsModule {}

