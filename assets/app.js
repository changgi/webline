/*!
 * app.js — Webline 화면. 셈은 webline.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, VERSION, RULE_DATE } from "./webline.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `사이트 ${NF.format(s.stats.sites)}개 · 크롤러 수집 ${NF.format(s.stats.crawled)} · WARC ${NF.format(s.stats.warc)} · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 사이트·방식·포맷 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `신호 점수 합 ${d1(p)}`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 대장에 없는 사이트와 SNS 채널이 있는지 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    kind: { website: "웹사이트", blog: "블로그", sns: "SNS", portal: "포털", unknown: "미상" },
    status: { active: "운영", closing: "폐지·종료", unknown: "미상" },
    cadence: { yearly: "연 1회", semiannual: "반기", quarterly: "분기", monthly: "월", none: "없음", unknown: "미상" },
    method: { crawler: "크롤러", manual: "수동", none: "미수집", unknown: "미상" },
    coverage: { full: "전체", partial: "일부", home: "첫 페이지만", unknown: "미상" },
    format: { warc: "WARC", pdf: "PDF", image: "스크린샷", none: "없음", unknown: "미상" },
    replay: { ok: "가능", broken: "불가", unknown: "미확인" },
    code: {
      name_missing: { title: () => "사이트가 없습니다", text: (d) => `행 ${d.line}에 사이트 주소가 없습니다. 주소가 없으면 어느 화면을 수집했는지 남길 수 없습니다.` },
      kind_unknown: { title: () => "사이트 유형을 읽지 못했습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 웹사이트·블로그·SNS·포털 가운데 하나로 적어 주세요. 수집 주기와 범위를 가르는 첫 갈래입니다.` },
      status_unknown: { title: () => "존속 상태를 읽지 못했습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 운영·폐지예정 가운데 하나로 적어 주세요. 폐지가 정해진 사이트는 수집 순서가 다릅니다.` },
      cadence_missing: { title: () => "수집 주기가 없습니다", text: (d) => `행 ${d.line}에 수집 주기가 없거나 ‘없음’입니다. 연 1회 이상이 기준선이고, 폐지 예정 사이트는 폐지 약 3개월 전부터 잡아야 합니다.` },
      cadence_stale: { title: () => "1년 넘게 수집하지 않았습니다", text: (d) => `행 ${d.line}의 최근 수집이 “${d.sample}”입니다. 사이트는 그동안 여러 번 바뀌었고, 그 화면들은 이미 사라졌습니다.` },
      closing_not_captured: { title: () => "폐지되는데 한 번도 수집하지 않았습니다", text: (d) => `행 ${d.line}은 폐지·종료로 적혔지만 수집 기록이 없습니다. 문을 닫는 날 화면도 함께 사라집니다 — 지금 한 번 떠 두어야 합니다.` },
      method_none: { title: () => "수집하지 않는 사이트입니다", text: (d) => `행 ${d.line}: “${d.sample}”. 크롤러로도 손으로도 남기지 않으면 그 사이트는 기록이 아니라 운영 중인 화면일 뿐입니다.` },
      method_manual: { title: () => "수동 수집에 기대고 있습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 사람이 골라 저장하는 방식은 담당자가 바뀌는 달에 끊깁니다. 웹 수집 로봇으로 바꾸세요.` },
      coverage_home: { title: () => "첫 페이지만 남겼습니다", text: (d) => `행 ${d.line}은 첫 페이지, 곧 표지만 남겼습니다. 메뉴 뒤의 공고·민원·자료실이 그 사이트의 내용이고, 기록으로 남아야 하는 것도 그쪽입니다.` },
      coverage_partial: { title: () => "일부만 수집했습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 주요 페이지만 골랐다면 무엇을 뺐는지 목록으로 남기세요. 남기지 않으면 빠진 것도 알 수 없습니다.` },
      format_none: { title: () => "보존 포맷이 없습니다", text: (d) => `행 ${d.line}에 보존 형식이 없습니다. 화면을 파일로 남기지 않으면 다음 개편 때 그대로 사라집니다.` },
      format_weak: { title: () => "WARC가 아닙니다", text: (d) => `행 ${d.line}은 “${d.sample}”로 남겼습니다. PDF·스크린샷은 링크·스크립트·상호작용을 재현하지 못합니다. WARC(ISO 28500) 또는 K-WARC로 남기세요.` },
      replay_broken: { title: () => "캡처가 열리지 않습니다", text: (d) => `행 ${d.line}의 캡처는 재현이 불가능합니다. 파일이 있어도 열 수 없으면 없는 것과 같습니다 — 뷰어와 함께 검수하세요.` },
      replay_unknown: { title: () => "재현 여부를 확인하지 않았습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 수집한 뒤 한 번은 열어 봐야 합니다. 열리지 않는 캡처는 수집한 것으로 세지 않습니다.` },
      meta_none: { title: () => "메타데이터가 없습니다", text: (d) => `행 ${d.line}에 사이트·획득일자·기관·URL 같은 기술정보가 없습니다. 없으면 나중에 어느 시점의 어느 사이트인지 가릴 수 없습니다.` },
      meta_partial: { title: () => "메타데이터가 일부만 있습니다", text: (d) => `행 ${d.line}의 기술정보가 일부 비어 있습니다. 획득일자와 URL은 반드시 남기세요 — 나머지의 기준이 됩니다.` },
      storage_outside: { title: () => "기록시스템 밖에 보관합니다", text: (d) => `행 ${d.line}의 보관 위치가 “${d.sample}”입니다. 개인 PC·공유 드라이브는 접근이력과 무결성을 보장하지 못합니다.` },
      check_missing: { title: () => "수집 기록이 없습니다", text: (d) => `행 ${d.line}에 최근 수집일이 없습니다. 대장에 적힌 것과 실제 수집이 같은지 확인할 수 없습니다.` },
    },
    penaltyNote: (d) => `감점 −${d1(d.penalty)}점 · 높은 지적이 붙은 사이트 ${NF.format(d.highSites)}/${NF.format(d.sites)}곳`,
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 대장에 없는 사이트와 SNS 채널을 찾는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      scope: "사이트 목록에 블로그·SNS·부서 페이지를 먼저 더하세요. 홈페이지만 대장에 있으면 나머지는 처음부터 기록 밖입니다.",
      cadence: "폐지 예정 사이트부터 지금 한 번 수집하고, 연 1회 일정을 걸어 두세요. 개편은 일정을 묻지 않고 옵니다.",
      method: "손으로 저장하던 사이트를 웹 수집 로봇으로 옮기세요. 담당자가 바뀌는 달에 끊기는 것이 수동 수집의 성질입니다.",
      coverage: "첫 페이지가 아니라 URL 이하 전체를 일괄 수집하세요. 빠뜨린 범위는 목록으로 남기세요.",
      format: "WARC(ISO 28500) 또는 K-WARC로 남기세요. PDF·스크린샷은 링크와 스크립트를 재현하지 못합니다.",
      replay: "수집한 캡처를 뷰어로 열어 확인하세요. 열리지 않는 캡처는 수집한 것으로 세지 않습니다.",
      metadata: "획득일자·사이트 URL·기관·수집자를 남기세요. 메타데이터가 없으면 어느 시점의 화면인지 가릴 수 없습니다.",
      audit: "보관 위치를 기관 기록시스템이나 영구기록물관리기관으로 모으고, 수집일과 대장을 맞대세요.",
    },
    mapNote: (n) => `${NF.format(n)}곳`,
    chainNote: (n) => `${NF.format(n)}건`,
    chainHint: (n) => (n ? `${NF.format(n)}개 사이트 행을 보여 줍니다. ‘고침’은 그 행에 높은 지적이 있다는 뜻입니다.` : "—"),
    verdict: { ok: "정상", high: "고침", med: "확인", low: "참고" },
    band: {
      ready: "사이트가 기록으로 남는 대장 — 남은 것은 대장에 없는 채널 확인",
      partial: "손볼 자리가 있는 대장 — 폐지 예정과 수동 수집부터",
      poor: "기록이 비어 있는 대장 — 수집하지 않는 사이트와 첫 페이지 캡처부터",
    },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      const top = r.sites[0];
      return [
        `사이트 ${NF.format(r.stats.sites)}곳을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
        `크롤러로 수집하는 사이트는 ${NF.format(r.stats.crawled)}곳, WARC로 남긴 사이트는 ${NF.format(r.stats.warc)}곳이고, 수집하지 않는 사이트가 ${NF.format(r.stats.uncrawled)}곳입니다. 지적이 가장 많은 사이트는 ${top ? `${top.name}(${NF.format(top.findings)}건)` : "없음"}입니다.`,
        `지적은 모두 ${NF.format(r.findings.length)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})입니다. 신호 점수 합 ${d1(r.stats.rawScore)}점에서 높은 지적이 붙은 사이트 ${NF.format(r.stats.highSites)}곳의 비율만큼 ${d1(r.stats.penalty)}점을 빼 최종 ${r.score.toFixed(1)} ${r.grade}입니다.`,
        lost.length ? `가장 많이 잃은 신호는 ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).ko} ${d1(x.lost)}점`).join(" · ")}입니다.` : "잃은 신호가 없습니다.",
        "이 도구는 대장에 적힌 값만 봅니다. 사이트 내용의 진위, 크롤러가 실제로 도는지, WARC 파일의 무결성은 확인하지 못합니다. 기준은 「공공기록물 관리에 관한 법률」 시행령 제2조 제10호(웹기록물의 정의)와 제46조의2(영구기록물관리기관의 웹기록물 수집·관리), 국가기록원의 웹기록물 수집 실무 기준(크롤러·URL 이하 일괄·연 1회 이상·WARC/K-WARC)입니다.",
      ].filter(Boolean);
    },
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.sites)} sites · ${NF.format(s.stats.crawled)} crawled · ${NF.format(s.stats.warc)} WARC · rules ${s.ruleDate}`,
    empty: "Waiting for a register.",
    noDoc: "No register to judge.",
    badHeader: "No site, method and format column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `signal total ${d1(p)}`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking whether the real estate holds sites and channels missing from this register.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    kind: { website: "Website", blog: "Blog", sns: "Social", portal: "Portal", unknown: "Unknown" },
    status: { active: "Live", closing: "Closing", unknown: "Unknown" },
    cadence: { yearly: "Annual", semiannual: "Half-yearly", quarterly: "Quarterly", monthly: "Monthly", none: "None", unknown: "Unknown" },
    method: { crawler: "Crawler", manual: "Manual", none: "Not captured", unknown: "Unknown" },
    coverage: { full: "Whole site", partial: "Partial", home: "Home page only", unknown: "Unknown" },
    format: { warc: "WARC", pdf: "PDF", image: "Screenshot", none: "None", unknown: "Unknown" },
    replay: { ok: "Plays", broken: "Broken", unknown: "Unknown" },
    code: {
      name_missing: { title: () => "No site", text: (d) => `Line ${d.line} has no site address. Without an address there is no way to record which screen was captured.` },
      kind_unknown: { title: () => "The site type cannot be read", text: (d) => `Line ${d.line}: “${d.sample}”. Write website, blog, social or portal. It is the first branch that sets cadence and coverage.` },
      status_unknown: { title: () => "The live status cannot be read", text: (d) => `Line ${d.line}: “${d.sample}”. Write live or closing. A site set to close is captured in a different order.` },
      cadence_missing: { title: () => "No capture cadence", text: (d) => `Line ${d.line} has no cadence, or says none. Annual is the baseline, and a closing site must be captured from about three months before it closes.` },
      cadence_stale: { title: () => "Not captured in over a year", text: (d) => `The last capture on line ${d.line} was “${d.sample}”. The site changed many times since, and those screens are already gone.` },
      closing_not_captured: { title: () => "Closing without a single capture", text: (d) => `Line ${d.line} is marked closing or retired but has no capture. The screen disappears on the day the door closes — capture it once now.` },
      method_none: { title: () => "The site is not captured", text: (d) => `Line ${d.line}: “${d.sample}”. Neither a crawler nor a person keeps it, so it is a live screen, not a record.` },
      method_manual: { title: () => "It relies on manual capture", text: (d) => `Line ${d.line}: “${d.sample}”. A person choosing what to save breaks in the month that person changes. Move to a web crawler.` },
      coverage_home: { title: () => "Only the home page was kept", text: (d) => `Line ${d.line} kept the first page — the cover. The notices, services and archives behind the menu are the site's content, and the part that has to survive.` },
      coverage_partial: { title: () => "Only part of the site was captured", text: (d) => `Line ${d.line}: “${d.sample}”. If only key pages were chosen, record what was left out. Without that list, the gap cannot be known.` },
      format_none: { title: () => "No preservation format", text: (d) => `Line ${d.line} has no preservation format. Without a file, the screen disappears at the next redesign.` },
      format_weak: { title: () => "Not WARC", text: (d) => `Line ${d.line} was kept as “${d.sample}”. PDF and screenshots cannot replay links, scripts or interaction. Keep WARC (ISO 28500) or K-WARC.` },
      replay_broken: { title: () => "The capture does not open", text: (d) => `The capture on line ${d.line} cannot be replayed. A file that will not open is the same as no file — check it with a viewer.` },
      replay_unknown: { title: () => "Replay was never checked", text: (d) => `Line ${d.line}: “${d.sample}”. Open it once after capture. A capture that does not play is not counted as captured.` },
      meta_none: { title: () => "No metadata", text: (d) => `Line ${d.line} has no site, capture date, institution or URL. Without it, no one can tell which site at which moment this is.` },
      meta_partial: { title: () => "Metadata is only partial", text: (d) => `Line ${d.line} is missing some technical details. Capture date and URL must always be kept — they anchor the rest.` },
      storage_outside: { title: () => "Stored outside the records system", text: (d) => `Line ${d.line} is stored at “${d.sample}”. A local PC or a shared drive cannot guarantee access history and integrity.` },
      check_missing: { title: () => "No capture on record", text: (d) => `Line ${d.line} has no last capture date. There is no way to check that the register matches what was captured.` },
    },
    penaltyNote: (d) => `−${d1(d.penalty)} pts · ${NF.format(d.highSites)} of ${NF.format(d.sites)} sites carry a high finding`,
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is finding the sites and channels missing from the register.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      scope: "Add blogs, social channels and department pages to the list first. With only the home page on the register, the rest were outside the record from the start.",
      cadence: "Capture closing sites once now and set an annual schedule. Redesigns do not ask for your calendar.",
      method: "Move hand-saved sites to a web crawler. Breaking in the month the officer changes is what manual capture does.",
      coverage: "Capture the whole URL tree, not the home page. Record any scope left out.",
      format: "Keep WARC (ISO 28500) or K-WARC. PDF and screenshots cannot replay links and scripts.",
      replay: "Open the capture in a viewer and check it. A capture that does not play is not counted as captured.",
      metadata: "Keep capture date, site URL, institution and capturer. Without metadata, the moment cannot be identified.",
      audit: "Gather storage into the agency records system or the permanent archive, and reconcile capture dates with the register.",
    },
    mapNote: (n) => `${NF.format(n)} sites`,
    chainNote: (n) => `${NF.format(n)} rows`,
    chainHint: (n) => (n ? `${NF.format(n)} site rows shown. “Fix” means that row carries a high finding.` : "—"),
    verdict: { ok: "ok", high: "fix", med: "check", low: "note" },
    band: {
      ready: "A register where sites survive as records — what remains is finding channels not on it",
      partial: "A register with places to fix — closing sites and manual capture first",
      poor: "A register with gaps — uncaptured sites and home-page captures first",
    },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      const top = r.sites[0];
      return [
        `${NF.format(r.stats.sites)} sites were judged on eight signals, rules ${r.ruleDate}.`,
        `Of these, ${NF.format(r.stats.crawled)} are captured by crawler, ${NF.format(r.stats.warc)} are kept as WARC, and ${NF.format(r.stats.uncrawled)} are not captured at all. The site with most findings is ${top ? `${top.name} (${NF.format(top.findings)})` : "none"}.`,
        `${NF.format(r.findings.length)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low). From a signal total of ${d1(r.stats.rawScore)}, ${d1(r.stats.penalty)} points were deducted for the share of sites with a high finding, leaving ${r.score.toFixed(1)} ${r.grade}.`,
        lost.length ? `The signals that lost the most are ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).en} ${d1(x.lost)} pts`).join(" · ")}.` : "No signal lost points.",
        "This tool sees only the values written in the register. It cannot judge the truth of the content, whether a crawler actually runs, or the integrity of a WARC file. The rules follow Article 2(10) of the Enforcement Decree of the Public Records Act (definition of web records) and Article 46-2 (collection and management of web records by the permanent archive), with the National Archives' practice of crawler capture, whole-URL collection, at least annual cadence and WARC/K-WARC.",
      ].filter(Boolean);
    },
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-accounts", "#k-office", "#k-captured", "#k-missing"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#fix-cards", "#fix-list", "#report-body", "#record-chart"]) $(id).innerHTML = "";
  $("#chain-table tbody").innerHTML = "";
  for (const id of ["#map-note", "#chain-note", "#chain-hint"]) $(id).textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#axes-note").textContent = t.axesNote(r.stats.rawScore);
  $("#penalty-note").textContent = t.penaltyNote(r.stats);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderAccounts(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  return { title: c.title(f.data || {}), text: c.text(f.data || {}) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "findings__empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.records && f.records.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      const list2 = f.records.slice(0, 3).join(", ");
      where.textContent = `${list2}${f.records.length > 3 ? ` +${f.records.length - 3}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

const fmtCount = (n) => (n == null ? "—" : NF.format(n));

function renderAccounts(r) {
  const box = $("#record-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.sites.length);
  const max = Math.max(10, ...r.sites.map((p) => p.pages || 0));
  for (const p of r.sites) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = p.sev === "high" ? "tight" : p.sev === "med" ? "watch" : "ok";
    el.title = `${p.name} · ${fmtCount(p.pages)}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = p.name;
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    const ratio = p.pages ? Math.log10(p.pages) / Math.log10(max) : 0.04;
    fill.style.width = `${Math.max(2, Math.min(100, ratio * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = `${p.sev ? t.verdict[p.sev] : t.verdict.ok} · ${p.findings}`;
    el.append(name, track, val);
    box.appendChild(el);
  }

  $("#k-accounts").textContent = NF.format(r.stats.sites);
  $("#k-office").textContent = NF.format(r.stats.active);
  $("#k-captured").textContent = NF.format(r.stats.crawled);
  $("#k-missing").textContent = NF.format(r.stats.uncrawled);

  const tb = $("#chain-table tbody");
  tb.innerHTML = "";
  $("#chain-note").textContent = t.chainNote(r.rows.length);
  $("#chain-hint").textContent = t.chainHint(r.rows.length);
  for (const d of r.rows) {
    const cells = [
      [d.name, "name"],
      [t.kind[d.kind] || "—", d.kind === "unknown" ? "bad" : ""],
      [t.status[d.status] || "—", d.status === "closing" ? "bad" : ""],
      [t.cadence[d.cadence] || "—", d.cadence === "none" || d.cadence === "unknown" ? "bad" : ""],
      [t.format[d.format] || "—", d.format === "none" || d.format === "unknown" ? "bad" : ""],
      [t.replay[d.replay] || "—", d.replay === "broken" ? "bad" : ""],
      [d.sev ? t.verdict[d.sev] : t.verdict.ok, d.sev === "high" ? "bad" : d.sev ? "" : "ok"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      if (cls === "name") td.className = "name";
      else if (cls === "bad") td.dataset.k = "bad";
      else if (cls === "ok") td.dataset.k = "ok";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = EN ? "Copied." : "복사했습니다.";
  } catch (e) {
    statusEl.textContent = EN ? "Could not copy. Select the text and copy it yourself." : "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.";
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Web records check — Webline" : "웹기록물 수집 판정 — Webline"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("webline-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("webline-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
