import { Module } from '@nestjs/common';
import { PublishController } from './publish.contoller';
import { PublishService } from './publish.service';
import { MongooseModule } from '@nestjs/mongoose';
import { PublishModelSchema, PublishModel } from './model';
import { FormsModule } from 'src/forms/forms.module';
import { FormModel, FormModelSchema } from 'src/forms/model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PublishModel.name, schema: PublishModelSchema },
      { name: FormModel.name, schema: FormModelSchema },
    ]),
    FormsModule,
  ],
  controllers: [PublishController],
  providers: [PublishService],
  exports: [PublishService],
})
export class PublishModule {}
