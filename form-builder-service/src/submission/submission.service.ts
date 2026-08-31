import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { SubmissionModel, SubmissionModelSchema } from './model';
import { FilterQuery, Model, SortOrder, Connection } from 'mongoose';
import { CreateSubmissionDto } from './dto/create.submission.dto';
import { getCurrentDate } from '../utils/helper';
import { InjectConnection } from '@nestjs/mongoose';
import { SubmissionQueryDto } from './dto/query.dto';

@Injectable()
export class SubmissionService {
  private modelCache: Map<string, Model<SubmissionModel>> = new Map();

  constructor(@InjectConnection() private readonly connection: Connection) {}

  private getCollectionName(formId: string, environment: string): string {
    return `submission_${formId}_${environment}`;
  }

  private async getModel(
    formId: string,
    environment: string,
    createCollection?: boolean,
  ): Promise<Model<SubmissionModel> | undefined> {
    const collectionName = this.getCollectionName(formId, environment);
    const cacheKey = collectionName;

    if (this.modelCache.has(cacheKey)) {
      return this.modelCache.get(cacheKey)!;
    }

    // Check if collection exists in MongoDB
    const db = this.connection.db;
    if (!db) {
      return undefined;
    }
    const collections = await db
      .listCollections({ name: collectionName })
      .toArray();
    const collectionExists = collections.length > 0;

    // Check if model already exists in connection
    let model: Model<SubmissionModel> | undefined;
    if (this.connection.models[collectionName]) {
      model = this.connection.models[collectionName] as Model<SubmissionModel>;
    } else if (collectionExists || createCollection) {
      // Create model if collection exists in DB or if we're creating a new one
      model = this.connection.model<SubmissionModel>(
        collectionName,
        SubmissionModelSchema,
        collectionName,
      );
    }

    if (model) {
      this.modelCache.set(cacheKey, model);
    }
    return model;
  }

  async createSubmission(
    createSubmissionDto: CreateSubmissionDto,
    ipAddress: string,
  ) {
    try {
      const dynamicModel = await this.getModel(
        createSubmissionDto.formId,
        createSubmissionDto.environment,
        true,
      );

      if (!dynamicModel) {
        return Promise.reject(new Error('Failed to create collection'));
      }

      const currentDate = getCurrentDate();
      const submission: SubmissionModel = {
        uid: uuidv4(),
        formId: createSubmissionDto.formId,
        environment: createSubmissionDto.environment,
        response: createSubmissionDto.response,
        submitted_at: currentDate,
        identifier: {
          ip: ipAddress,
        },
      };
      const createdSubmission = await dynamicModel.create(submission);
      return createdSubmission;
    } catch (err) {
      return Promise.reject(new Error(`Failed to create submission: ${err}`));
    }
  }

  async getSubmissions(
    formId: string,
    query: SubmissionQueryDto,
  ): Promise<{ data: SubmissionModel[]; total: number }> {
    try {
      const dynamicModel = await this.getModel(formId, query.environment);

      if (!dynamicModel) {
        return Promise.reject(new Error('Invalid form id or environment'));
      }

      const filter: FilterQuery<SubmissionModel> = {};
      const [submissions, total] = await Promise.all([
        dynamicModel
          .find(filter, { uid: 0, formId: 0, environment: 0 })
          .skip(query.skip)
          .limit(query.limit)
          .sort({ [query.sortField]: query.sortOrder as SortOrder })
          .exec(),
        dynamicModel.countDocuments(filter).exec(),
      ]);
      return Promise.resolve({ data: submissions, total });
    } catch (err) {
      return Promise.reject(new Error(`Failed to get submissions: ${err}`));
    }
  }
}
