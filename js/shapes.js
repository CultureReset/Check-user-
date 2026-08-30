// Ported from Dashboards-users-/src/lib/shapes.js — verbatim detection logic,
// converted from ES module exports to plain functions (this dashboard has no
// bundler). Domain-agnostic on purpose: a content_sections row this platform
// has never seen still gets the right layout, because these functions read
// column names and value shapes, not a hardcoded list of known tables.

const RAISED_RE = /^(current|raised|collected|funded|pledged|received|so_far)(_amount|_total|_sum)?$|^amount_(raised|collected|funded)$/;
const TARGET_RE = /^(target|goal|needed|required)(_amount|_total|_sum)?$|^amount_(target|goal|needed)$/;
const KIND_RE = /^(kind|category|tier|tier_type|group|bucket)$|^[a-z_]*_type$|^type$/;
const LABEL_RE = /^(label|name|title|display_name|option|caption)$/;
const AMOUNT_RE = /^(amount|price|value|cost|rate|fee)$/;

const numeric = (v) => v !== null && v !== undefined && v !== '' && !Number.isNaN(Number(v));

function fieldNames(rows = [], columns = []) {
  const names = new Set(columns.map((c) => (typeof c === 'string' ? c : c.name)));
  for (const row of rows.slice(0, 20)) {
    if (row && typeof row === 'object') for (const k of Object.keys(row)) names.add(k);
  }
  names.delete(undefined);
  return [...names];
}

function firstMatch(names, re) {
  return names.find((n) => re.test(n)) || null;
}

// Does this section track "X of Y raised"? Requires both halves to actually
// hold numbers in at least one row.
function detectProgress(rows = [], columns = []) {
  if (!Array.isArray(rows) || !rows.length) return null;
  const names = fieldNames(rows, columns);
  const raised = firstMatch(names, RAISED_RE);
  const target = firstMatch(names, TARGET_RE);
  if (!raised || !target) return null;
  if (!rows.some((r) => numeric(r?.[target]))) return null;
  return { raised, target, title: pickTitleField(rows, columns) };
}

// Priced options grouped into kinds — "Shoutouts: Birthday $10, Bachelorette
// $15." A flat list of priced rows deliberately does not qualify.
function detectPriceList(rows = [], columns = []) {
  if (!Array.isArray(rows) || rows.length < 2) return null;
  const names = fieldNames(rows, columns);
  const kind = firstMatch(names, KIND_RE);
  const label = firstMatch(names, LABEL_RE);
  const amount = firstMatch(names, AMOUNT_RE);
  if (!kind || !label || !amount) return null;
  if (!rows.some((r) => numeric(r?.[amount]))) return null;
  const kinds = new Set(rows.map((r) => r?.[kind]).filter((v) => v !== null && v !== undefined && v !== ''));
  if (kinds.size < 1) return null;
  return { kind, label, amount };
}

const TITLE_FIELDS = [
  'item_name', 'name', 'title', 'label', 'question', 'event_name',
  'special_name', 'section_name', 'service_name', 'product_name',
  'goal_name', 'song_title', 'amenity', 'tag_name', 'item',
  'excluded_item', 'included_item', 'requirement_name', 'policy_type',
  'type', 'species', 'class_name', 'rule', 'facility', 'text', 'message',
  'day', 'kind',
];
const TITLE_SHAPED_RE = /(^|_)(name|title|label|heading)$/;

function pickTitleField(rows = [], columns = []) {
  const names = fieldNames(rows, columns);
  const known = new Set(names);
  const listed = TITLE_FIELDS.find((f) => known.has(f));
  if (listed) return listed;
  return names.find((n) => TITLE_SHAPED_RE.test(n) && !/^(entity|site|table|file|column)_/.test(n)) || null;
}
