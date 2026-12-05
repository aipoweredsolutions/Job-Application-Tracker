// Optional sample data. Every record is flagged `demo: true` so it can be removed in one click.
import * as db from './db.js';
import { state, loadAll, saveSettings, emit } from './store.js';
import { uid, addDays, today } from './util.js';

const DAY = 86400000;

// title, company, location, workplace, type, status, source, priority, industry, appliedOffset, deadlineOffset, min, max, cur, expected, offer
const APPS = [
  ['Frontend Developer', 'Northwind Labs', 'Austin, TX', 'Hybrid', 'Full-time', 'interview', 'LinkedIn', 'High', 'Software', -21, null, 95000, 120000, 'USD', 115000, null],
  ['Product Designer', 'Brightpath Health', 'Remote', 'Remote', 'Full-time', 'review', 'Company Website', 'Medium', 'Healthcare', -12, null, 85000, 105000, 'USD', 100000, null],
  ['Data Analyst', 'Lumen Finance', 'London, UK', 'On-site', 'Full-time', 'applied', 'Indeed', 'Medium', 'Finance', -9, null, 55000, 68000, 'GBP', 62000, null],
  ['Project Manager', 'Atlas Robotics', 'Boston, MA', 'Hybrid', 'Full-time', 'offer', 'Referral', 'High', 'Manufacturing', -40, null, 100000, 125000, 'USD', 120000, 118000],
  ['UX Researcher', 'Verde Energy', 'Berlin, Germany', 'Remote', 'Contract', 'rejected', 'LinkedIn', 'Low', 'Energy', -35, null, 60000, 75000, 'EUR', 70000, null],
  ['Backend Engineer', 'Pixel & Pine', 'Toronto, Canada', 'Remote', 'Full-time', 'assessment', 'Referral', 'High', 'Software', -6, null, 110000, 140000, 'CAD', 130000, null],
  ['Marketing Manager', 'Harbor Logistics', 'Chicago, IL', 'On-site', 'Full-time', 'rejected', 'Indeed', 'Low', 'Logistics', -50, null, 80000, 95000, 'USD', 90000, null],
  ['QA Engineer', 'Orbit Cloud', 'Remote', 'Remote', 'Full-time', 'interested', 'LinkedIn', 'High', 'Software', null, 5, 80000, 100000, 'USD', 95000, null],
  ['Customer Success Manager', 'Meridian Bank', 'New York, NY', 'Hybrid', 'Full-time', 'preparing', 'Company Website', 'Medium', 'Finance', null, 2, 70000, 85000, 'USD', 80000, null],
  ['DevOps Engineer', 'Kite Education', 'Remote', 'Remote', 'Contract', 'applied', 'Glassdoor', 'Medium', 'Education', -4, null, 90000, 115000, 'USD', 105000, null],
  ['Business Analyst', 'Summit Retail', 'Denver, CO', 'On-site', 'Full-time', 'interview', 'Recruiter', 'Medium', 'Retail', -28, null, 75000, 90000, 'USD', 85000, null],
  ['Content Strategist', 'Nova Games', 'Los Angeles, CA', 'Remote', 'Part-time', 'withdrawn', 'Job Board', 'Low', 'Entertainment', -30, null, 45000, 60000, 'USD', 55000, null],
  ['Operations Analyst', 'Helio Solar', 'Phoenix, AZ', 'Hybrid', 'Full-time', 'applied', 'Networking', 'Medium', 'Energy', -2, null, 68000, 82000, 'USD', 78000, null],
  ['Full-stack Developer', 'Quanta Systems', 'Remote', 'Remote', 'Full-time', 'review', 'LinkedIn', 'High', 'Software', -16, null, 100000, 130000, 'USD', 120000, null],
];

export async function loadDemo() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const t = today();
  const rec = (o) => ({ id: uid(), demo: true, createdAt: Date.now(), updatedAt: Date.now(), ...o });
  const out = { applications: [], interviews: [], followups: [], documents: [], notes: [], companies: [], events: [], activity: [] };
  const byCompany = {};
  const statusName = (id) => state.settings.statuses.find((s) => s.id === id)?.name || id;
  const kindOf = (id) => state.settings.statuses.find((s) => s.id === id)?.kind;

  for (const a of APPS) {
    const [title, company, location, workplace, empType, status, source, priority, industry, applied, deadline, min, max, currency, expected, offer] = a;
    const created = Date.now() + (applied != null ? applied - 1 : -(deadline || 3)) * DAY;
    const app = rec({
      title, company, location, workplace, empType, status, source, priority, industry, currency,
      salaryMin: min, salaryMax: max, expectedSalary: expected, offerSalary: offer ?? '',
      appliedDate: applied != null ? addDays(t, applied) : '',
      deadline: deadline != null ? addDays(t, deadline) : '',
      assessmentDate: status === 'assessment' ? addDays(t, 3) : '',
      website: `https://www.${company.toLowerCase().replace(/[^a-z]/g, '')}.example`,
      url: '', refNo: '', description: `Sample listing for the ${title} role at ${company}. Replace or delete this sample data any time.`,
      contactName: ['Jordan Lee', 'Sam Rivera', 'Priya Nair', 'Alex Chen'][out.applications.length % 4],
      contactEmail: `recruiting@${company.toLowerCase().replace(/[^a-z]/g, '')}.example`, contactPhone: '', recruiter: '',
      notes: 'Sample note: researched the team and prepared tailored talking points.', archived: false, createdAt: created, updatedAt: created,
    });
    out.applications.push(app);
    byCompany[company] = app;
    const act = (offsetDays, type, text, extra = {}) =>
      out.activity.push(rec({ appId: app.id, type, text, ts: Date.now() + offsetDays * DAY, ...extra }));
    act(applied != null ? applied - 1 : -(deadline || 3), 'created', 'Application added');
    if (kindOf(status) !== 'wishlist') {
      act(applied, 'status', 'Status changed from Interested to Applied', { from: 'interested', to: 'applied' });
      if (status !== 'applied') {
        act(Math.min(0, applied + 6), 'status', `Status changed from Applied to ${statusName(status)}`, { from: 'applied', to: status });
      }
    }
  }
  const app = (c) => byCompany[c];
  const iv = (c, stage, off, time, format, outcome, extra = {}) => {
    const a = app(c);
    out.interviews.push(rec({
      appId: a.id, company: a.company, title: a.title, date: addDays(t, off), time, timezone: tz, format, stage, outcome,
      location: format === 'Video call' ? 'https://meet.example/sample' : format === 'On-site' ? a.location : '',
      interviewerName: 'Jordan Lee', interviewerContact: '', prepNotes: 'Review the job description and prepare two STAR stories.',
      questionsToAsk: 'What does success look like in the first 90 days?\nHow is the team structured?', questionsAsked: '', feedback: '', ...extra,
    }));
  };
  iv('Northwind Labs', 'Phone Interview', -14, '10:00', 'Phone call', 'Passed / advanced', { feedback: 'Went well. They liked my component-library experience.' });
  iv('Northwind Labs', 'Technical Interview', 2, '14:00', 'Video call', 'Scheduled');
  iv('Atlas Robotics', 'Hiring Manager Interview', -25, '11:00', 'Video call', 'Passed / advanced');
  iv('Atlas Robotics', 'Final Interview', -12, '09:30', 'On-site', 'Passed / advanced', { feedback: 'Strong rapport with the panel. Offer followed within a week.' });
  iv('Summit Retail', 'Initial Screening', -20, '13:00', 'Phone call', 'Passed / advanced');
  iv('Summit Retail', 'Hiring Manager Interview', 5, '10:30', 'Video call', 'Scheduled');
  iv('Verde Energy', 'Phone Interview', -28, '15:00', 'Phone call', 'Not selected', { feedback: 'They wanted more quantitative research experience.' });
  iv('Harbor Logistics', 'Initial Screening', -42, '16:00', 'Phone call', 'Not selected');

  const fu = (c, off, msg, done = false) => {
    const a = app(c);
    out.followups.push(rec({
      appId: a.id, date: addDays(t, off), subject: `Following up on my ${a.title} application`, message: msg,
      status: done ? 'done' : 'pending', completedAt: done ? Date.now() + off * DAY : null,
    }));
  };
  fu('Lumen Finance', -2, 'Check in with the recruiter about the status of my application.');
  fu('Brightpath Health', 0, 'Send a short follow-up and attach my updated portfolio.');
  fu('Kite Education', 3, 'Follow up if there is no response after one week.');
  fu('Quanta Systems', 6, 'Ask about the expected timeline for next steps.');
  fu('Northwind Labs', -5, 'Thank-you note after the phone interview.', true);
  fu('Verde Energy', -26, 'Thank-you note after the phone interview.', true);

  out.documents.push(
    rec({ name: 'Resume – 2026 master', type: 'Resume', fileRef: 'Documents/Resume_2026.pdf', appIds: [app('Northwind Labs').id, app('Brightpath Health').id], notes: 'Reference only (sample).', addedAt: Date.now() - 20 * DAY }),
    rec({ name: 'Cover letter – generic', type: 'Cover Letter', fileRef: 'Documents/CoverLetter.docx', appIds: [app('Lumen Finance').id], notes: '', addedAt: Date.now() - 10 * DAY }),
    rec({ name: 'Portfolio website', type: 'Portfolio', fileRef: 'https://portfolio.example', appIds: [app('Brightpath Health').id], notes: '', addedAt: Date.now() - 30 * DAY }),
  );
  out.companies.push(
    rec({ name: 'Northwind Labs', website: 'https://www.northwindlabs.example', industry: 'Software', size: '200–500', location: 'Austin, TX', research: 'Product-led company building developer tools. Recently raised a Series B. Engineering blog is active.', recruiterName: 'Jordan Lee', recruiterEmail: 'jordan@northwindlabs.example', recruiterPhone: '', notes: '' }),
    rec({ name: 'Atlas Robotics', website: 'https://www.atlasrobotics.example', industry: 'Manufacturing', size: '1,000+', location: 'Boston, MA', research: 'Warehouse automation. Strong growth, hybrid policy of 3 days on site.', recruiterName: 'Priya Nair', recruiterEmail: '', recruiterPhone: '', notes: '' }),
  );
  out.notes.push(
    rec({ title: 'STAR example: led a migration', category: 'STAR Examples', pinned: true, tags: 'leadership, projects', body: 'SITUATION\nOur legacy reporting tool was slow and blocking the sales team.\n\nTASK\nI was asked to lead the migration to a new platform within a quarter.\n\nACTION\nI broke the work into milestones, ran weekly demos and trained the team.\n\nRESULT\nReports ran 5x faster and we shipped two weeks early.' }),
    rec({ title: 'Common interview questions', category: 'Common Questions', pinned: false, tags: '', body: '1. Tell me about yourself.\n2. Why do you want to work here?\n3. Describe a challenge you overcame.\n4. Where do you see yourself in five years?\n5. What is your biggest strength and weakness?' }),
    rec({ title: 'My job search strategy', category: 'Job Search Strategy', pinned: false, tags: 'weekly plan', body: 'Apply to 5 roles every week.\nSpend Fridays on networking and follow-ups.\nTailor the resume for every application.' }),
    rec({ title: 'Skills to improve', category: 'Skills to Improve', pinned: false, tags: '', body: '- System design practice\n- Public speaking\n- Advanced SQL' }),
  );
  out.events.push(
    rec({ title: 'Virtual career fair', date: addDays(t, 9), notes: 'Sample event. Register in advance.' }),
    rec({ title: 'Resume review workshop', date: addDays(t, 14), notes: '' }),
  );

  for (const [store, list] of Object.entries(out)) await db.putMany(store, list);
  await loadAll();
  await saveSettings({ demoLoaded: true, weeklyGoal: state.settings.weeklyGoal || 5 });
  emit();
  return out.applications.length;
}

export function demoCounts() {
  const c = {};
  for (const s of ['applications', 'interviews', 'followups', 'documents', 'notes', 'companies', 'events', 'activity']) {
    c[s] = state[s].filter((r) => r.demo).length;
  }
  return c;
}

export async function removeDemo() {
  const ops = [];
  for (const s of ['applications', 'interviews', 'followups', 'documents', 'notes', 'companies', 'events', 'activity']) {
    state[s].filter((r) => r.demo).forEach((r) => ops.push({ store: s, op: 'delete', key: r.id }));
  }
  await db.atomicWrite(ops);
  await loadAll();
  await saveSettings({ demoLoaded: false });
  emit();
  return ops.length;
}
