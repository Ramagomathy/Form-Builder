import { BadRequestException, Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdvancedAnalyticsService } from './advanced-analytics.service';
import { ok } from '../utils/api-response';

/**
 * Route path is camelCase to match the URLs the Analytics page already calls:
 * `/api/advancedAnalytics/:formId` and `/api/advancedAnalytics/:formId/summary`.
 */
@ApiTags('advancedAnalytics')
@Controller('advancedAnalytics')
export class AdvancedAnalyticsController {
  constructor(private readonly advancedAnalytics: AdvancedAnalyticsService) {}

  @Get(':formId/summary')
  @ApiOperation({ summary: 'Roll-up of per-visitor analytics for a form' })
  async summary(@Param('formId') formId: string) {
    try {
      return ok(await this.advancedAnalytics.summary(formId));
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'Failed to build summary',
      );
    }
  }

  @Get(':formId')
  @ApiOperation({ summary: 'Per-visitor event breakdown for a form' })
  async byForm(@Param('formId') formId: string) {
    try {
      return ok(await this.advancedAnalytics.byForm(formId));
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'Failed to build advanced analytics',
      );
    }
  }
}
