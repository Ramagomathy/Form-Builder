/* Boots ONLY the controllers with stubbed services (no Mongo) to verify
   route registration + param precedence. */
const { NestFactory } = require('@nestjs/core');
const { Module, ValidationPipe } = require('@nestjs/common');
const { AdvancedAnalyticsController } = require('./dist/advanced-analytics/advanced-analytics.controller');
const { AdvancedAnalyticsService } = require('./dist/advanced-analytics/advanced-analytics.service');
const { AnalyticsController } = require('./dist/analytics/analytics.controller');
const { AnalyticsService } = require('./dist/analytics/analytics.service');
const { SubmissionsController } = require('./dist/submissions/submissions.controller');
const { SubmissionsService } = require('./dist/submissions/submissions.service');

const advStub  = { byForm: async (id) => ({ hit: 'byForm', formId: id }), summary: async (id) => ({ hit: 'summary', formId: id }) };
const anStub   = { track: async (b) => ({ hit: 'track', formId: b.formId }), submissionAnalytics: async (id) => ({ hit: 'submissionAnalytics', formId: id }) };
const subStub  = { create: async (b) => ({ hit: 'create', formId: b.formId }), findByForm: async (id) => ({ hit: 'findByForm', formId: id }), statsByForm: async (id) => ({ hit: 'statsByForm', formId: id }) };

class RouteTestModule {}
// Decorators are plain functions; apply it manually since this file is JS.
Module({
  controllers: [AdvancedAnalyticsController, AnalyticsController, SubmissionsController],
  providers: [
    { provide: AdvancedAnalyticsService, useValue: advStub },
    { provide: AnalyticsService, useValue: anStub },
    { provide: SubmissionsService, useValue: subStub },
  ],
})(RouteTestModule);

(async () => {
  const app = await NestFactory.create(RouteTestModule, { logger: false });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(4222);
  const B = 'http://localhost:4222/api';
  const get = p => fetch(B+p).then(async r => ({ s: r.status, b: await r.json() }));
  const post = (p,body) => fetch(B+p, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) }).then(async r => ({ s: r.status, b: await r.json() }));

  const fail = [];
  const check = (n, c, g) => { console.log(`${c?'PASS':'FAIL'}  ${n}`); if(!c){fail.push(n); console.log('        got:', JSON.stringify(g));} };

  let r;
  r = await get('/advancedAnalytics/F/summary');
  check('GET /advancedAnalytics/:formId/summary -> summary handler (NOT shadowed)', r.b.data.hit==='summary' && r.b.data.formId==='F', r.b);
  r = await get('/advancedAnalytics/F');
  check('GET /advancedAnalytics/:formId -> byForm handler', r.b.data.hit==='byForm', r.b);
  r = await get('/analytics/submissions/F');
  check('GET /analytics/submissions/:formId', r.b.data.hit==='submissionAnalytics' && r.b.data.formId==='F', r.b);
  r = await post('/analytics/track', { formId:'F', eventType:'focus' });
  check('POST /analytics/track -> 201 + envelope', r.s===201 && r.b.success===true && r.b.data.hit==='track', r.b);
  r = await post('/analytics/track', { eventType:'focus' });
  check('POST /analytics/track without formId -> 400 validation', r.s===400, r.b);
  r = await post('/submissions/submit', { formId:'F', submittedData:{a:1} });
  check('POST /submissions/submit -> 201 + envelope', r.s===201 && r.b.success===true, r.b);
  r = await post('/submissions/submit', { formId:'F' });
  check('POST /submissions/submit without submittedData -> 400', r.s===400, r.b);
  r = await get('/submissions/form/F/stats');
  check('GET /submissions/form/:formId/stats (NOT shadowed)', r.b.data.hit==='statsByForm', r.b);
  r = await get('/submissions/form/F');
  check('GET /submissions/form/:formId', r.b.data.hit==='findByForm', r.b);
  r = await get('/submissions/form/F/stats');
  check('  stats path still distinct from list path', r.b.data.hit!=='findByForm', r.b);

  await app.close();
  console.log(`\n${fail.length===0?'ALL ROUTE CHECKS PASSED':'FAILURES: '+fail.join(' | ')}`);
  process.exit(fail.length===0?0:1);
})().catch(e => { console.error('ERR', e); process.exit(1); });
