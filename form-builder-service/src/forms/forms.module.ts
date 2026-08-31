import { forwardRef, Module } from '@nestjs/common';
import { FormController } from './forms.contoller';
import { FormsService } from './forms.service';
import { MongooseModule } from '@nestjs/mongoose';
import { FormModel, FormModelSchema } from './model';
import { FieldModel, FormFieldModelSchema } from '../fields/fields.model';
import { FieldsModule } from '../fields/fields.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: FormModel.name, schema: FormModelSchema },
      { name: FieldModel.name, schema: FormFieldModelSchema },
    ]),
    forwardRef(() => FieldsModule),
  ],
  controllers: [FormController],
  providers: [FormsService],
  exports: [FormsService],
})
export class FormsModule {}
