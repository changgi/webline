/*!
 * webline.js — 공공 웹기록물 수집·재현 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 「공공기록물 관리에 관한 법률」 시행령 제2조 제10호(웹기록물의 정의 —
 * 웹사이트·블로그·SNS 등 웹을 기반으로 생산된 기록정보 자료와 웹사이트 운영·구축
 * 관리정보), 제46조의2(영구기록물관리기관의 웹기록물 수집·관리: 공공기관과 협의,
 * 기술적 보호조치 해제 협조, 체계적 관리 대책, 중복·손상 시 평가심의회 심의 후 폐기),
 * 제46조 제2항(진본성·무결성·신뢰성·이용가능성과 표준보존패키지)이다.
 * 국가기록원의 실무 기준(웹 수집 로봇, URL 이하 일괄 수집, 연 1회 이상, 폐지기관은
 * 약 3개월 전부터, WARC(ISO 28500)/K-WARC 보존)도 함께 본다.
 *   · 사이트는 고칠수록 지워진다 — 수집 시점의 화면이 남지 않으면 기록도 없다.
 *   · 첫 페이지만 찍은 스크린샷은 사이트가 아니라 표지다.
 *   · WARC가 아닌 PDF·이미지는 링크·스크립트·상호작용을 재현하지 못한다.
 * 이 파일은 대장에 적힌 값만 본다. 실제 사이트 내용의 진위는 판정하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "scope", ko: "대상 파악", en: "Scope", max: 12 },
  { key: "cadence", ko: "수집 주기", en: "Cadence", max: 14 },
  { key: "method", ko: "수집 방식", en: "Capture method", max: 12 },
  { key: "coverage", ko: "수집 범위", en: "Coverage", max: 14 },
  { key: "format", ko: "보존 포맷", en: "Preservation format", max: 14 },
  { key: "replay", ko: "재현 환경", en: "Replay", max: 12 },
  { key: "metadata", ko: "메타데이터", en: "Metadata", max: 10 },
  { key: "audit", ko: "검수·보관", en: "Review and storage", max: 12 },
];

const COLS = {
  name: ["사이트", "주소", "url", "웹사이트", "사이트명", "site", "name", "address"],
  kind: ["유형", "사이트유형", "종류", "구분", "kind", "type", "category"],
  status: ["상태", "운영상태", "존속", "운영", "status", "state"],
  cadence: ["주기", "수집주기", "수집간격", "cadence", "frequency", "cycle", "interval"],
  method: ["방식", "수집방식", "수집방법", "수집", "method", "capture", "collection"],
  coverage: ["범위", "수집범위", "깊이", "coverage", "scope", "depth"],
  format: ["포맷", "보존포맷", "형식", "보존형식", "format", "preservation"],
  replay: ["재현", "재현여부", "뷰어", "열람", "replay", "playback", "viewer"],
  meta: ["메타", "메타데이터", "기술정보", "metadata", "meta"],
  checked: ["최근수집", "수집일", "최근", "점검일", "checked", "captured", "lastcapture", "date"],
  storage: ["보관", "보관위치", "저장위치", "storage", "store", "location"],
  pages: ["페이지수", "페이지", "수량", "쪽수", "pages", "count", "volume"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\uFEFF/g, "").replace(/\s+/g, " ").trim();
const cut = (v, max) => Math.max(0, Math.min(max, Math.round(v * 10) / 10));
const pct = (bad, total, max) => cut(max * (1 - bad / Math.max(total, 1)), max);
const d1 = (v) => Math.round(v * 10) / 10;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  const pipes = (line.match(/\|/g) || []).length;
  if (pipes > tabs && pipes > commas) return "|";
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim().replace(/^\|/, "").replace(/\|$/, "").trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(norm(h).toLowerCase().replace(/[\s_\-.]/g, "")));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  const missing = ["name", "method", "format"].filter((k) => map[k] === undefined);
  if (missing.length) return { ok: false, error: "header", missing };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    /* 주소가 모자라도 행을 버리지 않는다 — 판정에서 지적한다. */
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      name: pick("name"),
      kindRaw: pick("kind"),
      statusRaw: pick("status"),
      cadenceRaw: pick("cadence"),
      methodRaw: pick("method"),
      coverageRaw: pick("coverage"),
      formatRaw: pick("format"),
      replayRaw: pick("replay"),
      metaRaw: pick("meta"),
      checkedRaw: pick("checked"),
      storageRaw: pick("storage"),
      pagesRaw: pick("pages"),
    });
  }
  return { ok: true, rows, header, map };
}

/* ── 값 해석 ────────────────────────────────────────────────── */
export function parseDate(s) {
  const m = String(s || "").match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]?\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const [y, mo, da] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
  const d = new Date(Date.UTC(y, mo - 1, da));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== da) return null;
  return d.getTime();
}

const pad2 = (n) => String(n).padStart(2, "0");
const dayLabel = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
};

export function parseCount(s) {
  const t = norm(s).replace(/,/g, "").toLowerCase();
  if (!t) return null;
  const UNIT = { 억: 100000000, 만: 10000, 천: 1000, 백: 100 };
  const parts = [...t.matchAll(/(\d+(?:\.\d+)?)\s*(억|만|천|백)?/g)];
  if (!parts.length) return null;
  const hasUnit = parts.some((m) => m[2]);
  if (!hasUnit) {
    const v = Number(parts[0][1]);
    return Number.isFinite(v) ? Math.round(v) : null;
  }
  let total = 0;
  for (const m of parts) {
    const n = Number(m[1]);
    if (!Number.isFinite(n)) continue;
    total += n * (m[2] ? UNIT[m[2]] : 1);
  }
  return Math.round(total);
}

const KIND = {
  website: /^(웹사이트|홈페이지|사이트|누리집|website|site|homepage|web)$/i,
  blog: /^(블로그|blog|브런치|티스토리|tistory)$/i,
  sns: /^(sns|소셜|소셜미디어|유튜브|인스타|인스타그램|페이스북|엑스|트위터|카카오|네이버밴드|social|socialmedia|youtube|instagram|facebook|twitter|x)$/i,
  portal: /^(포털|민원|시스템|플랫폼|서비스|portal|platform|service|system)$/i,
};
export function parseKind(s) {
  const t = norm(s).toLowerCase();
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(KIND)) if (re.test(t)) return k;
  return "unknown";
}

const STATUS = {
  active: /^(운영|운영중|존속|현행|유지|active|live|current|open)$/i,
  closing: /^(폐지|폐지예정|종료|이전|한시|마감|closed|closing|retired|moved|legacy)$/i,
};
export function parseStatus(s) {
  const t = norm(s);
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(STATUS)) if (re.test(t)) return k;
  return "unknown";
}

const CADENCE = {
  yearly: /^(연\s*1\s*회|연1회|연간|매년|1년|년1회|annual|yearly|onceayear)$/i,
  semiannual: /^(반기|6개월|반년|semiannual|halfyearly|twiceayear)$/i,
  quarterly: /^(분기|3개월|quarterly|quarter)$/i,
  monthly: /^(월|매월|월간|monthly|month)$/i,
  none: /^(없음|미정|미수행|안함|해당없음|none|no|n\/a|never)$/i,
};
export function parseCadence(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(CADENCE)) if (re.test(t)) return k;
  if (/연|매년/.test(t)) return "yearly";
  if (/반기/.test(t)) return "semiannual";
  if (/분기/.test(t)) return "quarterly";
  return "unknown";
}

const METHOD = {
  crawler: /^(크롤러|자동|수집로봇|로봇|웹수집|warc|crawl|crawler|auto|automatic|robot)$/i,
  manual: /^(수동|개별|부분|사람|manual|byhand|hand)$/i,
  none: /^(미수집|없음|안함|수집안함|none|no|notcollected|unmanaged)$/i,
};
export function parseMethod(s) {
  const t = norm(s);
  if (!t) return "unknown";
  const t2 = t.replace(/\s+/g, "");
  if (/웹수집|수집로봇/.test(t2)) return "crawler";
  for (const [k, re] of Object.entries(METHOD)) if (re.test(t) || re.test(t2)) return k;
  if (/수동|개별/.test(t)) return "manual";
  if (/미수집|없|안\s*함/.test(t)) return "none";
  return "unknown";
}

const COVERAGE = {
  full: /^(전체|일괄|전부|사이트전체|url이하|full|whole|all|entiresite)$/i,
  partial: /^(일부|주요|부분|선별|partial|selected|some)$/i,
  home: /^(첫페이지|첫페이지만|대문|대문만|홈만|홈페이지만|홈페이지1장|home|homepage|homepageonly|firstpage|landing)$/i,
};
export function parseCoverage(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(COVERAGE)) if (re.test(t)) return k;
  return "unknown";
}

const FORMAT = {
  warc: /^(warc|와크|k-warc|kwarc|아카이브포맷|wacz|iso28500)$/i,
  pdf: /^(pdf|피디에프|문서|출력물|print)$/i,
  image: /^(스크린샷|캡처|이미지|사진|png|jpg|screenshot|image|shot)$/i,
  none: /^(없음|미보존|없|none|no|n\/a|—)$/i,
};
export function parseFormat(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(FORMAT)) if (re.test(t)) return k;
  if (/pdf/i.test(t)) return "pdf";
  if (/스크린|캡처|이미지/i.test(t)) return "image";
  return "unknown";
}

const REPLAY = {
  ok: /^(가능|뷰어|재현|정상|ok|yes|y|plays|playable|works|replays)$/i,
  broken: /^(불가|깨짐|미재현|실패|broken|no|n|fail|unplayable)$/i,
  unknown: /^(미확인|모름|unknown|미상|\?|—)$/i,
};
export function parseReplay(s) {
  const t = norm(s);
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(REPLAY)) if (re.test(t)) return k;
  return "unknown";
}

const META = {
  full: /^(완비|전체|완전|모두|full|complete|all)$/i,
  partial: /^(일부|부분|간략|partial|some)$/i,
  none: /^(없음|미작성|없|none|no|n\/a|—)$/i,
};
export function parseMeta(s) {
  const t = norm(s);
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(META)) if (re.test(t)) return k;
  return "unknown";
}

const STORAGE = {
  national: /^(국가기록원|영구기록물관리기관|국가기록원시스템|영구기록관리시스템|national|presidential|archives)$/i,
  agency: /^(기관서버|기관|기록시스템|기록관리시스템|서버|rms|agency|records|system|server)$/i,
  personal: /^(개인pc|개인|바탕화면|외장하드|pc|personal|local|desktop|usb)$/i,
  cloud: /^(클라우드|드라이브|공유드라이브|cloud|drive|onedrive|google|sharepoint)$/i,
};
export function parseStorage(s) {
  const t = norm(s);
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(STORAGE)) if (re.test(t)) return k;
  if (/개인/.test(t)) return "personal";
  return "unknown";
}

/* ── 판정 ───────────────────────────────────────────────────── */
export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (parsed.ok === false) return parsed;
  const rows = parsed.rows;
  if (!rows.length) return { ok: false, error: "empty" };

  const todayMs = parseDate(opts.today || RULE_DATE) ?? parseDate(RULE_DATE);
  const findings = [];
  const add = (code, severity, records, data = {}) => findings.push({ code, severity, records, data });

  const checks = { scope: 0, cadence: 0, method: 0, coverage: 0, format: 0, replay: 0, metadata: 0, audit: 0 };
  const bad = { scope: 0, cadence: 0, method: 0, coverage: 0, format: 0, replay: 0, metadata: 0, audit: 0 };

  const sites = [];

  for (const r of rows) {
    if (!r.name) {
      checks.scope += 1;
      bad.scope += 1;
      add("name_missing", "med", ["?"], { line: r.line });
      continue;
    }

    const kind = parseKind(r.kindRaw);
    const status = parseStatus(r.statusRaw);
    const cadence = parseCadence(r.cadenceRaw);
    const method = parseMethod(r.methodRaw);
    const coverage = parseCoverage(r.coverageRaw);
    const format = parseFormat(r.formatRaw);
    const replay = parseReplay(r.replayRaw);
    const meta = parseMeta(r.metaRaw);
    const checkedMs = parseDate(r.checkedRaw);
    const storage = parseStorage(r.storageRaw);
    const pages = parseCount(r.pagesRaw);
    const stale = checkedMs == null || (todayMs - checkedMs) > 366 * 24 * 3600 * 1000;

    /* 대상 파악 — 유형과 존속 상태를 모르면 수집 순서도 정할 수 없다 */
    checks.scope += 1;
    if (kind === "unknown") {
      bad.scope += 1;
      add("kind_unknown", "low", [r.name], { line: r.line, sample: r.kindRaw || "—" });
    }
    checks.scope += 1;
    if (status === "unknown") {
      bad.scope += 1;
      add("status_unknown", "low", [r.name], { line: r.line, sample: r.statusRaw || "—" });
    }

    /* 수집 주기 — 연 1회가 기준선이고, 폐지 예정은 그 전에 잡아야 한다 */
    checks.cadence += 1;
    if (cadence === "none" || cadence === "unknown") {
      bad.cadence += 1;
      add("cadence_missing", "high", [r.name], { line: r.line, sample: r.cadenceRaw || "—" });
    }
    checks.cadence += 1;
    if (stale) {
      bad.cadence += 1;
      add("cadence_stale", "med", [r.name], { line: r.line, sample: r.checkedRaw || "—" });
    }
    if (status === "closing" && checkedMs == null) {
      add("closing_not_captured", "high", [r.name], { line: r.line });
    }

    /* 수집 방식 */
    checks.method += 1;
    if (method === "none" || method === "unknown") {
      bad.method += 1;
      add("method_none", "high", [r.name], { line: r.line, sample: r.methodRaw || "—" });
    }
    checks.method += 1;
    if (method !== "crawler") {
      bad.method += 1;
      if (method === "manual") add("method_manual", "med", [r.name], { line: r.line, sample: r.methodRaw || "—" });
    }

    /* 수집 범위 */
    checks.coverage += 1;
    if (coverage === "home") {
      bad.coverage += 1;
      add("coverage_home", "high", [r.name], { line: r.line, sample: r.coverageRaw || "—" });
    }
    checks.coverage += 1;
    if (coverage !== "full") {
      bad.coverage += 1;
      if (coverage === "partial") add("coverage_partial", "med", [r.name], { line: r.line, sample: r.coverageRaw || "—" });
    }

    /* 보존 포맷 */
    checks.format += 1;
    if (format === "none" || format === "unknown") {
      bad.format += 1;
      add("format_none", "high", [r.name], { line: r.line, sample: r.formatRaw || "—" });
    }
    checks.format += 1;
    if (format !== "warc") {
      bad.format += 1;
      if (format === "pdf" || format === "image") add("format_weak", "med", [r.name], { line: r.line, sample: r.formatRaw || "—" });
    }

    /* 재현 환경 */
    checks.replay += 1;
    if (replay === "broken") {
      bad.replay += 1;
      add("replay_broken", "high", [r.name], { line: r.line });
    }
    checks.replay += 1;
    if (replay !== "ok") {
      bad.replay += 1;
      if (replay === "unknown") add("replay_unknown", "low", [r.name], { line: r.line, sample: r.replayRaw || "—" });
    }

    /* 메타데이터 */
    checks.metadata += 1;
    if (meta === "none" || meta === "unknown") {
      bad.metadata += 1;
      add("meta_none", "med", [r.name], { line: r.line, sample: r.metaRaw || "—" });
    }
    checks.metadata += 1;
    if (meta !== "full") {
      bad.metadata += 1;
      if (meta === "partial") add("meta_partial", "low", [r.name], { line: r.line });
    }

    /* 검수·보관 */
    checks.audit += 1;
    if (storage !== "national" && storage !== "agency") {
      bad.audit += 1;
      add("storage_outside", storage === "personal" ? "med" : "low", [r.name], { line: r.line, sample: r.storageRaw || "—", kind: storage });
    }
    checks.audit += 1;
    if (checkedMs == null) {
      bad.audit += 1;
      add("check_missing", "med", [r.name], { line: r.line });
    }

    sites.push({
      name: r.name,
      line: r.line,
      kind,
      kindRaw: r.kindRaw,
      status,
      statusRaw: r.statusRaw,
      cadence,
      cadenceRaw: r.cadenceRaw,
      method,
      methodRaw: r.methodRaw,
      coverage,
      coverageRaw: r.coverageRaw,
      format,
      formatRaw: r.formatRaw,
      replay,
      replayRaw: r.replayRaw,
      meta,
      metaRaw: r.metaRaw,
      checked: checkedMs != null ? dayLabel(checkedMs) : "",
      storage,
      storageRaw: r.storageRaw,
      pages,
    });
  }

  if (!sites.length) return { ok: false, error: "empty" };

  const axes = {};
  for (const a of AXES) axes[a.key] = pct(bad[a.key], checks[a.key], a.max);

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highNames = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records));
  const highSites = new Set(sites.filter((a) => highNames.has(a.name)).map((a) => a.name));
  const penalty = cut(40 * (highSites.size / Math.max(sites.length, 1)), 40);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  const tableRows = sites.map((a) => {
    const local = findings.filter((f) => f.records.includes(a.name));
    const sev = local.some((f) => f.severity === "high") ? "high" : local.some((f) => f.severity === "med") ? "med" : local.length ? "low" : "";
    return { ...a, sev, findings: local.length };
  });

  const bars = [...tableRows].sort((a, b) => b.findings - a.findings || (b.pages || 0) - (a.pages || 0) || a.name.localeCompare(b.name));

  const stats = {
    sites: sites.length,
    active: sites.filter((a) => a.status === "active").length,
    closing: sites.filter((a) => a.status === "closing").length,
    crawled: sites.filter((a) => a.method === "crawler").length,
    uncrawled: sites.filter((a) => a.method !== "crawler").length,
    warc: sites.filter((a) => a.format === "warc").length,
    replay: sites.filter((a) => a.replay === "ok").length,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    highSites: highSites.size,
    rawScore,
    penalty,
    maxPages: sites.reduce((m, a) => Math.max(m, a.pages || 0), 0),
  };

  return {
    ok: true, score, grade, band, axes, findings, ruleDate: RULE_DATE, version: VERSION,
    stats, sites: bars, rows: tableRows,
  };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "en") {
  const head = lang === "en"
    ? ["site", "kind", "status", "cadence", "method", "coverage", "format", "replay", "metadata", "last_capture", "storage", "pages", "verdict"]
    : ["사이트", "유형", "상태", "주기", "방식", "범위", "포맷", "재현", "메타", "최근수집", "보관", "페이지수", "판정"];
  const kindL = (k, l) => ({ website: l === "en" ? "website" : "웹사이트", blog: l === "en" ? "blog" : "블로그", sns: l === "en" ? "social" : "SNS", portal: l === "en" ? "portal" : "포털", unknown: l === "en" ? "unknown" : "미상" }[k]);
  const statusL = (k, l) => ({ active: l === "en" ? "live" : "운영", closing: l === "en" ? "closing" : "폐지·종료", unknown: l === "en" ? "unknown" : "미상" }[k]);
  const cadL = (c, l) => ({ yearly: l === "en" ? "annual" : "연 1회", semiannual: l === "en" ? "half-yearly" : "반기", quarterly: l === "en" ? "quarterly" : "분기", monthly: l === "en" ? "monthly" : "월", none: l === "en" ? "none" : "없음", unknown: l === "en" ? "unknown" : "미상" }[c]);
  const methL = (c, l) => ({ crawler: l === "en" ? "crawler" : "크롤러", manual: l === "en" ? "manual" : "수동", none: l === "en" ? "none" : "미수집", unknown: l === "en" ? "unknown" : "미상" }[c]);
  const covL = (c, l) => ({ full: l === "en" ? "whole site" : "전체", partial: l === "en" ? "partial" : "일부", home: l === "en" ? "home page only" : "첫 페이지만", unknown: l === "en" ? "unknown" : "미상" }[c]);
  const fmtL = (c, l) => ({ warc: "WARC", pdf: "PDF", image: l === "en" ? "screenshot" : "스크린샷", none: l === "en" ? "none" : "없음", unknown: l === "en" ? "unknown" : "미상" }[c]);
  const repL = (c, l) => ({ ok: l === "en" ? "plays" : "가능", broken: l === "en" ? "broken" : "불가", unknown: l === "en" ? "unknown" : "미확인" }[c]);
  const metaL = (c, l) => ({ full: l === "en" ? "complete" : "완비", partial: l === "en" ? "partial" : "일부", none: l === "en" ? "none" : "없음", unknown: l === "en" ? "unknown" : "미상" }[c]);
  const verdict = (sev, l) => (sev ? { high: l === "en" ? "fix" : "고침", med: l === "en" ? "check" : "확인", low: l === "en" ? "note" : "참고" }[sev] : (l === "en" ? "ok" : "정상"));
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = r.rows.map((x) => [
    x.name, kindL(x.kind, lang), statusL(x.status, lang), cadL(x.cadence, lang), methL(x.method, lang),
    covL(x.coverage, lang), fmtL(x.format, lang), repL(x.replay, lang), metaL(x.meta, lang),
    x.checked || "", x.storageRaw || "", x.pages == null ? "" : x.pages, verdict(x.sev, lang),
  ]);
  return [head, ...rows].map((row) => row.map(esc).join(",")).join("\n") + "\n";
}
