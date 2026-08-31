import { Module } from '@nestjs/common';
import { AnalyticsModule } from '../analytics/analytics.module';
import { AdvancedAnalyticsService } from './advanced-analytics.service';
import { AdvancedAnalyticsController } from './advanced-analytics.controller';

@Module({
  imports: [AnalyticsModule],
  controllers: [AdvancedAnalyticsController],
  providers: [AdvancedAnalyticsService],
})
export class AdvancedAnalyticsModule {}
