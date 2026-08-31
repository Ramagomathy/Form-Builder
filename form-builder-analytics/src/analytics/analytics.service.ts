import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AnalyticsEventModel } from './model';
import { TrackEventDto } from './dto/track.dto';
import { SubmissionsService } from '../submissions/submissions.service';
import {
  getCurrentDate,
  isEmptyValue,
  round,
  toDateKey,
  valueToLabel,
} from '../utils/helper';

export interface FieldAnalytics {
  totalResponses: number;
  emptyResponses: number;
  completionRate: number;
  uniqueValues: number;
  topValues: Array<{ value: string; count: number; percentage: number }>;
}

export interface SubmissionAnalytics {
  formId: string;
  overview: {
    totalSubmissions: number;
    uniqueUsers: number;
    firstSubmission: string;
    lastSubmission: string;
  };
  completionTime: {
    average: number;
    minimum: number;
    maximum: number;
    unit: string;
  };
  submissionsByDate: Record<string, number>;
  fieldAnalytics: Record<string, FieldAnalytics>;
  recentSubmissions: Array<{
    id: string;
    userId: string;
    timestamp: string;
    completionTime: number;
  }>;
}

/** How many most-frequent values to report per field. */
const TOP_VALUES_LIMIT = 5;
/** How many submissions to include in the "recent" tail. */
const RECENT_LIMIT = 10;

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(AnalyticsEventModel.name)
    private readonly eventModel: Model<AnalyticsEventModel>,
    private readonly submissionsService: SubmissionsService,
  ) {}

  /** Record one interaction event. */
  async track(dto: TrackEventDto, context: { ip: string }) {
    const timestamp = dto.timestamp ? new Date(dto.timestamp) : getCurrentDate();

    const created = await this.eventModel.create({
      formId: dto.formId,
      userId: dto.userId || context.ip,
      eventType: dto.eventType,
      fieldId: dto.fieldId ?? '',
      fieldLabel: dto.fieldLabel ?? '',
      value: dto.value ?? null,
      timestamp: Number.isNaN(timestamp.getTime()) ? getCurrentDate() : timestamp,
    });

    return { id: String(created._id), formId: created.formId };
  }

  /**
   * Aggregate a form's submissions into the shape the Analytics page renders:
   * overview counters, completion-time spread, a by-date series, per-field
   * response breakdowns, and a recent-submissions tail.
   */
  async submissionAnalytics(formId: string): Promise<SubmissionAnalytics> {
    const submissions = await this.submissionsService.rawByForm(formId);

    if (submissions.length === 0) {
      return {
        formId,
        overview: {
          totalSubmissions: 0,
          uniqueUsers: 0,
          firstSubmission: '',
          lastSubmission: '',
        },
        completionTime: { average: 0, minimum: 0, maximum: 0, unit: 'seconds' },
        submissionsByDate: {},
        fieldAnalytics: {},
        recentSubmissions: [],
      };
    }

    const toIso = (value: unknown): string =>
      value instanceof Date ? value.toISOString() : String(value ?? '');

    // --- overview -------------------------------------------------------
    const uniqueUsers = new Set(submissions.map((s) => s.userId)).size;

    // rawByForm sorts ascending, so the ends are first/last chronologically.
    const firstSubmission = toIso(submissions[0].timestamp);
    const lastSubmission = toIso(submissions[submissions.length - 1].timestamp);

    // --- completion time ------------------------------------------------
    const times = submissions
      .map((s) => s.metadata?.completionTime ?? 0)
      .filter((value) => value > 0);

    const completionTime = {
      average:
        times.length > 0
          ? round(times.reduce((sum, v) => sum + v, 0) / times.length)
          : 0,
      minimum: times.length > 0 ? round(Math.min(...times)) : 0,
      maximum: times.length > 0 ? round(Math.max(...times)) : 0,
      unit: 'seconds',
    };

    // --- submissions by date -------------------------------------------
    const submissionsByDate = submissions.reduce<Record<string, number>>(
      (acc, s) => {
        const stamp =
          s.timestamp instanceof Date ? s.timestamp : new Date(s.timestamp);
        if (Number.isNaN(stamp.getTime())) return acc;
        const key = toDateKey(stamp);
        acc[key] = (acc[key] ?? 0) + 1;
        return acc;
      },
      {},
    );

    // --- per-field analytics -------------------------------------------
    // Every field seen across all submissions, so a field that only appears
    // in some submissions still reports its empty responses correctly.
    const fieldIds = new Set<string>();
    submissions.forEach((s) =>
      Object.keys(s.submittedData ?? {}).forEach((key) => fieldIds.add(key)),
    );

    const fieldAnalytics: Record<string, FieldAnalytics> = {};
    for (const fieldId of fieldIds) {
      const values = submissions.map((s) => s.submittedData?.[fieldId]);
      const answered = values.filter((v) => !isEmptyValue(v));
      const emptyResponses = values.length - answered.length;

      const counts = answered.reduce<Record<string, number>>((acc, value) => {
        const label = valueToLabel(value);
        acc[label] = (acc[label] ?? 0) + 1;
        return acc;
      }, {});

      const topValues = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, TOP_VALUES_LIMIT)
        .map(([value, count]) => ({
          value,
          count,
          percentage: answered.length > 0
            ? round((count / answered.length) * 100)
            : 0,
        }));

      fieldAnalytics[fieldId] = {
        totalResponses: answered.length,
        emptyResponses,
        completionRate:
          values.length > 0 ? round((answered.length / values.length) * 100) : 0,
        uniqueValues: Object.keys(counts).length,
        topValues,
      };
    }

    // --- recent tail ----------------------------------------------------
    const recentSubmissions = [...submissions]
      .reverse()
      .slice(0, RECENT_LIMIT)
      .map((s) => ({
        id: String(s._id),
        userId: s.userId,
        timestamp: toIso(s.timestamp),
        completionTime: s.metadata?.completionTime ?? 0,
      }));

    return {
      formId,
      overview: {
        totalSubmissions: submissions.length,
        uniqueUsers,
        firstSubmission,
        lastSubmission,
      },
      completionTime,
      submissionsByDate,
      fieldAnalytics,
      recentSubmissions,
    };
  }

  /** Raw events for a form, oldest first. Consumed by advanced analytics. */
  async eventsByForm(formId: string) {
    return this.eventModel.find({ formId }).sort({ timestamp: 1 }).lean().exec();
  }
}
