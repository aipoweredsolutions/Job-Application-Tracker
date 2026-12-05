import { state, save, remove } from '../store.js';
import { esc, $, $$, fmtDate, toISO, safeUrl, download } from '../util.js';
import { icon } from '../icons.js';
import { field, opts, formModal, openModal, closeModal, confirmBox, toast, pageHeader, emptyState } from '../ui.js';
import { actions, rerender, go } from '../core.js';

const TEMPLATES = [
  { value: 'modern', label: 'Modern (accent heading)' },
  { value: 'classic', label: 'Classic (traditional serif)' },
  { value: 'compact', label: 'Compact (single page)' },
];
const ACCENTS = ['#2a3170', '#7c6cf0', '#14a37a', '#0ea5e9', '#d97706', '#c2416d', '#111827'];
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const getResume = (id) => state.resumes.find((r) => r.id === id);
const dateOf = (r) => toISO(new Date(r.updatedAt || r.createdAt || Date.now()));
const templateName = (id) => TEMPLATES.find((t) => t.value === id)?.label || 'Modern';

const arr = (v) => (Array.isArray(v) ? v : []);
const textList = (v) => (Array.isArray(v) ? v : String(v || '').split(/\n|,/).map((s) => s.trim()).filter(Boolean));
const lineList = (v) => (Array.isArray(v) ? v : String(v || '').split('\n').map((s) => s.trim()).filter(Boolean));

function emptyResume() {
  return {
    id: '', name: '', fullName: '', role: '', email: '', phone: '', location: '', website: '', linkedin: '', summary: '',
    experience: [], education: [], skills: '', certifications: '', languages: '', appIds: [], template: 'modern', accent: '#2a3170',
  };
}

function expRow(x = {}) {
  return `<div class="rep-row" data-rep="experience" data-id="${esc(x.id || newId())}">
    <div class="rep-head"><b>Experience</b><button type="button" class="icon-btn danger" data-remove-rep aria-label="Remove experience entry">${icon('trash', 16)}</button></div>
    <div class="form-grid">
      <label>Job title<input data-f="title" value="${esc(x.title || '')}" placeholder="e.g. Mathematics Teacher"></label>
      <label>School / employer<input data-f="company" value="${esc(x.company || '')}" placeholder="e.g. Willow Creek Academy"></label>
      <label>Location<input data-f="location" value="${esc(x.location || '')}"></label>
      <label>Start date<input data-f="start" value="${esc(x.start || '')}" placeholder="Sep 2022"></label>
      <label>End date<input data-f="end" value="${esc(x.end || '')}" placeholder="Present"></label>
      <label class="check rep-current"><input type="checkbox" data-f="current" ${x.current ? 'checked' : ''}> Current role</label>
      <label class="span2">Responsibilities and achievements<textarea data-f="details" rows="4" placeholder="• Created differentiated lessons for 120 students\n• Improved reading outcomes by 18% in one year">${esc(x.details || '')}</textarea></label>
    </div></div>`;
}
function eduRow(x = {}) {
  return `<div class="rep-row" data-rep="education" data-id="${esc(x.id || newId())}">
    <div class="rep-head"><b>Education</b><button type="button" class="icon-btn danger" data-remove-rep aria-label="Remove education entry">${icon('trash', 16)}</button></div>
    <div class="form-grid">
      <label>Qualification<input data-f="qualification" value="${esc(x.qualification || '')}" placeholder="e.g. BA (Hons) Education"></label>
      <label>School / university<input data-f="school" value="${esc(x.school || '')}"></label>
      <label>Location<input data-f="location" value="${esc(x.location || '')}"></label>
      <label>Start year<input data-f="start" value="${esc(x.start || '')}" placeholder="2019"></label>
      <label>End year<input data-f="end" value="${esc(x.end || '')}" placeholder="2023"></label>
      <label class="span2">Details (optional)<textarea data-f="details" rows="2" placeholder="Dissertation, honours, relevant modules">${esc(x.details || '')}</textarea></label>
    </div></div>`;
}
function collectRows(root, kind) {
  return $$(`[data-rep="${kind}"]`, root).map((row) => {
    const out = { id: row.dataset.id };
    $$('[data-f]', row).forEach((el) => { out[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
    return out;
  }).filter((r) => Object.entries(r).some(([k, v]) => k !== 'id' && k !== 'current' && v));
}

function contactBits(r) {
  const bits = [];
  if (r.location) bits.push(esc(r.location));
  if (r.phone) bits.push(esc(r.phone));
  if (r.email) bits.push(esc(r.email));
  const website = safeUrl(r.website);
  const linkedin = safeUrl(r.linkedin);
  if (website) bits.push(`<a href="${esc(website)}">${esc(r.website.replace(/^https?:\/\//, ''))}</a>`);
  if (linkedin) bits.push(`<a href="${esc(linkedin)}">${esc(r.linkedin.replace(/^https?:\/\//, ''))}</a>`);
  return bits.join('<span class="rs-dot">•</span>');
}
function dateRange(r) {
  const end = r.current ? 'Present' : r.end;
  return [r.start, end].filter(Boolean).join(' – ');
}
function section(title, body) {
  return body ? `<section class="rs-section"><h3>${title}</h3>${body}</section>` : '';
}
export function resumeMarkup(r) {
  const accent = /^#[0-9a-f]{6}$/i.test(r.accent || '') ? r.accent : '#2a3170';
  const exp = arr(r.experience).map((x) => `<div class="rs-entry"><div class="rs-entry-head"><div><h4>${esc(x.title)}</h4>${x.company ? `<span>${esc(x.company)}</span>` : ''}</div><div class="rs-meta">${esc([x.location, dateRange(x)].filter(Boolean).join(' · '))}</div></div>${x.details ? `<div class="rs-details">${esc(x.details)}</div>` : ''}</div>`).join('');
  const edu = arr(r.education).map((x) => `<div class="rs-entry"><div class="rs-entry-head"><div><h4>${esc(x.qualification)}</h4>${x.school ? `<span>${esc(x.school)}</span>` : ''}</div><div class="rs-meta">${esc([x.location, dateRange(x)].filter(Boolean).join(' · '))}</div></div>${x.details ? `<div class="rs-details">${esc(x.details)}</div>` : ''}</div>`).join('');
  const skills = textList(r.skills);
  const certs = lineList(r.certifications);
  const langs = textList(r.languages);
  return `<article class="resume-sheet tpl-${esc(r.template || 'modern')}" style="--ra:${esc(accent)}">
    <header class="rs-head"><div><h1>${esc(r.fullName || 'Your name')}</h1>${r.role ? `<p class="rs-role">${esc(r.role)}</p>` : ''}</div>${contactBits(r) ? `<p class="rs-contact">${contactBits(r)}</p>` : ''}</header>
    ${r.summary ? section('Profile', `<p class="rs-summary">${esc(r.summary)}</p>`) : ''}
    ${exp ? section('Experience', exp) : ''}
    ${edu ? section('Education', edu) : ''}
    ${skills.length ? section('Skills', `<ul class="rs-skills">${skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`) : ''}
    ${certs.length ? section('Certifications', `<ul class="rs-list">${certs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`) : ''}
    ${langs.length ? section('Languages', `<p>${langs.map(esc).join(' · ')}</p>`) : ''}
  </article>`;
}

function printSheet(r) {
  const host = document.getElementById('resumePrint');
  if (!host) return;
  host.innerHTML = resumeMarkup(r);
  document.body.classList.add('printing-resume');
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove('printing-resume');
    host.innerHTML = '';
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  setTimeout(() => {
    try { window.print(); } catch { cleanup(); toast('Could not open the print dialog.', 'error'); }
  }, 50);
  setTimeout(cleanup, 120000);
}

function downloadSheet(r) {
  const accent = /^#[0-9a-f]{6}$/i.test(r.accent || '') ? r.accent : '#2a3170';
  const css = `body{font-family:Arial,sans-serif;color:#1f2430;max-width:820px;margin:30px auto;padding:0 20px;line-height:1.5}.rs-head{border-bottom:3px solid ${accent};padding-bottom:12px}.rs-head h1{margin:0;font-size:32px}.rs-role{margin:4px 0;color:#4b5563}.rs-contact{font-size:13px}.rs-section{margin-top:20px}.rs-section h3{text-transform:uppercase;font-size:14px;letter-spacing:.06em;border-bottom:1px solid #ddd;padding-bottom:4px}.rs-entry{margin:12px 0;break-inside:avoid}.rs-entry-head{display:flex;justify-content:space-between;gap:20px}.rs-entry h4{display:inline;margin:0;font-size:15px}.rs-meta{color:#666;font-size:13px;white-space:nowrap}.rs-details{white-space:pre-wrap;margin-top:4px}.rs-skills{display:flex;flex-wrap:wrap;gap:6px 14px;padding:0}.rs-skills li{list-style:none}.rs-list{margin:6px 0;padding-left:20px}.rs-summary{white-space:pre-wrap}`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.fullName || r.name)}</title><style>${css}</style></head><body>${resumeMarkup(r)}</body></html>`;
  download(`${(r.name || r.fullName || 'resume').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.html`, html, 'text/html');
}

function card(r) {
  const apps = (r.appIds || []).map((id) => state.applications.find((a) => a.id === id)).filter(Boolean);
  return `<article class="card resume-card"><div class="resume-card-top"><span class="doc-ic">${icon('file', 22)}</span><div class="grow"><h3><button class="link-btn" data-action="editResume" data-id="${r.id}">${esc(r.name)}</button></h3><div class="muted small">${esc(r.fullName || 'No name yet')} · ${esc(templateName(r.template))}</div></div></div>
    <p class="small muted">${esc(r.role || 'Target role not set')}</p>
    <div class="badges">${apps.length ? apps.map((a) => `<span class="chip">${esc(a.company)}</span>`).join('') : '<span class="muted small">Not linked to an application</span>'}</div>
    <div class="resume-card-foot muted small">Updated ${fmtDate(dateOf(r))}</div>
    <div class="row-actions"><button class="btn btn-sm btn-primary" data-action="previewResume" data-id="${r.id}">${icon('file', 15)} Preview</button>
      <button class="btn btn-sm" data-action="printResume" data-id="${r.id}">${icon('print', 15)} Print / PDF</button>
      <button class="icon-btn" data-action="duplicateResume" data-id="${r.id}" aria-label="Duplicate ${esc(r.name)}" title="Duplicate">${icon('copy', 17)}</button>
      <button class="icon-btn danger" data-action="deleteResume" data-id="${r.id}" aria-label="Delete ${esc(r.name)}" title="Delete">${icon('trash', 17)}</button></div></article>`;
}

export function render() {
  const list = [...state.resumes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  return `${pageHeader('Resume builder', 'Build a polished resume from your experience. Save it on this device and print to PDF.', `<button class="btn btn-primary" data-action="newResume">${icon('plus', 18)} New resume</button>`)}
    ${list.length ? `<div class="card-grid resume-grid">${list.map(card).join('')}</div>` : emptyState({
      ic: 'file', title: 'Create your first resume', text: 'Choose a template, add your experience and education, then preview, print or save it as a PDF. Your resume is stored only on this device.',
      actions: `<button class="btn btn-primary" data-action="newResume">${icon('plus', 18)} Create resume</button>`,
    })}`;
}
export const title = 'Resume builder';

export function openResumeEditor(existing = null) {
  const base = existing ? { ...emptyResume(), ...existing } : emptyResume();
  const isEdit = !!existing;
  const apps = [...state.applications].sort((a, b) => a.company.localeCompare(b.company));
  const resume = { ...base };
  formModal({
    title: isEdit ? 'Edit resume' : 'Create resume', size: 'lg', submitText: isEdit ? 'Save resume' : 'Create resume',
    body: `<p class="muted">Fill in what you have now and refine it later. Keep the resume version name specific to the role when you apply.</p>
      <div class="form-grid">
        ${field({ label: 'Resume name', name: 'name', value: base.name, required: true, placeholder: 'e.g. Mathematics Teacher resume', help: 'A name for this version, not printed on the resume.' })}
        ${field({ label: 'Target role', name: 'role', value: base.role, placeholder: 'e.g. Mathematics Teacher' })}
        ${field({ label: 'Full name', name: 'fullName', value: base.fullName, required: true, autocomplete: 'name' })}
        ${field({ label: 'Email', name: 'email', type: 'email', value: base.email })}
        ${field({ label: 'Phone', name: 'phone', type: 'tel', value: base.phone })}
        ${field({ label: 'Location', name: 'location', value: base.location, placeholder: 'City, Country' })}
        ${field({ label: 'Website', name: 'website', value: base.website, placeholder: 'https://…' })}
        ${field({ label: 'LinkedIn / portfolio', name: 'linkedin', value: base.linkedin, placeholder: 'https://…' })}
        ${field({ label: 'Template', name: 'template', type: 'select', options: opts(TEMPLATES, base.template) })}
        <div class="field"><label for="f_accent">Resume accent</label><input id="f_accent" name="accent" type="color" value="${esc(/^#[0-9a-f]{6}$/i.test(base.accent) ? base.accent : '#2a3170')}"><small class="help">Used for headings and rules.</small><small class="err" id="e_accent"></small></div>
        ${field({ label: 'Professional summary', name: 'summary', type: 'textarea', rows: 4, value: base.summary, cls: 'span2', placeholder: 'Two or three sentences about your experience, strengths and the role you want.' })}
      </div>
      <fieldset class="form-section"><legend>Work experience</legend><div class="rep-list" data-rep-list="experience">${arr(base.experience).map(expRow).join('')}</div><button type="button" class="btn btn-sm" data-add-rep="experience">${icon('plus', 15)} Add experience</button></fieldset>
      <fieldset class="form-section"><legend>Education</legend><div class="rep-list" data-rep-list="education">${arr(base.education).map(eduRow).join('')}</div><button type="button" class="btn btn-sm" data-add-rep="education">${icon('plus', 15)} Add education</button></fieldset>
      <fieldset class="form-section"><legend>Additional information</legend>
        ${field({ label: 'Skills', name: 'skills', type: 'textarea', rows: 2, value: base.skills, placeholder: 'Differentiated instruction, Classroom management, Formative assessment', help: 'Separate skills with commas or new lines.' })}
        ${field({ label: 'Certifications', name: 'certifications', type: 'textarea', rows: 2, value: base.certifications, placeholder: 'QTS, 2023\nSafeguarding Level 2, 2025', help: 'One per line.' })}
        ${field({ label: 'Languages', name: 'languages', type: 'textarea', rows: 2, value: base.languages, placeholder: 'English, Spanish' })}
      </fieldset>
      ${apps.length ? `<fieldset class="form-section"><legend>Link to applications</legend><div class="check-list">${apps.map((a) => `<label class="check"><input type="checkbox" name="appIds[]" value="${a.id}" ${(base.appIds || []).includes(a.id) ? 'checked' : ''}> ${esc(a.title)} — ${esc(a.company)}</label>`).join('')}</div></fieldset>` : ''}`,
    onMount: (dlg, form) => {
      form.addEventListener('click', (e) => {
        const add = e.target.closest('[data-add-rep]');
        if (add) {
          const kind = add.dataset.addRep;
          const list = form.querySelector(`[data-rep-list="${kind}"]`);
          list.insertAdjacentHTML('beforeend', kind === 'experience' ? expRow() : eduRow());
          list.lastElementChild.querySelector('input')?.focus();
        }
        const del = e.target.closest('[data-remove-rep]');
        if (del) del.closest('.rep-row').remove();
      });
    },
    onSubmit: async (d) => {
      const errors = {};
      if (!d.name) errors.name = 'Resume name is required.';
      if (!d.fullName) errors.fullName = 'Full name is required.';
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errors.email = 'Enter a valid email address.';
      if (d.website && !safeUrl(d.website)) errors.website = 'Enter a valid web address.';
      if (d.linkedin && !safeUrl(d.linkedin)) errors.linkedin = 'Enter a valid web address.';
      if (Object.keys(errors).length) return errors;
      const rec = {
        ...resume,
        name: d.name, role: d.role, fullName: d.fullName, email: d.email, phone: d.phone, location: d.location,
        website: d.website, linkedin: d.linkedin, template: d.template, accent: d.accent, summary: d.summary,
        skills: d.skills, certifications: d.certifications, languages: d.languages,
        appIds: d.appIds || [],
        experience: collectRows(document.getElementById('modal'), 'experience'),
        education: collectRows(document.getElementById('modal'), 'education'),
      };
      const saved = await save('resumes', rec, { silent: true });
      rerender();
      toast(isEdit ? 'Resume saved.' : 'Resume created.');
      if (!isEdit) go(`#/resumes/${saved.id}`);
    },
  });
}

function previewResume(r) {
  openModal({
    title: r.name, size: 'lg',
    body: `<div class="resume-preview">${resumeMarkup(r)}</div>`,
    footer: `<button class="btn" data-action="editResume" data-id="${r.id}">${icon('edit', 16)} Edit</button><span class="spacer"></span><button class="btn" data-action="downloadResume" data-id="${r.id}">${icon('download', 16)} Download HTML</button><button class="btn btn-primary" data-action="printResume" data-id="${r.id}">${icon('print', 16)} Print / Save PDF</button>`,
  });
}

actions.newResume = () => openResumeEditor();
actions.editResume = (el) => {
  const r = getResume(el.dataset.id);
  if (!r) return;
  if ($('#modal').open) { closeModal(); setTimeout(() => openResumeEditor(r), 0); }
  else openResumeEditor(r);
};
actions.previewResume = (el) => { const r = getResume(el.dataset.id); if (r) previewResume(r); };
actions.printResume = (el) => { const r = getResume(el.dataset.id); if (r) printSheet(r); };
actions.downloadResume = (el) => { const r = getResume(el.dataset.id); if (r) { downloadSheet(r); toast('Resume downloaded as HTML.'); } };
actions.duplicateResume = async (el) => {
  const r = getResume(el.dataset.id);
  if (!r) return;
  const copy = { ...r, id: '', name: `${r.name} (copy)`, experience: arr(r.experience).map((x) => ({ ...x, id: newId() })), education: arr(r.education).map((x) => ({ ...x, id: newId() })) };
  await save('resumes', copy);
  toast('Resume duplicated.');
};
actions.deleteResume = async (el) => {
  const r = getResume(el.dataset.id);
  if (!r) return;
  if (!(await confirmBox({ title: 'Delete resume?', danger: true, confirmText: 'Delete', message: `Delete <b>${esc(r.name)}</b>? This cannot be undone. Your applications are not affected.` }))) return;
  await remove('resumes', r.id);
  toast('Resume deleted.');
};
