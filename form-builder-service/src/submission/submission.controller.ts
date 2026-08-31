import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UsePipes,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SubmissionService } from './submission.service';
import { CreateSubmissionDto } from './dto/create.submission.dto';
import { SubmissionQueryDto } from './dto/query.dto';
import { createValidationPipe } from '../utils/pipes/validation.pipe';
import { Request } from 'express';

@ApiTags('Submissions')
@Controller('submission')
export class SubmissionController {
  constructor(private readonly submissionService: SubmissionService) {}

  @Post()
  @UsePipes(createValidationPipe())
  async createSubmission(
    @Body() createSubmissionDto: CreateSubmissionDto,
    @Req() request: Request,
  ) {
    try {
      // Extract IP address from request
      const ipAddress =
        (request.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        (request.headers['x-real-ip'] as string) ||
        request.ip ||
        request.socket.remoteAddress ||
        'unknown';

      const submission = await this.submissionService.createSubmission(
        createSubmissionDto,
        ipAddress,
      );
      return submission;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }

  @Get(':formId')
  @UsePipes(createValidationPipe())
  async getSubmissions(
    @Param('formId') formId: string,
    @Query() queryDto: SubmissionQueryDto,
  ) {
    try {
      const submissions = await this.submissionService.getSubmissions(
        formId,
        queryDto,
      );
      return submissions;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }
}
