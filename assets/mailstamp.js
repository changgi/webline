/*!
 * mailstamp.js — 업무용 전자우편 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 「공공기록물 관리에 관한 법률」 제18조(등록·분류·편철), 같은 법 시행령
 * 제20조(생산·접수 시 등록번호 부여, 등록정보의 전자 관리, 첨부물 분리 등록),
 * 제26조(보존기간), 제27조(공개여부), 제28조(접근권한과 접근이력)와
 * 「행정업무의 운영 및 혁신에 관한 규정」 제18조 제6항(전자우편으로 받은 문서의 등록)이다.
 *   · 업무와 관련해 주고받은 전자우편은 기록물이다 — 개인 메일함에 두면 기록이 아니다.
 *   · 수집만 하고 등록번호가 없으면 나중에 어느 기록인지 가릴 수 없다.
 *   · 첨부를 링크로만 두면 링크가 죽는 날 본문만 남는다.
 * 이 파일은 대장에 적힌 값만 본다. 메일 본문의 내용·민감도는 판정하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "account", ko: "계정 파악", en: "Accounts", max: 12 },
  { key: "capture", ko: "수집 방식", en: "Capture", max: 14 },
  { key: "register", ko: "등록·식별자", en: "Registration", max: 16 },
  { key: "retention", ko: "보존기간", en: "Retention", max: 12 },
  { key: "attach", ko: "본문·첨부", en: "Body and attachments", max: 12 },
  { key: "privacy", ko: "개인정보", en: "Personal data", max: 10 },
  { key: "handover", ko: "퇴직·인계", en: "Handover", max: 12 },
  { key: "audit", ko: "점검·보관", en: "Audit and storage", max: 12 },
];

const COLS = {
  name: ["계정", "메일계정", "전자우편", "이메일", "주소", "account", "mailbox", "email", "address"],
  kind: ["유형", "계정유형", "구분", "용도", "kind", "type", "category"],
  capture: ["수집", "수집방식", "수집방법", "아카이빙", "capture", "collection", "archiving"],
  registered: ["등록", "등록여부", "기록시스템", "기록시스템등록", "registered", "registration"],
  regno: ["등록번호", "관리번호", "식별번호", "regno", "registernumber", "registerno", "id"],
  retention: ["보존기간", "보존", "retention", "retentionperiod"],
  attach: ["첨부", "첨부처리", "첨부물", "첨부파일", "attachment", "attachments"],
  pii: ["개인정보", "개인정보포함", "민감정보", "pii", "personaldata", "privacy"],
  handover: ["인계", "퇴직", "퇴직인계", "인수인계", "handover", "departure", "transfer"],
  checked: ["점검일", "확인일", "최근점검", "점검", "checked", "auditdate", "lastcheck"],
  storage: ["보관", "보관위치", "저장위치", "storage", "location", "stored"],
  volume: ["통수", "메일수", "건수", "수량", "volume", "messages", "count"],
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
  const missing = ["name", "capture", "registered"].filter((k) => map[k] === undefined);
  if (missing.length) return { ok: false, error: "header", missing };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    /* 메일 주소가 모자라도 행을 버리지 않는다 — 판정에서 지적한다. */
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      name: pick("name"),
      kindRaw: pick("kind"),
      captureRaw: pick("capture"),
      registeredRaw: pick("registered"),
      regno: pick("regno"),
      retentionRaw: pick("retention"),
      attachRaw: pick("attach"),
      piiRaw: pick("pii"),
      handoverRaw: pick("handover"),
      checkedRaw: pick("checked"),
      storageRaw: pick("storage"),
      volumeRaw: pick("volume"),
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
  office: /^(업무|공무|직원|부서|과|팀|office|work|staff|team|business)$/i,
  shared: /^(공용|대표|민원|공통|접수|shared|general|public|common|service)$/i,
  system: /^(시스템|자동|봇|알림|발신전용|system|bot|noreply|notification|automated)$/i,
  personal: /^(개인|사적|사유|네이버|지메일|다음|개인이메일|personal|private|gmail|naver|daum|hotmail)$/i,
};
export function parseKind(s) {
  const t = norm(s).toLowerCase();
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(KIND)) if (re.test(t)) return k;
  if (/@(gmail|naver|daum|hanmail|nate|kakao|hotmail|outlook)\./i.test(t)) return "personal";
  if (/업무|work/i.test(t)) return "office";
  return "unknown";
}

const CAPTURE = {
  auto: /^(자동|아카이빙|저널링|수집|자동수집|전자우편시스템|auto|automatic|journal|archive|capture)$/i,
  manual: /^(수동|개별저장|수동저장|일부|부분|manual|manualsave|partial)$/i,
  none: /^(미수집|없음|안함|수집안함|none|no|notcollected|unmanaged)$/i,
};
export function parseCapture(s) {
  const t = norm(s);
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(CAPTURE)) if (re.test(t)) return k;
  if (/수동|개별/i.test(t)) return "manual";
  if (/미수집|안\s*함|없/i.test(t)) return "none";
  return "unknown";
}

export function parseFlag(s) {
  const t = norm(s);
  if (!t) return null;
  const k = t.replace(/\s+/g, "").toLowerCase();
  if (/^(y|yes|o|예|있|등록|포함|true|1|완료|인계|해당)$/i.test(k)) return true;
  if (/^(n|no|x|아니오|아니요|없|미등록|불포함|false|0|미완료|미인계)$/i.test(k)) return false;
  if (/^(미확인|모름|unknown|\?)$/i.test(k)) return null;
  if (/^등록|포함|인계|있음/.test(t)) return true;
  if (/^미등록|불포함|미인계|없음/.test(t)) return false;
  return null;
}

const ATTACH = {
  included: /^(본문포함|포함|저장|보존|내장|included|embedded|saved|yes|y)$/i,
  link: /^(링크만|링크|경로만|다운로드링크|link|linkonly|path|url)$/i,
  missing: /^(누락|없음|미포함|미보존|missing|none|dropped|lost)$/i,
  none: /^(해당없음|첨부없음|첨부\s*없음|n\/a|na|noattachment|no\s*attachment)$/i,
};
export function parseAttach(s) {
  const t = norm(s);
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(ATTACH)) if (re.test(t)) return k;
  if ((/링크|link/i.test(t)) && !/포함/.test(t)) return "link";
  return "unknown";
}

const HANDOVER = {
  done: /^(인계|완료|처리|이관|done|handed|transferred|yes|y)$/i,
  missing: /^(미인계|미처리|없음|방치|missing|no|n|notdone)$/i,
  na: /^(해당없음|재직|불필요|n\/a|na|notapplicable|current)$/i,
};
export function parseHandover(s) {
  const t = norm(s);
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(HANDOVER)) if (re.test(t)) return k;
  return "unknown";
}

const STORAGE = {
  records: /^(기록시스템|기록관리시스템|rms|아카이브|서버|archive|system|server|records)$/i,
  personal: /^(개인pc|개인피씨|바탕화면|내문서|pc|desktop|local|personal|개인저장)$/i,
  cloud: /^(클라우드|드라이브|공유드라이브|cloud|drive|onedrive|google|sharepoint)$/i,
  mail: /^(메일서버|메일함|메일|mailserver|mailbox|inbox|server)$/i,
};
export function parseStorage(s) {
  const t = norm(s);
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(STORAGE)) if (re.test(t)) return k;
  if (/개인/.test(t)) return "personal";
  return "unknown";
}

export function parseRetention(s) {
  const t = norm(s).toLowerCase();
  if (!t) return { known: false, years: null, label: "" };
  if (/준영구|semi/.test(t)) return { known: true, years: 70, label: "semi" };
  if (/영구|permanent/.test(t)) return { known: true, years: null, label: "permanent" };
  const m = t.match(/(\d+)\s*(년|year|y)/);
  if (m) return { known: true, years: Number(m[1]), label: `${m[1]}y` };
  if (/미책정|없음|unassigned|none|—|^-$/.test(t)) return { known: false, years: null, label: "" };
  return { known: false, years: null, label: "" };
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

  const checks = { account: 0, capture: 0, register: 0, retention: 0, attach: 0, privacy: 0, handover: 0, audit: 0 };
  const bad = { account: 0, capture: 0, register: 0, retention: 0, attach: 0, privacy: 0, handover: 0, audit: 0 };

  const regnoSeen = new Map();
  for (const r of rows) if (r.regno) regnoSeen.set(r.regno, (regnoSeen.get(r.regno) || 0) + 1);

  const accounts = [];

  for (const r of rows) {
    if (!r.name) {
      checks.account += 1;
      bad.account += 1;
      add("name_missing", "med", ["?"], { line: r.line });
      continue;
    }

    const kind = parseKind(r.kindRaw || r.name);
    const capture = parseCapture(r.captureRaw);
    const registered = parseFlag(r.registeredRaw);
    const retention = parseRetention(r.retentionRaw);
    const attach = parseAttach(r.attachRaw);
    const pii = parseFlag(r.piiRaw);
    const handover = parseHandover(r.handoverRaw);
    const checkedMs = parseDate(r.checkedRaw);
    const storage = parseStorage(r.storageRaw);
    const volume = parseCount(r.volumeRaw);

    /* 계정 파악 */
    checks.account += 1;
    if (kind === "unknown") {
      bad.account += 1;
      add("kind_unknown", "low", [r.name], { line: r.line, sample: r.kindRaw || "—" });
    }
    checks.account += 1;
    if (kind === "personal") {
      bad.account += 1;
      add("personal_mailbox", "high", [r.name], { line: r.line });
    }

    /* 수집 방식 — 자동이 아니면 사람이 기억해야 한다 */
    checks.capture += 1;
    if (capture === "none" || capture === "unknown") {
      bad.capture += 1;
      add("capture_none", "high", [r.name], { line: r.line, sample: r.captureRaw || "—" });
    }
    checks.capture += 1;
    if (capture !== "auto") {
      bad.capture += 1;
      if (capture === "manual") add("capture_manual", "med", [r.name], { line: r.line, sample: r.captureRaw || "—" });
    }

    /* 등록·식별자 */
    checks.register += 1;
    if (registered !== true) {
      bad.register += 1;
      add("unregistered", "high", [r.name], { line: r.line, sample: r.registeredRaw || "—" });
    }
    checks.register += 1;
    if (!r.regno || /^[—-]+$/.test(r.regno)) {
      bad.register += 1;
      if (registered === true) add("regno_missing", "med", [r.name], { line: r.line });
    } else if ((regnoSeen.get(r.regno) || 0) > 1) {
      bad.register += 1;
      add("regno_dup", "med", [r.name], { line: r.line, sample: r.regno });
    }

    /* 보존기간 */
    checks.retention += 1;
    if (!retention.known) {
      bad.retention += 1;
      add("retention_missing", "med", [r.name], { line: r.line, sample: r.retentionRaw || "—" });
    }

    /* 본문·첨부 */
    checks.attach += 1;
    if (attach === "unknown") {
      bad.attach += 1;
      add("attach_unknown", "low", [r.name], { line: r.line, sample: r.attachRaw || "—" });
    }
    checks.attach += 1;
    if (attach === "link") {
      bad.attach += 1;
      add("attach_link", "med", [r.name], { line: r.line });
    } else if (attach === "missing") {
      bad.attach += 1;
      add("attach_missing", "high", [r.name], { line: r.line });
    }

    /* 개인정보 */
    checks.privacy += 1;
    if (pii == null) {
      bad.privacy += 1;
      add("pii_unknown", "low", [r.name], { line: r.line, sample: r.piiRaw || "—" });
    }
    checks.privacy += 1;
    if (pii === true && registered !== true) {
      bad.privacy += 1;
      add("pii_unmanaged", "high", [r.name], { line: r.line });
    }

    /* 퇴직·인계 */
    checks.handover += 1;
    if (handover === "missing") {
      bad.handover += 1;
      add("handover_missing", "med", [r.name], { line: r.line });
    } else if (handover === "unknown") {
      bad.handover += 1;
      add("handover_unknown", "low", [r.name], { line: r.line, sample: r.handoverRaw || "—" });
    }

    /* 점검·보관 */
    checks.audit += 1;
    const stale = checkedMs == null || (todayMs - checkedMs) > 366 * 24 * 3600 * 1000;
    if (stale) {
      bad.audit += 1;
      add("check_stale", "med", [r.name], { line: r.line, sample: r.checkedRaw || "—" });
    }
    checks.audit += 1;
    if (storage !== "records") {
      bad.audit += 1;
      add("storage_outside", storage === "personal" || storage === "cloud" ? "med" : "low", [r.name], { line: r.line, sample: r.storageRaw || "—", kind: storage });
    }

    accounts.push({
      name: r.name,
      line: r.line,
      kind,
      kindRaw: r.kindRaw,
      capture,
      captureRaw: r.captureRaw,
      registered,
      registeredRaw: r.registeredRaw,
      regno: r.regno,
      retention: retention.label,
      retentionRaw: r.retentionRaw,
      attach,
      attachRaw: r.attachRaw,
      pii,
      piiRaw: r.piiRaw,
      handover,
      handoverRaw: r.handoverRaw,
      checked: checkedMs != null ? dayLabel(checkedMs) : "",
      storage,
      storageRaw: r.storageRaw,
      volume,
    });
  }

  if (!accounts.length) return { ok: false, error: "empty" };

  const axes = {};
  for (const a of AXES) axes[a.key] = pct(bad[a.key], checks[a.key], a.max);

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highNames = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records));
  const highSystems = new Set(accounts.filter((a) => highNames.has(a.name)).map((a) => a.name));
  const penalty = cut(40 * (highSystems.size / Math.max(accounts.length, 1)), 40);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  const tableRows = accounts.map((a) => {
    const local = findings.filter((f) => f.records.includes(a.name));
    const sev = local.some((f) => f.severity === "high") ? "high" : local.some((f) => f.severity === "med") ? "med" : local.length ? "low" : "";
    return { ...a, sev, findings: local.length };
  });

  const bars = [...tableRows].sort((a, b) => b.findings - a.findings || (b.volume || 0) - (a.volume || 0) || a.name.localeCompare(b.name));

  const stats = {
    accounts: accounts.length,
    office: accounts.filter((a) => a.kind === "office" || a.kind === "shared" || a.kind === "system").length,
    personal: accounts.filter((a) => a.kind === "personal").length,
    captured: accounts.filter((a) => a.capture === "auto").length,
    registered: accounts.filter((a) => a.registered === true).length,
    missing: accounts.filter((a) => a.capture !== "auto").length,
    pii: accounts.filter((a) => a.pii === true).length,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    highSystems: highSystems.size,
    rawScore,
    penalty,
    maxVolume: accounts.reduce((m, a) => Math.max(m, a.volume || 0), 0),
  };

  return {
    ok: true, score, grade, band, axes, findings, ruleDate: RULE_DATE, version: VERSION,
    stats, accounts: bars, rows: tableRows,
  };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "en") {
  const head = lang === "en"
    ? ["account", "kind", "capture", "registered", "register_no", "retention", "attachment", "personal_data", "handover", "checked", "storage", "messages", "verdict"]
    : ["계정", "유형", "수집", "등록", "등록번호", "보존기간", "첨부", "개인정보", "인계", "점검일", "보관", "통수", "판정"];
  const kindL = (k, l) => ({ office: l === "en" ? "office" : "업무", shared: l === "en" ? "shared" : "공용", system: l === "en" ? "system" : "시스템", personal: l === "en" ? "personal" : "개인", unknown: l === "en" ? "unknown" : "미상" }[k]);
  const capL = (c, l) => ({ auto: l === "en" ? "auto" : "자동", manual: l === "en" ? "manual" : "수동", none: l === "en" ? "none" : "미수집", unknown: l === "en" ? "unknown" : "미상" }[c]);
  const attL = (a, l) => ({ included: l === "en" ? "included" : "본문포함", link: l === "en" ? "link only" : "링크만", missing: l === "en" ? "missing" : "누락", none: l === "en" ? "no attachment" : "해당없음", unknown: l === "en" ? "unknown" : "미상" }[a]);
  const hoL = (h, l) => ({ done: l === "en" ? "done" : "인계", missing: l === "en" ? "missing" : "미인계", na: l === "en" ? "n/a" : "해당없음", unknown: l === "en" ? "unknown" : "미상" }[h]);
  const verdict = (sev, l) => (sev ? { high: l === "en" ? "fix" : "고침", med: l === "en" ? "check" : "확인", low: l === "en" ? "note" : "참고" }[sev] : (l === "en" ? "ok" : "정상"));
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = r.rows.map((x) => [
    x.name, kindL(x.kind, lang), capL(x.capture, lang), x.registered === true ? (lang === "en" ? "yes" : "등록") : (lang === "en" ? "no" : "미등록"),
    x.regno || "", x.retentionRaw || "", attL(x.attach, lang),
    x.pii == null ? "" : x.pii ? (lang === "en" ? "yes" : "포함") : (lang === "en" ? "no" : "없음"),
    hoL(x.handover, lang), x.checked || "", x.storageRaw || "", x.volume == null ? "" : x.volume, verdict(x.sev, lang),
  ]);
  return [head, ...rows].map((row) => row.map(esc).join(",")).join("\n") + "\n";
}
