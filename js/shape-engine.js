// Ported from cybercheck-web/src/lib/shape.js — verbatim heuristics,
// `export function` converted to plain function declarations (no bundler
// here). This is the more general engine, and supersedes the simpler
// detectPriceList in js/shapes.js — kept alongside it only for
// detectProgress, which this file has no equivalent for.
//
// What a row IS, worked out from the row: a renderer is chosen by looking
// at the data, never by recognizing a table or section_type name.

const SYSTEM = new Set([
  'id', 'created_at', 'updated_at', 'inserted_at', 'deleted_at',
  'entity_slug', 'site_id', 'business_id', 'owner_id', 'user_id',
  'sort_order', 'is_active', 'active', 'approved', 'visible',
  'search_vector', 'embedding', 'metadata', 'raw', 'source',
]);

const isSystemColumn = (c) => SYSTEM.has(c) || c.endsWith('_id');

const sample = (rows, column, n = 8) => {
  const out = [];
  for (const row of rows) {
    const v = row?.[column];
    if (v !== null && v !== undefined && v !== '') out.push(v);
    if (out.length >= n) break;
  }
  return out;
};

const looksLikeUrl = (v) => typeof v === 'string' && /^(https?:)?\/\//i.test(v.trim());
const looksLikeImage = (v) =>
  typeof v === 'string' &&
  (/\.(jpe?g|png|webp|gif|avif|svg)(\?|#|$)/i.test(v) || /\/(image|photo|img|storage)\//i.test(v));
const looksLikeDate = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) || v instanceof Date;
const looksLikeTime = (v) => typeof v === 'string' && /^\d{1,2}:\d{2}(:\d{2})?$/.test(v);
const looksLikeEmail = (v) => typeof v === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
const looksLikePhone = (v) => typeof v === 'string' && /^[+()\d][\d\s\-().]{6,}$/.test(v.trim());
const isLongText = (values) =>
  values.length > 0 && values.every((v) => typeof v === 'string') &&
  values.reduce((a, v) => a + v.length, 0) / values.length > 140;

const NAME_HINTS = [
  ['person', /(^reviewer_name$|^artist_name$|^author|posted_by)/],
  ['title', /^(title|label|question|amenity|excluded_item|heading)$|(^|_)name$/],
  ['subtitle', /^(subtitle|tagline|category|type|kind|section|specialty|genre|unit|policy_type|section_type|tag_category|platform)$/],
  ['body', /^(description|body|content|answer|bio|excerpt|summary|text|caption|message|notes?|terms|details)$/],
  ['image', /(image_url|image_path|photo_url|thumbnail_url|cover_url|hero_image_url|media_url|avatar|icon_url|^url$)/],
  ['price', /^(price|price_from|amount|cost|rate|base_price)$/],
  ['priceMax', /^(price_to|price_max|max_price)$/],
  ['priceLabel', /^(price_label|price_range|unit|per)$/],
  ['date', /(_date$|^date$|published_at|posted_at|starts_at|ends_at|due_at|event_date|created_on)/],
  ['time', /(^opens_at$|^closes_at$|start_time|end_time|_time$)/],
  ['rating', /^(rating|score|stars)$/],
  ['count', /(_count$|^count$|capacity|quantity|remaining|total_)/],
  ['link', /(_url$|^link$|^href$|website|booking|reservation|order_url|post_url)/],
  ['phone', /(^phone$|phone_number|mobile|contact_phone)/],
  ['email', /(^email$|email_address|contact_email)/],
  ['flag', /^(is_|has_|allow|refundable|mandatory|recurring|closed|is_closed|non_refundable)/],
  ['duration', /(duration|_minutes$|_hours$|_days$|length)/],
];

function roleOf(column, values = []) {
  const c = String(column || '').toLowerCase();
  for (const [role, re] of NAME_HINTS) {
    if (re.test(c)) {
      if (role === 'image' && !values.some(looksLikeImage) && values.some(looksLikeUrl)) return 'link';
      return role;
    }
  }
  if (values.length) {
    if (values.every(looksLikeImage)) return 'image';
    if (values.every(looksLikeUrl)) return 'link';
    if (values.every(looksLikeEmail)) return 'email';
    if (values.every(looksLikePhone)) return 'phone';
    if (values.every(looksLikeTime)) return 'time';
    if (values.every(looksLikeDate)) return 'date';
    if (values.every((v) => typeof v === 'boolean')) return 'flag';
    if (isLongText(values)) return 'body';
    if (values.every((v) => typeof v === 'number')) return 'number';
  }
  return 'text';
}

function profileRows(rows) {
  const list = Array.isArray(rows) ? rows.filter((r) => r && typeof r === 'object') : [];
  const columns = [...new Set(list.flatMap((r) => Object.keys(r)))];
  const roles = {};
  const byRole = {};
  for (const column of columns) {
    const role = roleOf(column, sample(list, column));
    roles[column] = role;
    (byRole[role] ||= []).push(column);
  }
  const content = columns.filter((c) => !isSystemColumn(c));
  const filled = (column) => list.some((r) => r?.[column] !== null && r?.[column] !== undefined && r?.[column] !== '');
  return {
    rows: list, columns, content, roles, byRole,
    col: (role) => (byRole[role] || []).find(filled) || (byRole[role] || [])[0] || null,
    has: (role) => Boolean((byRole[role] || []).find(filled)),
    hasColumn: (column) => columns.includes(column),
  };
}

const SHAPES = [
  ['gallery', (p) => p.has('image') && p.content.filter((c) => p.roles[c] !== 'image').length <= 2],
  ['hours', (p) => p.hasColumn('day_of_week') && (p.has('time') || p.hasColumn('is_closed'))],
  ['faq', (p) => p.hasColumn('question') && p.hasColumn('answer')],
  ['reviews', (p) => p.has('rating') && (p.has('body') || p.has('person'))],
  ['people', (p) => p.has('title') && p.has('image') && (p.hasColumn('bio') || (p.hasColumn('title') && p.hasColumn('specialty')))],
  ['pricelist', (p) => p.has('title') && p.has('price')],
  ['timeline', (p) => p.has('date') && p.has('title')],
  ['links', (p) => p.has('link') && p.content.length <= 3],
  ['facts', (p) => p.hasColumn('key') || p.hasColumn('value') || (p.content.length <= 2 && p.has('title') && !p.has('body'))],
  ['prose', (p) => p.has('body') && !p.has('title') && !p.has('image')],
  ['cards', (p) => p.has('title') && (p.has('body') || p.has('image'))],
];

function shapeOf(rows) {
  const p = profileRows(rows);
  if (!p.rows.length) return { shape: 'empty', profile: p };
  const nested = p.columns.find((c) => p.rows.some((r) => Array.isArray(r[c]) && r[c].length));
  if (nested) return { shape: 'grouped', profile: p, nested };
  for (const [shape, test] of SHAPES) {
    try {
      if (test(p)) return { shape, profile: p };
    } catch { /* a heuristic that throws is a heuristic that did not match */ }
  }
  return { shape: 'table', profile: p };
}
