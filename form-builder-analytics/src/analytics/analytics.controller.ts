import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { TrackEventDto } from './dto/track.dto';
import { ok } from '../utils/api-response';
import { getRequestIp } from '../utils/helper';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  /**
   * Tracking beacon. Called by exported form HTML and by the SDK's injected
   * trackers on every field interaction, so it stays deliberately cheap.
   */
  @Post('track')
  @ApiOperation({ summary: 'Record a form interaction event' })
  async track(@Body() body: TrackEventDto, @Req() request: Request) {
    try {
      const event = await this.analyticsService.track(body, {
        ip: getRequestIp(request),
      });
      return ok(event);
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'Failed to record event',
      );
    }
  }

  @Get('submissions/:formId')
  @ApiOperation({ summary: 'Aggregated submission analytics for a form' })
  async submissionAnalytics(@Param('formId') formId: string) {
    try {
      return ok(await this.analyticsService.submissionAnalytics(formId));
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'Failed to build analytics',
      );
    }
  }
}
