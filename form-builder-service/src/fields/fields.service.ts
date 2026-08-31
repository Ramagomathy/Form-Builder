import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { FieldModel } from './fields.model';
import { FilterQuery, Model, SortOrder } from 'mongoose';
import { CreateFieldDto } from './dto/create.fields.dto';
import { InjectModel } from '@nestjs/mongoose';
import { FieldQueryDto } from './dto/query.dto';
import { FormsService } from '../forms/forms.service';

@Injectable()
export class FieldsService {
  constructor(
    @InjectModel(FieldModel.name)
    private readonly fieldModel: Model<FieldModel>,
    @Inject(forwardRef(() => FormsService))
    private readonly formsService: FormsService,
  ) {}

  async getFields(
    query: FieldQueryDto,
  ): Promise<{ data: FieldModel[]; total: number }> {
    try {
      const filter: FilterQuery<FieldModel> = {};
      if (query.search) {
        const searchRegex = new RegExp(query.search, 'i');
        filter.$or = [
          { label: searchRegex },
          { field_type: searchRegex },
          { placeholder: searchRegex },
        ];
      }
      const [fields, total] = await Promise.all([
        this.fieldModel
          .find(filter)
          .skip(query.skip)
          .limit(query.limit)
          .sort({ [query.sortField]: query.sortOrder as SortOrder })
          .exec(),
        this.fieldModel.countDocuments(filter).exec(),
      ]);
      return { data: fields, total };
    } catch (err) {
      return Promise.reject(new Error(`Failed to get fields: ${err}`));
    }
  }

  async getField(fieldId: string): Promise<FieldModel> {
    try {
      const field = await this.fieldModel.findOne({
        uid: fieldId,
      });
      if (!field) {
        return Promise.reject(new Error('Field not found'));
      }
      return field;
    } catch (err) {
      return Promise.reject(new Error(`Failed to get field: ${err}`));
    }
  }

  async updateField(
    fieldId: string,
    updateFieldDto: Partial<CreateFieldDto>,
  ): Promise<FieldModel | null> {
    try {
      // Check if field exists
      const field = await this.fieldModel.findOne({
        uid: fieldId,
      });
      if (!field) {
        return Promise.reject(new Error('Field not found'));
      }

      // Update field
      const updatedField = await this.fieldModel.findOneAndUpdate(
        { uid: fieldId },
        { ...updateFieldDto },
        { upsert: false, new: true },
      );
      if (!updatedField) {
        return Promise.reject(new Error('Failed to update field'));
      }
      return Promise.resolve(updatedField);
    } catch (err) {
      return Promise.reject(new Error(`Failed to update field: ${err}`));
    }
  }

  async deleteField(fieldId: string): Promise<void> {
    try {
      const result = await this.fieldModel.deleteOne({ uid: fieldId });
      if (result.deletedCount === 0) {
        return Promise.reject(new Error('Field not found'));
      }
    } catch (err) {
      return Promise.reject(new Error(`Failed to delete field: ${err}`));
    }
  }

  async getFormTemplate(
    formId: string,
    uid: string,
  ): Promise<{ data: FieldModel[]; total: number }> {
    try {
      const filter: FilterQuery<FieldModel> = {};
      filter.form_uid = formId;
      filter.uid = uid;

      const [fields, total] = await Promise.all([
        this.fieldModel
          .find(filter)
          .exec(),
        this.fieldModel.countDocuments(filter).exec(),
      ]);
      return { data: fields, total };
    } catch (err) {
      return Promise.reject(new Error(`Failed to get fields: ${err}`));
    }
  }

  async upsertFormPage(
    formId: string,
    uid: string,
    updateFormTemplateDto: Partial<CreateFieldDto>,
  ): Promise<FieldModel> {
    try {
      const filter = {
        form_uid: formId,
        uid: uid,
      };

      const updateData: Partial<FieldModel> = {
        form_uid: formId,
        uid: uid,
        page_title: updateFormTemplateDto.page_title,
        components: updateFormTemplateDto.components,
      };

      const upsertedField = await this.fieldModel.findOneAndUpdate(
        filter,
        { $set: updateData },
        { upsert: true, new: true },
      );

      if (!upsertedField) {
        return Promise.reject(new Error('Failed to upsert form page'));
      }

      await this.formsService.updateFormPageCount(formId);

      return Promise.resolve(upsertedField);
    } catch (err) {
      return Promise.reject(new Error(`Failed to upsert form page: ${err}`));
    }
  }

  async deleteFormPage(formId: string, uid: string): Promise<void> {
    try {
      const result = await this.fieldModel.deleteOne({
        form_uid: formId,
        uid: uid,
      });
      if (result.deletedCount === 0) {
        return Promise.reject(new Error('Form page not found'));
      }
      await this.formsService.updateFormPageCount(formId);
    } catch (err) {
      return Promise.reject(new Error(`Failed to delete form page: ${err}`));
    }
  }
}
