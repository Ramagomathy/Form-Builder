import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UsePipes,
  Headers,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { PublishService } from './publish.service';
import { FormHeadersDto } from './dto/header.dto';
import { PublishBodyDto, RepublishBodyDto } from './dto/publish.dto';
import { PublishQueryDto } from './dto/query.dto';
import {
  createValidationPipe,
  RequestHeader,
} from '../utils/pipes/validation.pipe';

/**
 * Routes are matched in declaration order, so handlers are declared from the
 * most specific path to the least specific one:
 *   1. static paths, 2. two-segment paths, 3. single-segment paths.
 * Handlers with a different HTTP verb or a different number of path segments
 * can never match the same request, so only same-verb/same-arity handlers
 * would compete - and there are none.
 */
@Controller(['publish', 'embed'])
export class PublishController {
  constructor(private readonly publishService: PublishService) {}

  @Get()
  @ApiOperation({ summary: 'List all publish records' })
  @UsePipes(createValidationPipe())
  async getAllPublishes(@Query() publishQueryDto: PublishQueryDto) {
    try {
      const publishes = await this.publishService.getAllPublishes(
        publishQueryDto.formId,
      );
      return publishes;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }

  @Post(':publishId/republish')
  @ApiOperation({
    summary: 'Republish an existing publish record',
    description:
      'Republishes the stored pages, optionally to a different set of ' +
      'environments.',
  })
  @UsePipes(createValidationPipe())
  async republishForm(
    @Param('publishId') publishId: string,
    @Body() republishBodyDto: RepublishBodyDto,
  ) {
    try {
      const republished = await this.publishService.republishForm(
        publishId,
        republishBodyDto,
      );
      return republished;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }

  @Get(':projectKey/:formId')
  @UsePipes(createValidationPipe())
  async getPublishedForm(
    @Param('projectKey') projectKey: string,
    @Param('formId') formId: string,
    @Headers('environment') environment: string,
  ) {
    try {
      const publishedForm = await this.publishService.getPublishedForms(
        projectKey,
        formId,
        environment,
      );
      return publishedForm;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }

  @Get(':publishId')
  @ApiOperation({ summary: 'Get a single publish record by its uid' })
  @UsePipes(createValidationPipe())
  async getPublishById(
    @Param('publishId') publishId: string,
    @Query() publishQueryDto: PublishQueryDto,
  ) {
    try {
      const publish = await this.publishService.getPublishById(
        publishId,
        publishQueryDto.formId,
      );
      return publish;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }

  @Put(':formId')
  @UsePipes(createValidationPipe())
  async publishForm(
    @Param('formId') formId: string,
    @RequestHeader(FormHeadersDto) headers: FormHeadersDto,
    @Body() body: PublishBodyDto,
  ) {
    try {
      await this.publishService.publishForm(formId, body, headers.user_id);
      return {
        success: true,
        message: 'Form published successfully',
      };
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }

  @Delete(':publishId')
  @ApiOperation({
    summary: 'Delete a publish record (unpublish)',
    description:
      'Deleting the last publish record of a form moves the form back to ' +
      'draft.',
  })
  @UsePipes(createValidationPipe())
  async deletePublish(
    @Param('publishId') publishId: string,
    @Query() publishQueryDto: PublishQueryDto,
  ) {
    try {
      const deleted = await this.publishService.deletePublish(
        publishId,
        publishQueryDto.formId,
      );
      return deleted;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }
}
