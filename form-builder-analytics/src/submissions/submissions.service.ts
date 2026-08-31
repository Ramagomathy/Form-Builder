import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SubmissionModel } from './model';
import { CreateSubmissionDto } from './dto/create.submission.dto';
import { getCurrentDate, round } from '../utils/helper';

/** Row shape the Submissions page maps over (it reads `_id` directly). */
export interface SubmissionRecord {
  _id: string;
  formId: string;
  userId: string;
  submittedData: Record<string, unknown>;
  metadata: {
    completionTime?: number;
    userAgent?: string;
    ipAddress?: string;
  };
  timestamp: string;
}

export interface FormStats {
  totalSubmissions: number;
  averageCompletionTime: number;
}

@Injectable()
export class SubmissionsService {
  constructor(
    @InjectModel(SubmissionModel.name)
    private readonly submissionModel: Model<SubmissionModel>,
  ) {}

  /** Persist one form submission. */
  async create(
    dto: CreateSubmissionDto,
    context: { ip: string; userAgent?: string },
  ): Promise<SubmissionRecord> {
    const timestamp = dto.timestamp ? new Date(dto.timestamp) : getCurrentDate();

    const created = await this.submissionModel.create({
      formId: dto.formId,
      formTitle: dto.formTitle ?? '',
      userId: dto.userId || context.ip,
      submittedData: dto.submittedData ?? {},
      metadata: {
        completionTime: dto.completionTime ?? 0,
        userAgent: context.userAgent,
        ipAddress: context.ip,
      },
      timestamp: Number.isNaN(timestamp.getTime()) ? getCurrentDate() : timestamp,
    });

    return this.toRecord(created);
  }

  /** All submissions for a form, newest first. */
  async findByForm(formId: string): Promise<SubmissionRecord[]> {
    const docs = await this.submissionModel
      .find({ formId })
      .sort({ timestamp: -1 })
      .lean()
      .exec();

    return docs.map((doc) => this.toRecord(doc));
  }

  /** Headline counters shown above the submissions table. */
  async statsByForm(formId: string): Promise<FormStats> {
    const docs = await this.submissionModel
      .find({ formId })
      .select('metadata.completionTime')
      .lean()
      .exec();

    if (docs.length === 0) {
      return { totalSubmissions: 0, averageCompletionTime: 0 };
    }

    const times = docs
      .map((doc) => doc.metadata?.completionTime ?? 0)
      .filter((value) => value > 0);

    const average =
      times.length > 0
        ? times.reduce((sum, value) => sum + value, 0) / times.length
        : 0;

    return {
      totalSubmissions: docs.length,
      averageCompletionTime: round(average),
    };
  }

  /** Shared by the analytics module so it does not duplicate the query. */
  async rawByForm(formId: string) {
    return this.submissionModel
      .find({ formId })
      .sort({ timestamp: 1 })
      .lean()
      .exec();
  }

  private toRecord(doc: any): SubmissionRecord {
    const timestamp: Date = doc.timestamp ?? getCurrentDate();
    return {
      _id: String(doc._id),
      formId: doc.formId,
      userId: doc.userId,
      submittedData: doc.submittedData ?? {},
      metadata: doc.metadata ?? {},
      timestamp:
        timestamp instanceof Date ? timestamp.toISOString() : String(timestamp),
    };
  }
}
