/* Exercises the aggregation services directly with stubbed Mongoose models,
   asserting the exact response shapes Analytics.tsx / Submissions.tsx consume. */
const { SubmissionsService } = require('./dist/submissions/submissions.service');
const { AnalyticsService } = require('./dist/analytics/analytics.service');
const { AdvancedAnalyticsService } = require('./dist/advanced-analytics/advanced-analytics.service');

const fail = [];
const check = (name, cond, got) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`);
  if (!cond) { fail.push(name); if (got !== undefined) console.log('        got:', JSON.stringify(got).slice(0, 400)); }
};

const SUBS = [
  { _id: 'a1', formId: 'F', userId: '1.1.1.1', submittedData: { name: 'Ada', email: 'ada@x.com', plan: 'pro' },
    metadata: { completionTime: 30 }, timestamp: new Date('2026-08-10T10:00:00Z') },
  { _id: 'a2', formId: 'F', userId: '2.2.2.2', submittedData: { name: 'Grace', email: '', plan: 'pro' },
    metadata: { completionTime: 50 }, timestamp: new Date('2026-08-11T10:00:00Z') },
];
const EVENTS = [
  { _id:'e1', formId:'F', userId:'1.1.1.1', eventType:'focus',  fieldId:'name',  fieldLabel:'Name',  value:null,  timestamp:new Date('2026-08-12T10:00:00Z') },
  { _id:'e2', formId:'F', userId:'1.1.1.1', eventType:'change', fieldId:'name',  fieldLabel:'Name',  value:'Ada', timestamp:new Date('2026-08-12T10:00:20Z') },
  { _id:'e3', formId:'F', userId:'9.9.9.9', eventType:'blur',   fieldId:'email', fieldLabel:'Email', value:null,  timestamp:new Date('2026-08-12T10:01:00Z') },
];

// --- stub model: supports find().sort().select().lean().exec() ---
const stubModel = (rows) => ({
  find: () => { const c = { sort: () => c, select: () => c, lean: () => c, exec: async () => rows }; return c; },
});

(async () => {
  // ---------- SubmissionsService ----------
  const subs = new SubmissionsService(stubModel(SUBS));
  const list = await subs.findByForm('F');
  check('findByForm returns 2 rows', list.length === 2);
  check('  row keys match APISubmission', ['_id','formId','userId','submittedData','metadata','timestamp'].every(k => k in list[0]), list[0]);
  check('  timestamp serialised to ISO string', typeof list[0].timestamp === 'string' && list[0].timestamp.endsWith('Z'), list[0].timestamp);

  const stats = await subs.statsByForm('F');
  check('statsByForm shape {totalSubmissions,averageCompletionTime}', Object.keys(stats).sort().join()==='averageCompletionTime,totalSubmissions', stats);
  check('  totals correct (2, avg 40)', stats.totalSubmissions === 2 && stats.averageCompletionTime === 40, stats);
  const emptyStats = await new SubmissionsService(stubModel([])).statsByForm('F');
  check('  empty form -> zeros not NaN', emptyStats.totalSubmissions === 0 && emptyStats.averageCompletionTime === 0, emptyStats);

  // ---------- AnalyticsService ----------
  const analytics = new AnalyticsService(stubModel(EVENTS), { rawByForm: async () => SUBS });
  const d = await analytics.submissionAnalytics('F');
  check('submissionAnalytics top-level keys', ['formId','overview','completionTime','submissionsByDate','fieldAnalytics','recentSubmissions'].every(k => k in d), Object.keys(d));
  check('  overview correct', d.overview.totalSubmissions===2 && d.overview.uniqueUsers===2 && d.overview.firstSubmission.startsWith('2026-08-10') && d.overview.lastSubmission.startsWith('2026-08-11'), d.overview);
  check('  completionTime avg40/min30/max50/seconds', d.completionTime.average===40 && d.completionTime.minimum===30 && d.completionTime.maximum===50 && d.completionTime.unit==='seconds', d.completionTime);
  check('  submissionsByDate 2 day buckets', JSON.stringify(d.submissionsByDate)==='{"2026-08-10":1,"2026-08-11":1}', d.submissionsByDate);
  check('  fieldAnalytics 3 fields', Object.keys(d.fieldAnalytics).length===3, Object.keys(d.fieldAnalytics));
  check('  blank email -> completionRate 50, empty 1', d.fieldAnalytics.email.completionRate===50 && d.fieldAnalytics.email.emptyResponses===1 && d.fieldAnalytics.email.totalResponses===1, d.fieldAnalytics.email);
  check('  plan topValues[0] = pro/2/100%', d.fieldAnalytics.plan.topValues[0].value==='pro' && d.fieldAnalytics.plan.topValues[0].count===2 && d.fieldAnalytics.plan.topValues[0].percentage===100, d.fieldAnalytics.plan);
  check('  fieldAnalytics entry keys', ['totalResponses','emptyResponses','completionRate','uniqueValues','topValues'].every(k => k in d.fieldAnalytics.plan), d.fieldAnalytics.plan);
  check('  recentSubmissions newest-first + keys', d.recentSubmissions[0].userId==='2.2.2.2' && ['id','userId','timestamp','completionTime'].every(k=>k in d.recentSubmissions[0]), d.recentSubmissions[0]);

  const emptyD = await new AnalyticsService(stubModel([]), { rawByForm: async () => [] }).submissionAnalytics('none');
  check('  empty form returns zeroed structure (no crash)', emptyD.overview.totalSubmissions===0 && emptyD.completionTime.unit==='seconds' && Object.keys(emptyD.fieldAnalytics).length===0, emptyD.overview);

  // ---------- AdvancedAnalyticsService ----------
  const adv = new AdvancedAnalyticsService({ eventsByForm: async () => EVENTS });
  const ad = await adv.byForm('F');
  check('advanced byForm keys', ['formId','totalUsers','totalEvents','lastUpdated','users'].every(k => k in ad), Object.keys(ad));
  check('  totalEvents 3, grouped into 2 users', ad.totalEvents===3 && ad.totalUsers===2, { e: ad.totalEvents, u: ad.totalUsers });
  const u1 = ad.users.find(u => u.userId === '1.1.1.1');
  check('  user keys match UserAnalytics', ['userId','totalEvents','firstEvent','lastEvent','sessionDuration','eventsByType','fieldInteractions','events'].every(k => k in u1), Object.keys(u1));
  check('  sessionDuration 20s (10:00:00 -> 10:00:20)', u1.sessionDuration === 20, u1.sessionDuration);
  check('  eventsByType {focus:1,change:1}', u1.eventsByType.focus===1 && u1.eventsByType.change===1, u1.eventsByType);
  check('  fieldInteractions.name {fieldLabel,count:2}', u1.fieldInteractions.name.count===2 && u1.fieldInteractions.name.fieldLabel==='Name', u1.fieldInteractions);
  check('  event keys match UserEvent', ['eventType','fieldId','fieldLabel','value','timestamp'].every(k => k in u1.events[0]), u1.events[0]);
  check('  single-event user sessionDuration 0', ad.users.find(u=>u.userId==='9.9.9.9').sessionDuration === 0);

  const sd = await adv.summary('F');
  check('summary keys', ['formId','summary','eventTypeDistribution','topUsers'].every(k => k in sd), Object.keys(sd));
  check('  summary inner keys', ['totalUsers','activeUsers','totalEvents','averageEventsPerUser','averageSessionDuration','lastUpdated'].every(k => k in sd.summary), sd.summary);
  check('  averageEventsPerUser 1.5', sd.summary.averageEventsPerUser === 1.5, sd.summary);
  check('  eventTypeDistribution summed across users', sd.eventTypeDistribution.focus===1 && sd.eventTypeDistribution.change===1 && sd.eventTypeDistribution.blur===1, sd.eventTypeDistribution);
  check('  topUsers sorted desc + keys', sd.topUsers[0].userId==='1.1.1.1' && ['userId','totalEvents','lastActive'].every(k=>k in sd.topUsers[0]), sd.topUsers);
  const emptyAd = await new AdvancedAnalyticsService({ eventsByForm: async () => [] }).summary('none');
  check('  empty form summary -> zeros not NaN', emptyAd.summary.averageEventsPerUser===0 && emptyAd.summary.averageSessionDuration===0, emptyAd.summary);

  console.log(`\n${fail.length===0 ? 'ALL '+ 'CHECKS PASSED' : 'FAILURES ('+fail.length+'): '+fail.join(' | ')}`);
  process.exit(fail.length===0?0:1);
})().catch(e => { console.error('ERROR', e); process.exit(1); });
