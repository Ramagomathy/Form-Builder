import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Put,
  UsePipes,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FormsService } from './forms.service';
import { CreateFormDto } from './dto/create.forms.dto';
import { FormHeadersDto } from './dto/header.dto';
import { UpdateFormDto } from './dto/update.forms.dto';
import { SaveFormDto } from './dto/save.forms.dto';
import {
  UpdateFormAdvanceAnalyticsDto,
  UpdateFormAnalyticsDto,
} from './dto/analytics.forms.dto';
import {
  createValidationPipe,
  RequestHeader,
} from '../utils/pipes/validation.pipe';
import { FormPageQueryDto, FormQueryDto } from './dto/query.dto';
import { FormModel } from './model';

@ApiTags('Forms')
@Controller('forms')
export class FormController {
  constructor(private readonly formsService: FormsService) {}

  @Post()
  @UsePipes(createValidationPipe())
  async createForm(
    @Body() createFormDto: Partial<FormModel>,
    @RequestHeader(FormHeadersDto) headers: FormHeadersDto,
  ) {
    try {
      const formData = await this.formsService.createForm(createFormDto, {
        userId: headers.user_id,
        organizationUid: headers.organization_uid,
      });
      return formData;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }

  @Get()
  @UsePipes(createValidationPipe())
  async getForms(
    @Query() formQueryDto: FormQueryDto,
    @RequestHeader(FormHeadersDto) headers: FormHeadersDto,
  ) {
    try {
      const formData = await this.formsService.getForms(
        formQueryDto,
        headers.organization_uid,
      );
      return formData;
    } catch (err) {
      console.log(err);
      throw new BadRequestException(err.message);
    }
  }

  @Get(':formId')
  @UsePipes(createValidationPipe())
  async getForm(
    @Param('formId') formId: string,
    @Query() pageQueryDto: FormPageQueryDto,
    @RequestHeader(FormHeadersDto) headers: FormHeadersDto,
  ) {
    try {
      const form = await this.formsService.getForm(
        formId,
        headers.organization_uid,
      );
      return form;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message);
    }
  }

  @Delete(':formId')
  @UsePipes(createValidationPipe())
  async deleteForm(
    @Param('formId') formId: string,
    @RequestHeader(FormHeadersDto) headers: FormHeadersDto,
  ) {
    try {
      const formData = await this.formsService.deleteForm(formId, {
        userId: headers.user_id,
        organizationUid: headers.organization_uid,
      });
      return formData;
    } catch (err) {
      throw new BadRequestException(err.message);
    }
  }

  @Put(':formId/save')
  @UsePipes(createValidationPipe())
  async saveForm(
    @Param('formId') formId: string,
    @Body() saveFormDto: SaveFormDto,
    @RequestHeader(FormHeadersDto) headers: FormHeadersDto,
  ) {
    try {
      const formData = await this.formsService.saveForm(formId, saveFormDto, {
        userId: headers.user_id,
        organizationUid: headers.organization_uid,
      });
      return formData;
    } catch (err) {
      throw new BadRequestException(err.message);
    }
  }

  @Put(':formId')
  @UsePipes(createValidationPipe())
  async updateForm(
    @Param('formId') formId: string,
    @Body() updateFormDto: Partial<FormModel>,
    @RequestHeader(FormHeadersDto) headers: FormHeadersDto,
  ) {
    try {
      const formData = await this.formsService.updateForm(
        formId,
        updateFormDto,
        { userId: headers.user_id, organizationUid: headers.organization_uid },
      );
      return formData;
    } catch (err) {
      throw new BadRequestException(err.message);
    }
  }

  @Post(':formId/analytics')
  @ApiOperation({
    summary: 'Enable or disable analytics for a form',
    description:
      'Disabling analytics also disables advanced analytics, because ' +
      'advanced analytics depends on it.',
  })
  @UsePipes(createValidationPipe())
  async updateFormAnalytics(
    @Param('formId') formId: string,
    @Body() analyticsDto: UpdateFormAnalyticsDto,
    @RequestHeader(FormHeadersDto) headers: FormHeadersDto,
  ) {
    try {
      const formData = await this.formsService.updateFormAnalytics(
        formId,
        analyticsDto.analytics,
        { userId: headers.user_id, organizationUid: headers.organization_uid },
      );
      return formData;
    } catch (err) {
      throw new BadRequestException(err.message);
    }
  }

  @Post(':formId/advanceAnalytics')
  @ApiOperation({
    summary: 'Enable or disable advanced analytics for a form',
    description:
      'Enabling advanced analytics also enables analytics, because advanced ' +
      'analytics is a superset of it.',
  })
  @UsePipes(createValidationPipe())
  async updateFormAdvanceAnalytics(
    @Param('formId') formId: string,
    @Body() advanceAnalyticsDto: UpdateFormAdvanceAnalyticsDto,
    @RequestHeader(FormHeadersDto) headers: FormHeadersDto,
  ) {
    try {
      const formData = await this.formsService.updateFormAdvancedAnalytics(
        formId,
        advanceAnalyticsDto.advanceAnalytics,
        { userId: headers.user_id, organizationUid: headers.organization_uid },
      );
      return formData;
    } catch (err) {
      throw new BadRequestException(err.message);
    }
  }
}
