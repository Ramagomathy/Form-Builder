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
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create.submission.dto';
import { ok } from '../utils/api-response';
import { getRequestIp } from '../utils/helper';

@ApiTags('submissions')
@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  /** Called by the SDK and by exported form HTML when a form is submitted. */
  @Post('submit')
  @ApiOperation({ summary: 'Record a form submission' })
  async submit(@Body() body: CreateSubmissionDto, @Req() request: Request) {
    try {
      const submission = await this.submissionsService.create(body, {
        ip: getRequestIp(request),
        userAgent: request.headers['user-agent'],
      });
      return ok(submission);
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'Failed to record submission',
      );
    }
  }

  @Get('form/:formId')
  @ApiOperation({ summary: 'List submissions for a form, newest first' })
  async listByForm(@Param('formId') formId: string) {
    try {
      return ok(await this.submissionsService.findByForm(formId));
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'Failed to fetch submissions',
      );
    }
  }

  @Get('form/:formId/stats')
  @ApiOperation({ summary: 'Submission count and average completion time' })
  async statsByForm(@Param('formId') formId: string) {
    try {
      return ok(await this.submissionsService.statsByForm(formId));
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'Failed to fetch submission stats',
      );
    }
  }
}
