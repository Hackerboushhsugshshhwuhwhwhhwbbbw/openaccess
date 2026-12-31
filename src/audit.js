'use strict';
// OpenAccess Phase 1 — dependency-light static accessibility scanner.
// It checks common WCAG issues in HTML source. It does NOT prove WCAG
// compliance: automated checks catch only part of accessibility problems,
// and human testing with disabled users remains essential.

const { LOCALES, UI, FR, EASY, resolveLang } = require('./i18n');

const MESSAGES = {
  en: {
    'html-lang': ['Page language is not declared', 'Screen readers may pronounce the page in the wrong language.', 'Add lang to the <html> tag, e.g. <html lang="ar"> or <html lang="en">.'],
    'doc-title': ['Page has no title', 'The title is the first thing a screen reader announces and labels the browser tab.', 'Add a short, descriptive <title> in <head>.'],
    'img-alt': ['Image has no alt text', 'Blind users hear nothing (or a file name) for this image.', 'Add alt="short description", or alt="" if the image is purely decorative.'],
    'form-label': ['Form field has no label', 'Users cannot tell what to type, and clicking a label will not focus the field.', 'Add a <label for="field-id">, or aria-label on the field. A placeholder alone is not a label.'],
    'button-name': ['Button has no accessible name', 'Screen-reader users hear only "button" with no purpose.', 'Put visible text inside the button, or add aria-label.'],
    'link-text': ['Link text is empty or vague', '"Click here" tells nobody where the link goes, especially out of context.', 'Use link text that describes the destination, e.g. "Download the price list (PDF)".'],
    'heading-h1': ['Page has no main heading (h1)', 'Headings are how many users skim and navigate the page.', 'Add one <h1> that names the page topic.'],
    'heading-multiple-h1': ['Page has more than one h1', 'Multiple main headings make the page structure confusing.', 'Keep one <h1>; demote the others to <h2>.'],
    'heading-skip': ['Heading levels skip (e.g. h2 then h4)', 'Skipped levels suggest missing sections and break heading navigation.', 'Use headings in order: h1, then h2, then h3.'],
    'contrast': ['Text contrast may be too low', 'Low-contrast text is hard or impossible to read for low-vision users.', 'Aim for a contrast ratio of at least 4.5:1 for normal text (WCAG AA).'],
    'focus-tabindex': ['Positive tabindex found', 'tabindex above 0 breaks the natural keyboard order and confuses keyboard users.', 'Remove tabindex, or use tabindex="0" / "-1" only.'],
    'focus-outline': ['Focus outline is removed in CSS', 'Keyboard users cannot see where they are on the page.', 'Never remove outline without a visible replacement focus style.'],
    'viewport-zoom': ['Zooming is disabled', 'Blocking zoom prevents low-vision users from enlarging text.', 'Remove user-scalable=no and maximum-scale below 2 from the viewport meta.'],
    'duplicate-id': ['Duplicate id attribute', 'Duplicate ids break labels, links and assistive technology references.', 'Make every id unique on the page.'],
    'iframe-title': ['Iframe has no title', 'Screen-reader users cannot tell what the embedded frame contains.', 'Add a descriptive title attribute to the <iframe>.'],
    'video-captions': ['Video has no captions track', 'Deaf and hard-of-hearing users cannot follow spoken content.', 'Add a <track kind="captions"> with a captions file.'],
  },
  ar: {
    'html-lang': ['لغة الصفحة غير معلنة', 'قد ينطق قارئ الشاشة الصفحة بلغة خاطئة.', 'أضف lang إلى وسم <html>، مثل <html lang="ar">.'],
    'doc-title': ['الصفحة بلا عنوان', 'العنوان أول ما يعلنه قارئ الشاشة ويسمّي تبويب المتصفح.', 'أضف <title> قصيراً ووصفياً داخل <head>.'],
    'img-alt': ['صورة بلا نص بديل', 'المستخدم الكفيف لا يسمع شيئاً عن هذه الصورة أو يسمع اسم الملف.', 'أضف alt="وصف قصير"، أو alt="" إذا كانت الصورة للزينة فقط.'],
    'form-label': ['حقل نموذج بلا تسمية', 'لا يعرف المستخدم ما الذي يكتبه، والنقر على التسمية لن يركّز الحقل.', 'أضف <label for="معرف-الحقل"> أو aria-label. النص التوضيحي placeholder وحده لا يكفي.'],
    'button-name': ['زر بلا اسم مفهوم', 'مستخدم قارئ الشاشة يسمع «زر» فقط دون معرفة وظيفته.', 'ضع نصاً ظاهراً داخل الزر أو أضف aria-label.'],
    'link-text': ['نص الرابط فارغ أو غامض', '«اضغط هنا» لا تخبر أحداً إلى أين يذهب الرابط.', 'اكتب نص رابط يصف الوجهة، مثل «حمّل قائمة الأسعار (PDF)».'],
    'heading-h1': ['لا يوجد عنوان رئيسي h1', 'العناوين هي وسيلة كثير من المستخدمين لتصفح الصفحة والتنقل فيها.', 'أضف <h1> واحداً يسمّي موضوع الصفحة.'],
    'heading-multiple-h1': ['أكثر من عنوان رئيسي h1', 'تعدد العناوين الرئيسية يربك بنية الصفحة.', 'اترك <h1> واحداً وحوّل الباقي إلى <h2>.'],
    'heading-skip': ['مستويات العناوين تقفز (مثل h2 ثم h4)', 'القفز يوحي بأقسام مفقودة ويكسر التنقل بالعناوين.', 'استعمل العناوين بالترتيب: h1 ثم h2 ثم h3.'],
    'contrast': ['تباين النص قد يكون ضعيفاً', 'النص ضعيف التباين صعب أو مستحيل القراءة لضعاف البصر.', 'استهدف نسبة تباين 4.5:1 على الأقل للنص العادي (WCAG AA).'],
    'focus-tabindex': ['وجد tabindex موجب', 'قيمة tabindex أكبر من 0 تكسر ترتيب لوحة المفاتيح الطبيعي.', 'احذف tabindex أو استعمل "0" أو "-1" فقط.'],
    'focus-outline': ['إطار التركيز محذوف في CSS', 'مستخدم لوحة المفاتيح لا يرى موضعه في الصفحة.', 'لا تحذف outline دون بديل مرئي واضح لحالة التركيز.'],
    'viewport-zoom': ['التكبير معطّل', 'منع التكبير يحرم ضعاف البصر من تكبير النص.', 'احذف user-scalable=no وmaximum-scale الأقل من 2 من وسم viewport.'],
    'duplicate-id': ['معرف id مكرر', 'تكرار id يكسر التسميات والروابط ومراجع التقنيات المساعدة.', 'اجعل كل id فريداً في الصفحة.'],
    'iframe-title': ['إطار iframe بلا عنوان', 'مستخدم قارئ الشاشة لا يعرف محتوى الإطار المضمّن.', 'أضف خاصية title وصفية إلى <iframe>.'],
    'video-captions': ['فيديو بلا ترجمة مرئية', 'الصم وضعاف السمع لا يستطيعون متابعة الكلام.', 'أضف <track kind="captions"> مع ملف ترجمة.'],
  },
};

MESSAGES.fr = FR;
MESSAGES.easy = EASY;

const GENERIC_LINK = /^(click here|here|link|read more|more|اضغط هنا|هنا|المزيد|اقرأ المزيد|cliquez ici|ici|lien|lire la suite|en savoir plus)$/i;

function attrs(tag) {
  const out = {};
  const re = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
  let m;
  const body = tag.replace(/^<\/?[a-zA-Z][\w-]*/, '');
  while ((m = re.exec(body))) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return out;
}
function tags(html, name) {
  const re = new RegExp(`<${name}\\b[^>]*>`, 'gi');
  return [...html.matchAll(re)].map((m) => ({ raw: m[0], index: m.index, attrs: attrs(m[0]) }));
}
function stripTags(s) { return s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
function lineOf(html, index) { return html.slice(0, index).split('\n').length; }
// Blank script/style/comment/template content (keeping offsets and line
// numbers) so JS strings and inert templates are not audited as page DOM.
function blankNonDom(html) {
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  return html
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, blank);
}
function isHidden(a) {
  if (!a) return false;
  if ('hidden' in a || a['aria-hidden'] === 'true') return true;
  const style = (a.style || '').replace(/\s+/g, '').toLowerCase();
  return style.includes('display:none') || style.includes('visibility:hidden');
}
// Accessible name approximation: visible text + image alt + SVG <title>.
function innerName(inner) {
  const parts = [stripTags(inner.replace(/<svg\b[\s\S]*?<\/svg>/gi, ' '))];
  for (const m of inner.matchAll(/<img\b[^>]*>/gi)) parts.push(attrs(m[0]).alt || '');
  for (const m of inner.matchAll(/<svg\b[^>]*>[\s\S]*?<title[^>]*>([\s\S]*?)<\/title>/gi)) parts.push(stripTags(m[1]));
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function parseColor(c) {
  if (!c) return null;
  c = c.trim().toLowerCase();
  const named = { white: [255,255,255], black: [0,0,0], red: [255,0,0], green: [0,128,0], blue: [0,0,255], gray: [128,128,128], grey: [128,128,128], yellow: [255,255,0] };
  if (named[c]) return named[c];
  let m = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) { let h = m[1]; if (h.length === 3) h = [...h].map((x) => x + x).join(''); return [0,2,4].map((i) => parseInt(h.slice(i, i+2), 16)); }
  m = c.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (m) return [+m[1], +m[2], +m[3]];
  return null;
}
function luminance([r, g, b]) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastRatio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

function auditHtml(html, options = {}) {
  const lang = resolveLang(options.lang);
  const issues = [];
  const add = (rule, severity, index, snippet, detail) => {
    const [title, why, fix] = MESSAGES[lang][rule];
    issues.push({ rule, severity, title, why, fix, line: index == null ? null : lineOf(html, index), snippet: snippet ? snippet.slice(0, 160) : null, detail: detail || null });
  };

  const dom = blankNonDom(html);
  const htmlTag = tags(dom, 'html')[0];
  if (!htmlTag || !htmlTag.attrs.lang) add('html-lang', 'serious', htmlTag?.index, htmlTag?.raw);
  const title = dom.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!title || !stripTags(title[1])) add('doc-title', 'serious', title?.index, title?.[0]);

  for (const img of tags(dom, 'img')) {
    if (isHidden(img.attrs)) continue; // tracking pixels / hidden images
    if (!('alt' in img.attrs) && !img.attrs['aria-label'] && !img.attrs['aria-labelledby'] && !['presentation', 'none'].includes(img.attrs.role))
      add('img-alt', 'serious', img.index, img.raw);
  }

  const labelFors = new Set(tags(dom, 'label').map((l) => l.attrs.for).filter(Boolean));
  const labelRanges = [...dom.matchAll(/<label\b[^>]*>[\s\S]*?<\/label>/gi)].map((m) => [m.index, m.index + m[0].length]);
  for (const name of ['input', 'select', 'textarea']) {
    for (const el of tags(dom, name)) {
      const type = (el.attrs.type || 'text').toLowerCase();
      if (['hidden', 'submit', 'button', 'reset', 'image'].includes(type) || isHidden(el.attrs)) continue;
      const wrapped = labelRanges.some(([s, e]) => el.index > s && el.index < e);
      const labelled = wrapped || (el.attrs.id && labelFors.has(el.attrs.id)) || el.attrs['aria-label'] || el.attrs['aria-labelledby'] || el.attrs.title;
      if (!labelled) add('form-label', 'serious', el.index, el.raw);
    }
  }

  for (const m of dom.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const a = attrs('<button' + m[1] + '>');
    if (isHidden(a)) continue;
    if (!innerName(m[2]) && !a['aria-label'] && !a['aria-labelledby'] && !a.title)
      add('button-name', 'serious', m.index, m[0]);
  }
  for (const el of tags(dom, 'input')) {
    if ((el.attrs.type || '').toLowerCase() === 'image' && !el.attrs.alt && !el.attrs['aria-label'] && !isHidden(el.attrs))
      add('button-name', 'serious', el.index, el.raw);
  }

  for (const m of dom.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const a = attrs('<a' + m[1] + '>');
    if (isHidden(a)) continue;
    const name = a['aria-label'] || innerName(m[2]);
    if ((!name && !a['aria-labelledby'] && !a.title) || GENERIC_LINK.test(name))
      add('link-text', 'moderate', m.index, m[0]);
  }

  const headings = [...dom.matchAll(/<h([1-6])\b[^>]*>/gi)].map((m) => ({ level: +m[1], index: m.index, raw: m[0] }));
  const h1s = headings.filter((h) => h.level === 1);
  if (h1s.length === 0) add('heading-h1', 'moderate', null, null);
  if (h1s.length > 1) add('heading-multiple-h1', 'minor', h1s[1].index, h1s[1].raw);
  let prev = 0;
  for (const h of headings) {
    if (prev && h.level > prev + 1) add('heading-skip', 'moderate', h.index, h.raw, `h${prev} -> h${h.level}`);
    prev = h.level;
  }

  // Contrast hints from inline styles only (static scan limitation).
  for (const m of dom.matchAll(/style\s*=\s*"([^"]*)"|style\s*=\s*'([^']*)'/gi)) {
    const style = m[1] || m[2] || '';
    const color = parseColor((style.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i) || [])[1]);
    const bg = parseColor((style.match(/background(?:-color)?\s*:\s*([^;]+)/i) || [])[1]);
    if (color && bg) {
      const ratio = contrastRatio(color, bg);
      if (ratio < 4.5) add('contrast', 'serious', m.index, m[0], `${ratio.toFixed(2)}:1`);
    }
  }

  for (const m of dom.matchAll(/tabindex\s*=\s*["']?(\d+)/gi)) {
    if (+m[1] > 0) add('focus-tabindex', 'moderate', m.index, m[0]);
  }
  // Flag outline removal only in :focus rules with no visible replacement
  // in the same rule; component outline:0 with its own focus style is common
  // and was a major false positive on real sites.
  for (const sm of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const css = sm[1].replace(/\/\*[\s\S]*?\*\//g, ' ');
    for (const rm of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const [, selector, decls] = rm;
      if (!/:focus\b/.test(selector)) continue;
      if (!/outline\s*:\s*(none|0)\b/i.test(decls)) continue;
      const replacement = /(box-shadow\s*:\s*(?!none)|border(?:-color|-width)?\s*:\s*(?!none|0\b)|background(?:-color)?\s*:|text-decoration\s*:\s*(?!none))/i.test(decls);
      if (!replacement) add('focus-outline', 'moderate', sm.index, `${selector.trim().slice(0, 80)} { outline removed }`);
    }
  }
  for (const m of dom.matchAll(/style\s*=\s*"[^"]*outline\s*:\s*(none|0)\b[^"]*"|style\s*=\s*'[^']*outline\s*:\s*(none|0)\b[^']*'/gi))
    add('focus-outline', 'moderate', m.index, m[0]);

  for (const meta of tags(dom, 'meta')) {
    if ((meta.attrs.name || '').toLowerCase() === 'viewport') {
      const c = meta.attrs.content || '';
      const max = c.match(/maximum-scale\s*=\s*([\d.]+)/i);
      if (/user-scalable\s*=\s*no/i.test(c) || (max && +max[1] < 2)) add('viewport-zoom', 'serious', meta.index, meta.raw);
    }
  }

  const ids = new Map();
  for (const m of dom.matchAll(/\bid\s*=\s*"([^"]+)"|\bid\s*=\s*'([^']+)'/gi)) {
    const id = m[1] || m[2];
    if (ids.has(id)) add('duplicate-id', 'moderate', m.index, m[0], id);
    else ids.set(id, m.index);
  }

  for (const f of tags(dom, 'iframe')) if (!f.attrs.title && !isHidden(f.attrs)) add('iframe-title', 'serious', f.index, f.raw);

  for (const m of dom.matchAll(/<video\b([^>]*)>([\s\S]*?)<\/video>/gi)) {
    const a = attrs('<video' + m[1] + '>');
    if (isHidden(a) || 'muted' in a) continue; // silent decorative video needs no captions
    if (!/<track\b[^>]*kind\s*=\s*["']?(captions|subtitles)/i.test(m[2])) add('video-captions', 'moderate', m.index, m[0].slice(0, 120));
  }

  const counts = { serious: 0, moderate: 0, minor: 0 };
  for (const i of issues) counts[i.severity]++;
  const score = Math.max(0, 100 - counts.serious * 10 - counts.moderate * 5 - counts.minor * 2);
  return { tool: 'openaccess', version: '0.6.0', lang, score, counts, total: issues.length, issues,
    note: UI[lang].note };
}

function formatText(report, source) {
  const ui = UI[resolveLang(report.lang)];
  const lines = [];
  lines.push(`${ui.report} — ${source}`);
  lines.push(`${ui.score}: ${report.score}/100 | ${ui.issues}: ${report.total} (${ui.serious} ${report.counts.serious}, ${ui.moderate} ${report.counts.moderate}, ${ui.minor} ${report.counts.minor})`);
  lines.push(report.note, '');
  if (!report.issues.length) lines.push(ui.none);
  report.issues.forEach((i, n) => {
    lines.push(`${n + 1}. [${i.severity}] ${i.title}${i.line ? ` (${ui.line} ${i.line})` : ''}${i.detail ? ` — ${i.detail}` : ''}`);
    lines.push(`   ${ui.why}: ${i.why}`);
    lines.push(`   ${ui.fix}: ${i.fix}`);
    if (i.snippet) lines.push(`   ${i.snippet.replace(/\s+/g, ' ')}`);
  });
  return lines.join('\n') + '\n';
}

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }
function formatHtml(report, source) {
  const lang = resolveLang(report.lang);
  const ui = UI[lang];
  const loc = LOCALES[lang];
  const rows = report.issues.map((i) => `<li><strong>[${esc(i.severity)}] ${esc(i.title)}</strong>${i.line ? ` (${ui.line} ${i.line})` : ''}<br>${esc(i.why)}<br><em>${ui.fix}:</em> ${esc(i.fix)}${i.snippet ? `<br><code>${esc(i.snippet)}</code>` : ''}</li>`).join('\n');
  return `<!doctype html>\n<html lang="${loc.htmlLang}" dir="${loc.dir}">\n<head><meta charset="utf-8"><title>OpenAccess — ${esc(source)}</title></head>\n<body>\n<h1>OpenAccess — ${esc(source)}</h1>\n<p>${ui.score}: ${report.score}/100 · ${report.total} ${ui.issues}</p>\n<p>${esc(report.note)}</p>\n<ul>\n${rows}\n</ul>\n</body>\n</html>\n`;
}

module.exports = { auditHtml, formatText, formatHtml, contrastRatio, parseColor, MESSAGES };
