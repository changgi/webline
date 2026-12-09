/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Register",
"02 — 판정": "02 — Verdict",
"03 — 사이트": "03 — Sites",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 기준": "06 — Rules",
"12개 사이트 · 지적 45건": "12 sites · 45 findings",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT License",
"Markdown 저장": "Save Markdown",
"Webline 홈": "Webline home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「공공기록물 관리에 관한 법률」 시행령 제2조 제10호는 웹기록물을 공공기관이 운영·활용하는 웹사이트·블로그·SNS 등 웹을 기반으로 생산된 기록정보 자료와 웹사이트 운영·구축 관리정보로 정의합니다. 시행령 제46조의2는 영구기록물관리기관이 공공기관과 협의해 웹기록물을 수집하고, 기술적 보호조치 해제 협조를 요청하며, 중복·손상으로 재현할 수 없을 때만 평가심의회를 거쳐 폐기하도록 정합니다. 그래서 이 도구는 사이트·블로그·SNS를 같은 대장에 올리고, 수집하지 않는 사이트를 높은 지적으로 봅니다.": "Article 2(10) of the Enforcement Decree of the Public Records Management Act defines a web record as the record information produced on the web — websites, blogs and social channels a public institution runs — together with the management information of building and operating the site. Article 46-2 lets the permanent archive collect web records in consultation with the institution, request release of technical protection measures, and discard them only after the appraisal council when they are duplicated or cannot be replayed. This tool therefore puts websites, blogs and social channels on one register and treats an uncaptured site as a high finding.",
"공공 웹기록물 대장": "Public web records register",
"공공 웹기록물 대장을 대상 파악·수집 주기·수집 방식·수집 범위·보존 포맷·재현 환경·메타데이터·검수와 보관의 여덟 신호로 판정하고, 기록으로 남지 않는 사이트를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a public web records register on eight signals — scope, cadence, capture method, coverage, preservation format, replay, metadata, and review with storage — and points out the site that never became a record, by row. The register is neither stored nor sent anywhere.",
"공공 웹사이트 대장을 그대로 넣으면 사이트마다 여덟 신호 — 대상 파악, 수집 주기, 수집 방식, 수집 범위, 보존 포맷, 재현 환경, 메타데이터, 검수와 보관 — 를 견주어 첫 페이지만 찍은 사이트, 폐지 전에 잡지 못한 사이트, WARC가 아닌 PDF만 남은 사이트, 열리지 않는 캡처를 행 번호로 짚습니다. 웹사이트·블로그·SNS도 공공기관이 운영하는 한 기록정보 자료이고, 고칠 때마다 이전 화면은 사라집니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a public website register as it is: for each site eight signals — scope, capture cadence, capture method, coverage, preservation format, replay, metadata, and review with storage — are compared, and sites kept only as a home page, sites lost before closure, sites left as PDF instead of WARC and captures that will not open are pointed out by row. Websites, blogs and social channels run by a public institution are records too, and every redesign erases the screen before it. The register is neither stored nor sent.",
"국가기록원은 웹 수집 로봇으로 URL 주소 이하를 일괄 수집하고, 보존 형식으로 웹 기록물 보존포맷 국제표준(ISO 28500)인 WARC에 메타데이터를 더한 K-WARC를 씁니다. 첫 페이지만 찍은 스크린샷은 표지일 뿐이고, PDF는 링크와 스크립트와 상호작용을 재현하지 못합니다. 그래서 수집 범위·보존 포맷·재현 환경을 각각의 신호로 세고, WARC가 아니거나 재현되지 않으면 그 사실을 남깁니다.": "The National Archives captures everything under the site's URL with a web crawler and keeps it as WARC — the ISO 28500 standard for web archives — with added metadata, in the K-WARC form. A screenshot of the home page is only the cover, and a PDF cannot replay links, scripts or interaction. This tool therefore counts coverage, preservation format and replay as separate signals, and records it when the format is not WARC or the capture will not play.",
"기록으로 남는가": "kept as a record",
"기준": "Rules",
"낮음": "Low",
"내 대장 넣기": "Try my own register",
"높은 지적": "high findings",
"높음": "High",
"대장": "Register",
"대장 넣기로 바로 가기": "Skip to the register",
"대장 열": "register columns",
"대장 파일 고르기": "Choose a register file",
"막대 하나가 사이트 한 곳이고, 길이는 그 사이트에서 수집한 페이지 수입니다(로그 눈금). 지적이 많은 사이트일수록 위에 섭니다. 표는 사이트마다 유형·상태·주기·포맷·재현과 그 행의 판정을 보여 줍니다 — ‘고침’이 붙은 사이트는 지금 기록으로 남아 있지 않다는 뜻입니다.": "Each bar is one site and its length is the number of pages captured from it (log scale). A site with more findings rises higher. The table shows, for every site, its type, status, cadence, format and replay with that row's verdict — “fix” means the site is not kept as a record today.",
"만든 사람": "Made by",
"머리글 예 — 사이트, 유형, 상태, 주기, 방식, 범위, 포맷, 재현, 메타, 최근수집, 보관, 페이지수. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다. 유형은 웹사이트·블로그·SNS·포털, 상태는 운영·폐지예정, 주기는 연1회·반기·분기, 방식은 크롤러·수동·미수집, 범위는 전체·일부·첫페이지만, 포맷은 WARC·PDF·스크린샷, 재현은 가능·불가·미확인 가운데 하나로 적으면 됩니다.": "Header example — site, kind, status, cadence, method, coverage, format, replay, metadata, last capture, storage, pages. Column names may differ slightly; absent columns are skipped. Write kind as website, blog, social or portal; status as live or closing; cadence as annual, half-yearly or quarterly; method as crawler, manual or not captured; coverage as whole site, partial or home page only; format as WARC, PDF or screenshot; replay as plays, broken or unknown.",
"머리글 한 줄과 사이트 한 건마다 한 줄이면 됩니다. 쉼표·탭·엑셀에서 복사한 표를 모두 받습니다. 사이트의 실제 내용이나 개인정보는 넣을 필요가 없고, 넣지 않는 것이 맞습니다 — 이 도구는 수집과 보존의 상태만 봅니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per site is enough. Commas, tabs and a table copied from a spreadsheet all work. The site's content and personal data need not be entered, and should not be — this tool sees only how capture and preservation are managed. The register is read in the browser only.",
"메타데이터": "Metadata",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(사이트 수, 크롤러로 수집하는 사이트 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 대장을 대신 고치지 않고, 기록관 운영 점검·감사·정보화 사업 심의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions behind its number — how many sites, how many captured by crawler, which rules and on what basis. This report does not fix the register; it leaves only the grounds for a records office review, an audit or an IT project appraisal.",
"미수집": "not captured",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "version",
"보고서": "Report",
"보존 포맷": "Preservation format",
"보통": "Medium",
"보통 지적": "medium findings",
"비우기": "Clear",
"사용 안내": "How to use",
"사이트": "Sites",
"사이트별 대장": "Register by site",
"사이트별 페이지 수와 지적": "Pages and findings by site",
"상태": "Status",
"수집 안 함": "not captured",
"수집 주기": "Cadence",
"숫자에 조건을 붙여": "Numbers with their conditions",
"시장 SNS": "Mayor social channel",
"신호별 점수는 사이트와 항목마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 사이트의 비율만큼 감점을 적용합니다 — 한 사이트라도 기록 밖에 있다면 나머지가 좋아도 그 대장을 근거로 삼을 수 없기 때문입니다. 수집은 출발점일 뿐입니다. WARC로 남지 않으면 링크와 스크립트가 사라지고, 재현되지 않으면 파일이 있어도 열 수 없습니다.": "Each signal score sums the pass rate across sites and items. A deduction is then applied for the share of sites carrying a high finding — a register with even one site outside the record cannot be relied on just because the rest look good. Capture is only the starting point. Without WARC the links and scripts are lost, and without replay a file can be there and still not open.",
"심각도 필터": "Severity filter",
"어느 사이트가 기록 밖에 있나": "Which site sits outside the record",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"운영 중": "live",
"웹기록물 대장을 그대로 넣으세요": "Paste the web records register as it is",
"웹기록물 수집 점수": "Web records capture score",
"웹기록물 수집·재현 판정": "Web records capture check",
"웹사이트도 기록물이다": "A website is a record too",
"유형": "Type",
"이 대장은 사이트가 기록으로 남는다고 말할 수 있는가": "Can this register say the site survives as a record",
"이 도구는 대장에 적힌 값만 봅니다. 사이트에 실린 내용의 진위, 실제 크롤러가 도는지, WARC 파일이 온전한지는 확인하지 못합니다. 수집 대상과 주기의 구체적인 범위는 기관의 기록관리 기준과 국가기록원 안내를 먼저 따르세요. 이 도구는 판정 보조이며 법률 자문이 아닙니다.": "This tool sees only the values written in the register. It cannot judge the truth of the content, whether a crawler actually runs, or whether a WARC file is intact. For the precise scope and cadence, follow your institution's records rules and the National Archives guidance first. This tool assists a judgement; it is not legal advice.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the register in your browser. Turn JavaScript on.",
"이 웹사이트는": "Was this website",
"이번에 바꿀 세 가지": "Three things to change now",
"인쇄 · PDF": "Print · PDF",
"일부·오래됨": "partial · stale",
"재현": "Replay",
"재현 불가": "broken replay",
"재현 환경": "Replay",
"전송": "sent",
"전체": "All",
"점수를 가장 많이 잃은 신호부터 정합니다. 새 수집 도구를 사는 일보다 먼저, 폐지 예정 사이트와 손으로 관리하던 SNS를 목록에 올리고 지금 화면을 WARC로 한 번 떠 두는 것이 순서입니다 — 그 목록이 없으면 예산도 일정도 잡히지 않습니다. 고친 뒤 같은 대장을 다시 넣어 점수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. Before buying a new capture tool, put closing sites and hand-managed social channels on the list and take one WARC capture of the screen as it is — without that list, neither budget nor schedule follows. After fixing, put the same register back in and record how the score moved.",
"주기": "Cadence",
"주요 섹션": "Main sections",
"중앙행정기관 사이트는 수집 통보 후 연 1회 이상, 폐지(한시)기관 사이트는 폐지 약 3개월 전부터 한 번 이상 수집하는 것이 국가기록원의 실무 기준입니다. 사이트는 고칠수록 이전 화면이 지워지므로, 폐지가 정해진 뒤에 시작하면 이미 늦습니다. 메타데이터(사이트·획득일자·기관·URL)가 없으면 나중에 어느 시점의 화면인지 가릴 수 없고, 보관 위치가 개인 PC나 공유 드라이브면 접근이력과 무결성을 보장하지 못합니다.": "Under the National Archives' practice, a central government site is captured at least once a year after the capture notice, and a site of an institution being closed at least once from about three months before closure. Every redesign erases the screen before it, so starting after closure is already late. Without metadata — site, capture date, institution, URL — nobody can tell which moment a capture belongs to, and a local PC or shared drive as storage cannot guarantee access history or integrity.",
"지적 45건": "45 findings",
"지적 없음 또는 낮음": "no finding or low",
"찍은 화면은 사이트가 아니다": "A screenshot is not the site",
"첫 페이지만": "home page only",
"크롤러 수집": "crawled",
"판정": "Verdict",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"폐지가 수집 시점을 정한다": "Closure sets the capture date",
"포맷": "Format",
"표본 · 한빛시청 2026년 웹기록물 대장": "Sample · Hanbit City Hall, 2026 web records register",
"표본 — 갖춘 대장": "Sample — a complete register",
"표본 — 기록 밖의 웹사이트": "Sample — websites outside the record",
"표본 사이트": "sample sites",
"표본 웹기록물 대장의 판정 요약": "Verdict summary of the sample web records register",
"할 일": "To do",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Webline — was this website kept as a record";
  var META_EN = {"og:locale": "en_US", "og:title": "Was this website kept as a record", "og:description": "Paste a public website register and Webline judges cadence, method, coverage, preservation format, replay, metadata and storage — with home-page-only captures, closing sites and broken replays pointed out by row. The register is never sent.", "twitter:title": "Webline — was this website kept as a record", "twitter:description": "Home-page only screenshots, PDF instead of WARC, sites lost before closure, captures that will not replay — by site.", "description": "Judge a public website register on scope, capture cadence, method, coverage, preservation format, replay, metadata and storage, and see which site never became a record, by row. The register never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
