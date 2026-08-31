import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: '*',
    methods: '*',
    allowedHeaders: '*',
    credentials: true,
  });

  // The DTOs across this service are already annotated with @ApiProperty, so
  // expose the generated spec rather than leaving those annotations unused.
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Form Builder Service')
    .setDescription(
      'Forms, fields and publish records for the form builder. ' +
        'Routes are served at the root, without an /api prefix.',
    )
    .setVersion('0.0.1')
    .addGlobalParameters(
      {
        name: 'organization_uid',
        in: 'header',
        required: true,
        schema: { type: 'string' },
        description: 'Organization the request belongs to.',
      },
      {
        name: 'user_id',
        in: 'header',
        required: true,
        schema: { type: 'string' },
        description: 'Acting user. Trusted as-is; there is no auth layer yet.',
      },
    )
    .build();
  SwaggerModule.setup(
    'docs',
    app,
    SwaggerModule.createDocument(app, swaggerConfig),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`API docs available at:     http://localhost:${port}/docs`);
}
bootstrap().catch((err) => {
  console.error('Error starting the application:', err);
  process.exit(1);
});
