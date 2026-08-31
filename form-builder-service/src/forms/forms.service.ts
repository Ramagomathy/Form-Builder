import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { FormModel } from './model';
import { FieldModel } from '../fields/fields.model';
import { FilterQuery, Model, ProjectionType, SortOrder } from 'mongoose';
import { getCurrentDate } from '../utils/helper';
import { FORM_STATUS, FORM_TYPES } from 'src/utils/app.constants';
import { InjectModel } from '@nestjs/mongoose';
import { FormQueryDto } from './dto/query.dto';
import { SaveFormDto } from './dto/save.forms.dto';
import { FieldsService } from 'src/fields/fields.service';

@Injectable()
export class FormsService {
  constructor(
    @InjectModel(FormModel.name)
    private readonly formModel: Model<FormModel>,
    @InjectModel(FieldModel.name)
    private readonly formFieldModel: Model<FieldModel>,
    private readonly fieldsService: FieldsService,
  ) {}

  async createForm(
    createFormDto: Partial<FormModel>,
    { userId, organizationUid }: { userId: string; organizationUid: string },
  ) {
    try {
      const currentDate = getCurrentDate();
      const pageUId = uuidv4();
      const form: FormModel = {
        uid: uuidv4(),
        title: createFormDto.title || '',
        description: createFormDto.description || '',
        type: createFormDto.type || FORM_TYPES.SINGLE,
        status: FORM_STATUS.DRAFT,
        page_count: 1,
        organization_uid: organizationUid,
        created_by: userId,
        created_at: currentDate,
        updated_by: userId,
        updated_at: currentDate,
      };
      const createdForm = await this.formModel.create(form);
      await this.fieldsService.upsertFormPage(createdForm.uid, pageUId, {
        page_id: 'page-1',
        page_title: 'Page 1',
        components: [],
      });
      await this.pushOrder(createdForm.uid, pageUId);
      return createdForm;
    } catch (err) {
      return Promise.reject(new Error(`Failed to create form: ${err}`));
    }
  }

  async getForms(
    query: FormQueryDto,
    organizationUid: string,
  ): Promise<{ data: FormModel[]; total: number }> {
    try {
      const filter: FilterQuery<FormModel> = {
        deleted_at: { $exists: false },
        organization_uid: organizationUid,
      };
      if (query.search) {
        const searchRegex = new RegExp(query.search, 'i');
        filter.$or = [{ name: searchRegex }, { description: searchRegex }];
      }
      const projection: ProjectionType<FormModel> = { connectivity_options: 0 };
      const [forms, total] = await Promise.all([
        this.formModel
          .find(filter, projection)
          .skip(query.skip)
          .limit(query.limit)
          .sort({ [query.sortField]: query.sortOrder as SortOrder })
          .exec(),
        this.formModel.countDocuments(filter).exec(),
      ]);
      return { data: forms, total };
    } catch (err) {
      return Promise.reject(new Error(`Failed to get forms: ${err}`));
    }
  }

  async deleteForm(
    formId: string,
    { userId, organizationUid }: { userId: string; organizationUid: string },
  ): Promise<{ success: boolean; message: string }> {
    try {
      // Check if form exists
      const form = await this.formModel.findOne({
        uid: formId,
        organization_uid: organizationUid,
        deleted_at: { $exists: false },
      });
      if (!form) {
        return Promise.reject(new Error('Form not found'));
      }
      // Check if form is already deleted
      if (form.deleted_at) {
        return Promise.reject(new Error('Form already deleted'));
      }
      // Delete form
      await this.formModel.updateOne(
        {
          uid: formId,
          organization_uid: organizationUid,
        },
        { deleted_at: getCurrentDate(), deleted_by: userId },
      );
      return Promise.resolve({
        success: true,
        message: 'Form deleted successfully',
      });
    } catch (err) {
      return Promise.reject(new Error(`Failed to delete form: ${err}`));
    }
  }

  async updateForm(
    formId: string,
    updateFormDto: Partial<FormModel>,
    { userId, organizationUid }: { userId: string; organizationUid: string },
  ): Promise<FormModel | null> {
    try {
      // Check if form exists
      const form = await this.formModel.findOne({
        uid: formId,
        organization_uid: organizationUid,
        deleted_at: { $exists: false },
      });
      if (!form) {
        return Promise.reject(new Error('Form not found'));
      }

      // Update form
      const updatedForm = await this.formModel.findOneAndUpdate(
        { uid: formId, organization_uid: organizationUid },
        { ...updateFormDto, updated_by: userId, updated_at: getCurrentDate() },
        { upsert: false, new: true },
      );
      if (!updatedForm) {
        return Promise.reject(new Error('Failed to update form'));
      }
      return Promise.resolve(updatedForm);
    } catch (err) {
      return Promise.reject(new Error(`Failed to update form: ${err}`));
    }
  }

  async getForm(
    formId: string,
    organizationUid: string,
  ): Promise<{
    form: FormModel;
  }> {
    try {
      const form = await this.formModel.findOne({
        uid: formId,
        organization_uid: organizationUid,
        deleted_at: { $exists: false },
      });

      if (!form) {
        return Promise.reject(new Error('Form not found'));
      }

      return { form: form };
    } catch (err) {
      return Promise.reject(new Error(`Failed to get form template: ${err}`));
    }
  }

  async updateFormPageCount(formId: string): Promise<boolean> {
    try {
      const pageCount = await this.formFieldModel.countDocuments({
        form_uid: formId,
        deleted_at: { $exists: false },
      });
      await this.formModel.updateOne(
        { uid: formId },
        { page_count: pageCount },
      );
      return Promise.resolve(true);
    } catch (err) {
      return Promise.reject(
        new Error(`Failed to update form page count: ${err}`),
      );
    }
  }

  async getFormById(formId: string): Promise<FormModel> {
    try {
      const form = await this.formModel.findOne({ uid: formId });
      if (!form) {
        return Promise.reject(new Error('Form not found'));
      }
      return Promise.resolve(form);
    } catch (err) {
      return Promise.reject(new Error(`Failed to get form by id: ${err}`));
    }
  }

  async pushOrder(formId: string, pageId: string): Promise<boolean> {
    try {
      await this.formModel.updateOne(
        { uid: formId },
        { $push: { order: pageId } },
      );
      return Promise.resolve(true);
    } catch (err) {
      return Promise.reject(new Error(`Failed to push order: ${err}`));
    }
  }

  async getPageIDByIndex(formId: string, pageId: string): Promise<string> {
    try {
      const index = this.getPageIdIndex(pageId);

      const form = await this.formModel
        .findOne({ uid: formId }, { order: 1 })
        .lean();
      if (!form) {
        return Promise.reject(new Error('Form not found'));
      }
      const orderArray = (form as any).order as number[] | undefined;
      if (!Array.isArray(orderArray)) {
        return Promise.reject(new Error('Order not available'));
      }
      const valueAtIndex = orderArray[index];
      if (typeof valueAtIndex === 'undefined') {
        return Promise.reject(new Error('Index out of range'));
      }
      return Promise.resolve(valueAtIndex.toString());
    } catch (err) {
      return Promise.reject(
        new Error(`Failed to get page id by index: ${err}`),
      );
    }
  }

  getPageIdIndex(pageId: string): number {
    const match = pageId.trim().match(/page-(\d+)/);
    return match ? parseInt(match[1], 10) - 1 : NaN;
  }

  async pullOrder(formId: string, pageId: string): Promise<boolean> {
    try {
      const pageIdIndex = this.getPageIdIndex(pageId);

      await this.formModel.updateOne(
        { uid: formId },
        { $unset: { [`order.${pageIdIndex}`]: 1 } as any },
      );
      await this.formModel.updateOne(
        { uid: formId },
        { $pull: { order: null } },
      );
      return Promise.resolve(true);
    } catch (err) {
      return Promise.reject(new Error(`Failed to pull order: ${err}`));
    }
  }

  async saveForm(
    formId: string,
    saveFormDto: SaveFormDto,
    { userId, organizationUid }: { userId: string; organizationUid: string },
  ): Promise<{ success: boolean; message: string }> {
    try {
      const form = await this.formModel.findOne({
        uid: formId,
        organization_uid: organizationUid,
      });

      if (!form) {
        return Promise.reject(new Error('Form not found'));
      }

      if (form.deleted_at) {
        return Promise.reject(new Error('Form already deleted'));
      }

      for (const page of saveFormDto.pages || []) {
        const uid = await this.getPageIDByIndex(formId, page.page_id).catch(
          async (err) => {
            if (err.message === 'Index out of range') {
              const pageUId = uuidv4();
              await this.fieldsService.upsertFormPage(formId, pageUId, {
                page_id: page.page_id,
                page_title: page.page_title,
                components: [],
              });
              await this.pushOrder(formId, pageUId);
              return pageUId;
            } else {
              throw err;
            }
          },
        );

        await this.fieldsService.upsertFormPage(formId, uid, {
          page_id: page.page_id,
          page_title: page.page_title,
          components: page.components,
        });
      }
      return { success: true, message: 'Form saved successfully' };
    } catch (err) {
      return Promise.reject(new Error(`Failed to save form: ${err}`));
    }
  }

  async updateFormAnalytics(
    formId: string,
    analytics: boolean,
    { userId, organizationUid }: { userId: string; organizationUid: string },
  ): Promise<{
    success: boolean;
    message: string;
    analytics: boolean;
    advanced_analytics: boolean;
  }> {
    try {
      const form = await this.formModel.findOne({
        uid: formId,
        organization_uid: organizationUid,
        deleted_at: { $exists: false },
      });
      if (!form) {
        return Promise.reject(new Error('Form not found'));
      }

      // Advanced analytics builds on top of analytics, so switching analytics
      // off also switches advanced analytics off.
      const update: Partial<FormModel> = {
        analytics,
        ...(analytics ? {} : { advanced_analytics: false }),
        updated_by: userId,
        updated_at: getCurrentDate(),
      };
      const updatedForm = await this.formModel.findOneAndUpdate(
        { uid: formId, organization_uid: organizationUid },
        update,
        { upsert: false, new: true },
      );
      if (!updatedForm) {
        return Promise.reject(new Error('Failed to update form analytics'));
      }
      return Promise.resolve({
        success: true,
        message: `Analytics ${analytics ? 'enabled' : 'disabled'} successfully`,
        analytics: updatedForm.analytics ?? false,
        advanced_analytics: updatedForm.advanced_analytics ?? false,
      });
    } catch (err) {
      return Promise.reject(
        new Error(`Failed to update form analytics: ${err}`),
      );
    }
  }

  async updateFormAdvancedAnalytics(
    formId: string,
    advancedAnalytics: boolean,
    { userId, organizationUid }: { userId: string; organizationUid: string },
  ): Promise<{
    success: boolean;
    message: string;
    analytics: boolean;
    advanced_analytics: boolean;
  }> {
    try {
      const form = await this.formModel.findOne({
        uid: formId,
        organization_uid: organizationUid,
        deleted_at: { $exists: false },
      });
      if (!form) {
        return Promise.reject(new Error('Form not found'));
      }

      // Advanced analytics is a superset of analytics, so enabling it also
      // makes sure analytics itself is enabled.
      const update: Partial<FormModel> = {
        advanced_analytics: advancedAnalytics,
        ...(advancedAnalytics ? { analytics: true } : {}),
        updated_by: userId,
        updated_at: getCurrentDate(),
      };
      const updatedForm = await this.formModel.findOneAndUpdate(
        { uid: formId, organization_uid: organizationUid },
        update,
        { upsert: false, new: true },
      );
      if (!updatedForm) {
        return Promise.reject(
          new Error('Failed to update form advanced analytics'),
        );
      }
      return Promise.resolve({
        success: true,
        message: `Advanced analytics ${
          advancedAnalytics ? 'enabled' : 'disabled'
        } successfully`,
        analytics: updatedForm.analytics ?? false,
        advanced_analytics: updatedForm.advanced_analytics ?? false,
      });
    } catch (err) {
      return Promise.reject(
        new Error(`Failed to update form advanced analytics: ${err}`),
      );
    }
  }
}
