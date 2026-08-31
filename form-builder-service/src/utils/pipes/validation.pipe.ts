import {
  ValidationPipe,
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
  ValidationError,
} from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { appMessages } from '../../utils/app.messages';

function getAllConstraints(
  errors: ValidationError[],
  errorLog: Record<string, any>,
): Record<string, any> {
  if (errors.length > 0) {
    const error = errors[0];
    errorLog[error?.property] = {};
    if (error.constraints) {
      const constraintValues = Object.values(error.constraints);
      errorLog[error?.property] = constraintValues[0];
    }

    if (error.children && error.children.length > 0) {
      getAllConstraints(error.children, errorLog[error?.property]);
    }
  }
  return errorLog;
}

export const createValidationPipe = () =>
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    stopAtFirstError: true,
    disableErrorMessages: true,
    validateCustomDecorators: true,
    exceptionFactory: (errors) => {
      const errorMessages = getAllConstraints(errors, {});
      return new BadRequestException({
        message: appMessages.generic.errors.bodyValidationFailed,
        errors: errorMessages,
      });
    },
  });

export const RequestHeader = createParamDecorator(
  async (value: any, ctx: ExecutionContext) => {
    const headers = ctx.switchToHttp().getRequest().headers as Record<
      string,
      any
    >;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const dto = plainToClass(value, headers, {
      excludeExtraneousValues: true,
    });

    // Validate
    const errors: ValidationError[] = await validate(dto as object);

    if (errors.length > 0) {
      //Get the errors and push to custom array
      const errorMessages = {
        [errors[0].property]: Object.values(errors[0].constraints || {})[0],
      };
      throw new BadRequestException({
        message: appMessages.generic.errors.headerValidationFailed,
        errors: errorMessages,
      });
    }

    // return header dto object
    return dto;
  },
);
