import { Injectable } from '@nestjs/common';
import { PublishModel } from './model';
import { FilterQuery, Model, ProjectionType } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { v4 as uuidv4 } from 'uuid';
import { FormsService } from 'src/forms/forms.service';
import { PublishBodyDto, RepublishBodyDto } from './dto/publish.dto';
import {
  DeletePublishResponseDto,
  GetAllPublishesResponseDto,
  PublishResponseDto,
} from './dto/publish.response.dto';
import { getCurrentDate } from 'src/utils/helper';
import { FORM_STATUS, PUBLISH_STATUS } from 'src/utils/app.constants';
import { FormModel } from 'src/forms/model';

@Injectable()
export class PublishService {
  constructor(
    @InjectModel(PublishModel.name)
    private readonly publishModel: Model<PublishModel>,
    @InjectModel(FormModel.name)  
    private readonly formModel: Model<FormModel>,
    private readonly formsService: FormsService,
  ) {}

  // The project access token is a write-only credential, so it is never
  // returned to the form builder.
  private readonly publishProjection: ProjectionType<PublishModel> = {
    'project.access_token': 0,
  };

  async publishForm(
    formId: string,
    body: PublishBodyDto,
    publishedBy?: string,
  ) {
    try {
      const form = await this.formsService.getFormById(formId);
      if (!form) {
        return Promise.reject(new Error('Form not found'));
      }

      if (!form.connectivity_options) {
        return Promise.reject(new Error('Form is not connected to a project'));
      }

      const allowedEnvironments = form.connectivity_options.environments;
      if (allowedEnvironments && allowedEnvironments.length > 0) {
        const invalidEnvironments = body.environments.filter(
          (env) => !allowedEnvironments.includes(env),
        );
        if (invalidEnvironments.length > 0) {
          const invalid = invalidEnvironments.join(', ');
          const allowed = allowedEnvironments.join(', ');
          return Promise.reject(
            new Error(
              `Invalid environment(s) for this project: ${invalid}. ` +
                `Allowed environments are: ${allowed}`,
            ),
          );
        }
      }

      const publishData: Partial<PublishModel> = {
        form: {
          uid: form.uid,
          title: form.title,
          description: form.description,
          type: form.type,
        },
        project: {
          project_name: form.connectivity_options.project_name,
          project_key: form.connectivity_options.project_key,
          access_token: form.connectivity_options.access_token,
          region: form.connectivity_options.region,
        },
      };
      const currentDate = getCurrentDate();
      for (const env of body.environments) {
        await this.publishModel.updateOne(
          {
            'form.uid': form.uid,
            environment_uid: env,
          },
          {
            $set: {
              form: publishData.form,
              project: publishData.project,
              pages: body.pages,
              environment_uid: env,
              created_at: currentDate,
              ...(publishedBy ? { published_by: publishedBy } : {}),
            },
            $setOnInsert: {
              uid: uuidv4(),
            },
          },
          {
            upsert: true,
          },
        );
      }

      await this.formModel.updateOne(
        { uid: formId },
        { status: FORM_STATUS.PUBLISHED, updated_at: getCurrentDate() },
      );
      
      return true;
    } catch (err) {
      return Promise.reject(new Error(`Failed to publish form: ${err}`));
    }
  }

  async getPublishedForms(
    projectKey: string,
    formId: string,
    environment: string,
  ) {
    try {
      const publishedForm = await this.publishModel.findOne({
        'project.project_key': projectKey,
        'form.uid': formId,
        environment_uid: environment,
      });
      if (!publishedForm) {
        return Promise.reject(new Error('Published form not found'));
      }
      return publishedForm;
    } catch (err) {
      return Promise.reject(new Error(`Failed to get published form: ${err}`));
    }
  }

  async getAllPublishes(formId?: string): Promise<GetAllPublishesResponseDto> {
    try {
      const filter: FilterQuery<PublishModel> = {};
      if (formId) {
        filter['form.uid'] = formId;
      }
      const [publishes, count] = await Promise.all([
        this.publishModel
          .find(filter, this.publishProjection)
          .sort({ created_at: -1 })
          .exec(),
        this.publishModel.countDocuments(filter).exec(),
      ]);
      return {
        publishes: publishes.map((publish) => this.toPublishResponse(publish)),
        count,
        ...(formId ? { formId } : {}),
      };
    } catch (err) {
      return Promise.reject(new Error(`Failed to get publishes: ${err}`));
    }
  }

  async getPublishById(
    publishId: string,
    formId?: string,
  ): Promise<PublishResponseDto> {
    try {
      const publish = await this.publishModel.findOne(
        { uid: publishId },
        this.publishProjection,
      );
      if (!publish) {
        return Promise.reject(new Error('Publish record not found'));
      }
      if (formId && publish.form?.uid !== formId) {
        return Promise.reject(
          new Error('Publish record does not belong to the given form'),
        );
      }
      return Promise.resolve(this.toPublishResponse(publish));
    } catch (err) {
      return Promise.reject(new Error(`Failed to get publish record: ${err}`));
    }
  }

  async deletePublish(
    publishId: string,
    formId?: string,
  ): Promise<DeletePublishResponseDto> {
    try {
      const publish = await this.publishModel.findOne({ uid: publishId });
      if (!publish) {
        return Promise.reject(new Error('Publish record not found'));
      }
      if (formId && publish.form?.uid !== formId) {
        return Promise.reject(
          new Error('Publish record does not belong to the given form'),
        );
      }
      const formUid = publish.form?.uid;
      await this.publishModel.deleteOne({ uid: publishId });

      // The form is only published as long as at least one publish record
      // survives, so removing the last one moves it back to draft.
      if (formUid) {
        const remaining = await this.publishModel.countDocuments({
          'form.uid': formUid,
        });
        if (remaining === 0) {
          await this.formModel.updateOne(
            { uid: formUid },
            { status: FORM_STATUS.DRAFT, updated_at: getCurrentDate() },
          );
        }
      }
      return Promise.resolve({
        message: 'Publish record deleted successfully',
        deletedPublishId: publishId,
      });
    } catch (err) {
      return Promise.reject(
        new Error(`Failed to delete publish record: ${err}`),
      );
    }
  }

  async republishForm(
    publishId: string,
    body: RepublishBodyDto,
  ): Promise<PublishResponseDto> {
    try {
      const publish = await this.publishModel.findOne({ uid: publishId });
      if (!publish) {
        return Promise.reject(new Error('Publish record not found'));
      }
      const formUid = publish.form?.uid;
      if (body.formId && formUid !== body.formId) {
        return Promise.reject(
          new Error('Publish record does not belong to the given form'),
        );
      }
      const environments =
        body.environments && body.environments.length > 0
          ? body.environments
          : [publish.environment_uid];

      // Reuse the publish flow so environment validation, the upsert and the
      // form status update stay in one place.
      await this.publishForm(
        formUid,
        { pages: publish.pages || [], environments },
        publish.published_by,
      );

      const republished = await this.publishModel.findOne(
        { 'form.uid': formUid, environment_uid: environments[0] },
        this.publishProjection,
      );
      if (!republished) {
        return Promise.reject(new Error('Failed to republish form'));
      }
      return Promise.resolve(
        this.toPublishResponse(
          republished,
          environments,
          'Form republished successfully',
        ),
      );
    } catch (err) {
      return Promise.reject(new Error(`Failed to republish form: ${err}`));
    }
  }

  private toPublishResponse(
    publish: PublishModel,
    environments?: string[],
    message?: string,
  ): PublishResponseDto {
    return {
      uid: publish.uid,
      formId: publish.form?.uid,
      pages: publish.pages || [],
      environments: environments || [publish.environment_uid],
      publishedAt: publish.created_at
        ? new Date(publish.created_at).toISOString()
        : '',
      publishedBy: publish.published_by || '',
      status: PUBLISH_STATUS.PUBLISHED,
      ...(message ? { message } : {}),
    };
  }
}
