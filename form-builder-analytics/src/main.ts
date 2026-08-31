import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Every route lives under /api — the SDK and frontend both build URLs that
  // way (e.g. `${VITE_ANALYTICS_URL}/api/analytics/track`).
  app.setGlobalPrefix('api');

  app.enableCors({
    origin: '*',
    methods: '*',
    allowedHeaders: '*',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      // Tracking beacons are fire-and-forget from a browser; rejecting a
      // payload for an unexpected extra key would silently lose real events.
      forbidNonWhitelisted: false,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Form Builder Analytics')
    .setDescription('Submissions and interaction analytics for the form builder.')
    .setVersion('0.0.1')
    .build();
  SwaggerModule.setup(
    'api/docs',
    app,
    SwaggerModule.createDocument(app, swaggerConfig),
  );

  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  console.log(`Analytics service is running on: http://localhost:${port}/api`);
  console.log(`API docs available at:            http://localhost:${port}/api/docs`);
}
bootstrap().catch((err) => {
  console.error('Error starting the analytics service:', err);
  process.exit(1);
});
