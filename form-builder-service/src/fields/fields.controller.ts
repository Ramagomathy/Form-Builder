import {
  Body,
  Controller,
  Delete,
  Get,
  InternalServerErrorException,
  Param,
  Put,
  Query,
  UsePipes,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FieldsService } from './fields.service';
import { CreateFieldDto } from './dto/create.fields.dto';
import { createValidationPipe } from '../utils/pipes/validation.pipe';
import { FormPageQueryDto } from 'src/forms/dto/query.dto';
import { v4 as uuidv4 } from 'uuid';
import { FormsService } from 'src/forms/forms.service';

@ApiTags('Fields')
@Controller('fields')
export class FieldController {
  constructor(
    private readonly fieldsService: FieldsService,
    private readonly formsService: FormsService,
  ) {}

  @Get(':formId/:pageId')
  @UsePipes(createValidationPipe())
  async getFormTemplate(
    @Param('formId') formId: string,
    @Param('pageId') pageId: string,
    @Query() pageQueryDto: FormPageQueryDto,
  ) {
    try {
      const uid = await this.formsService.getPageIDByIndex(formId, pageId);
      const formTemplate = await this.fieldsService.getFormTemplate(
        formId,
        uid,
      );
      return { data: formTemplate };
    } catch (err) {
      console.error(err);
      return new InternalServerErrorException(err.message);
    }
  }

  @Put(':formId')
  @UsePipes(createValidationPipe())
  async upsertFormPage(
    @Param('formId') formId: string,
    @Body() updateFormTemplateDto: Partial<CreateFieldDto>,
  ) {
    try {
      const uid = uuidv4();
      await this.formsService.pushOrder(formId, uid);
      const result = await this.fieldsService.upsertFormPage(
        formId,
        uid,
        updateFormTemplateDto,
      );
      return {
        data: result,
      };
    } catch (err) {
      console.error(err)
      return new InternalServerErrorException(err.message);
    }
  }

  @Delete(':formId/:pageId')
  async deleteFormPage(
    @Param('formId') formId: string,
    @Param('pageId') pageId: string,
  ) {
    try {
      const uid = await this.formsService.getPageIDByIndex(formId, pageId)   
      await this.formsService.pullOrder(formId, pageId);
      await this.fieldsService.deleteFormPage(formId, uid);
      return {
        message: 'Form page deleted successfully',
      };
    } catch (err) {
      console.error(err);
      return new InternalServerErrorException(err.message);
    }
  }
}

