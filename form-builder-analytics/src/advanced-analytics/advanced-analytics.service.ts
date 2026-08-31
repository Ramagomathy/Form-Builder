import { Injectable } from '@nestjs/common';
import { AnalyticsService } from '../analytics/analytics.service';
import { getCurrentDate, round, tally } from '../utils/helper';

export interface UserEvent {
  eventType: string;
  fieldId: string;
  fieldLabel: string;
  value: string | null;
  timestamp: string;
}

export interface UserAnalytics {
  userId: string;
  totalEvents: number;
  firstEvent: string;
  lastEvent: string;
  /** Seconds between the visitor's first and last event. */
  sessionDuration: number;
  eventsByType: Record<string, number>;
  fieldInteractions: Record<string, { fieldLabel: string; count: number }>;
  events: UserEvent[];
}

export interface AdvancedAnalyticsData {
  formId: string;
  totalUsers: number;
  totalEvents: number;
  lastUpdated: string;
  users: UserAnalytics[];
}

export interface AdvancedAnalyticsSummary {
  formId: string;
  summary: {
    totalUsers: number;
    activeUsers: number;
    totalEvents: number;
    averageEventsPerUser: number;
    averageSessionDuration: number;
    lastUpdated: string;
  };
  eventTypeDistribution: Record<string, number>;
  topUsers: Array<{ userId: string; totalEvents: number; lastActive: string }>;
}

/** A visitor counts as "active" if they produced an event in this window. */
const ACTIVE_WINDOW_MS = 24 * 60 * 60 * 1000;
/** How many of the busiest visitors the summary reports. */
const TOP_USERS_LIMIT = 5;

@Injectable()
export class AdvancedAnalyticsService {
  constructor(private readonly analyticsService: AnalyticsService) {}

  /** Per-visitor event breakdown for a form. */
  async byForm(formId: string): Promise<AdvancedAnalyticsData> {
    const users = await this.buildUsers(formId);

    return {
      formId,
      totalUsers: users.length,
      totalEvents: users.reduce((sum, user) => sum + user.totalEvents, 0),
      lastUpdated: getCurrentDate().toISOString(),
      users,
    };
  }

  /** Roll-up of the same data, for the summary tiles and charts. */
  async summary(formId: string): Promise<AdvancedAnalyticsSummary> {
    const users = await this.buildUsers(formId);
    const now = getCurrentDate().getTime();

    const totalEvents = users.reduce((sum, user) => sum + user.totalEvents, 0);

    const activeUsers = users.filter((user) => {
      const last = new Date(user.lastEvent).getTime();
      return !Number.isNaN(last) && now - last <= ACTIVE_WINDOW_MS;
    }).length;

    const averageSessionDuration =
      users.length > 0
        ? round(
            users.reduce((sum, user) => sum + user.sessionDuration, 0) /
              users.length,
          )
        : 0;

    // Distribution across all visitors, summed from each visitor's own tally.
    const eventTypeDistribution = users.reduce<Record<string, number>>(
      (acc, user) => {
        for (const [type, count] of Object.entries(user.eventsByType)) {
          acc[type] = (acc[type] ?? 0) + count;
        }
        return acc;
      },
      {},
    );

    const topUsers = [...users]
      .sort((a, b) => b.totalEvents - a.totalEvents)
      .slice(0, TOP_USERS_LIMIT)
      .map((user) => ({
        userId: user.userId,
        totalEvents: user.totalEvents,
        lastActive: user.lastEvent,
      }));

    return {
      formId,
      summary: {
        totalUsers: users.length,
        activeUsers,
        totalEvents,
        averageEventsPerUser:
          users.length > 0 ? round(totalEvents / users.length) : 0,
        averageSessionDuration,
        lastUpdated: getCurrentDate().toISOString(),
      },
      eventTypeDistribution,
      topUsers,
    };
  }

  /** Group a form's raw events by visitor. Shared by both endpoints above. */
  private async buildUsers(formId: string): Promise<UserAnalytics[]> {
    const events = await this.analyticsService.eventsByForm(formId);
    if (events.length === 0) return [];

    const toIso = (value: unknown): string =>
      value instanceof Date ? value.toISOString() : String(value ?? '');

    const grouped = new Map<string, typeof events>();
    for (const event of events) {
      const bucket = grouped.get(event.userId);
      if (bucket) bucket.push(event);
      else grouped.set(event.userId, [event]);
    }

    return [...grouped.entries()].map(([userId, userEvents]) => {
      // eventsByForm sorts ascending, so ends are first/last chronologically.
      const first = new Date(toIso(userEvents[0].timestamp));
      const last = new Date(toIso(userEvents[userEvents.length - 1].timestamp));

      const sessionDuration =
        !Number.isNaN(first.getTime()) && !Number.isNaN(last.getTime())
          ? round((last.getTime() - first.getTime()) / 1000)
          : 0;

      const fieldInteractions = userEvents.reduce<
        Record<string, { fieldLabel: string; count: number }>
      >((acc, event) => {
        if (!event.fieldId) return acc;
        const existing = acc[event.fieldId];
        if (existing) existing.count += 1;
        else
          acc[event.fieldId] = {
            fieldLabel: event.fieldLabel || event.fieldId,
            count: 1,
          };
        return acc;
      }, {});

      return {
        userId,
        totalEvents: userEvents.length,
        firstEvent: toIso(userEvents[0].timestamp),
        lastEvent: toIso(userEvents[userEvents.length - 1].timestamp),
        sessionDuration,
        eventsByType: tally(userEvents, (event) => event.eventType),
        fieldInteractions,
        events: userEvents.map((event) => ({
          eventType: event.eventType,
          fieldId: event.fieldId,
          fieldLabel: event.fieldLabel,
          value: event.value ?? null,
          timestamp: toIso(event.timestamp),
        })),
      };
    });
  }
}
