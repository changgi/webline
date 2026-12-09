#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Webline 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Webline — was this website kept as a record",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Was this website kept as a record",
        "og:description": "Paste a public website register and Webline judges cadence, method, coverage, preservation format, replay, metadata and storage — with home-page-only captures, closing sites and broken replays pointed out by row. The register is never sent.",
        "twitter:title": "Webline — was this website kept as a record",
        "twitter:description": "Home-page only screenshots, PDF instead of WARC, sites lost before closure, captures that will not replay — by site.",
        "description": "Judge a public website register on scope, capture cadence, method, coverage, preservation format, replay, metadata and storage, and see which site never became a record, by row. The register never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Webline 홈": "Webline home",
    "웹기록물 수집·재현 판정": "Web records capture check",
    "주요 섹션": "Main sections",
    "대장": "Register",
    "판정": "Verdict",
    "사이트": "Sites",
    "할 일": "To do",
    "보고서": "Report",
    "기준": "Rules",
    "대장 넣기로 바로 가기": "Skip to the register",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 웹사이트는": "Was this website",
    "기록으로 남는가": "kept as a record",
    "공공 웹사이트 대장을 그대로 넣으면 사이트마다 여덟 신호 — 대상 파악, 수집 주기, 수집 방식, 수집 범위, 보존 포맷, 재현 환경, 메타데이터, 검수와 보관 — 를 견주어 첫 페이지만 찍은 사이트, 폐지 전에 잡지 못한 사이트, WARC가 아닌 PDF만 남은 사이트, 열리지 않는 캡처를 행 번호로 짚습니다. 웹사이트·블로그·SNS도 공공기관이 운영하는 한 기록정보 자료이고, 고칠 때마다 이전 화면은 사라집니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a public website register as it is: for each site eight signals — scope, capture cadence, capture method, coverage, preservation format, replay, metadata, and review with storage — are compared, and sites kept only as a home page, sites lost before closure, sites left as PDF instead of WARC and captures that will not open are pointed out by row. Websites, blogs and social channels run by a public institution are records too, and every redesign erases the screen before it. The register is neither stored nor sent.",
    "바로 판정하기": "Judge the sample",
    "내 대장 넣기": "Try my own register",
    "판정 기준": "Verdict rules",
    "판정 신호": "decision signals",
    "대장 열": "register columns",
    "표본 사이트": "sample sites",
    "전송": "sent",
    "표본 · 한빛시청 2026년 웹기록물 대장": "Sample · Hanbit City Hall, 2026 web records register",
    "12개 사이트 · 지적 45건": "12 sites · 45 findings",
    "지적 45건": "45 findings",
    "수집 주기": "Cadence",
    "보존 포맷": "Preservation format",
    "재현 환경": "Replay",
    "메타데이터": "Metadata",
    "일부·오래됨": "partial · stale",
    "시장 SNS": "Mayor social channel",
    "미수집": "not captured",
    "첫 페이지만": "home page only",
    "높은 지적": "high findings",
    "재현 불가": "broken replay",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Register",
    "웹기록물 대장을 그대로 넣으세요": "Paste the web records register as it is",
    "머리글 한 줄과 사이트 한 건마다 한 줄이면 됩니다. 쉼표·탭·엑셀에서 복사한 표를 모두 받습니다. 사이트의 실제 내용이나 개인정보는 넣을 필요가 없고, 넣지 않는 것이 맞습니다 — 이 도구는 수집과 보존의 상태만 봅니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per site is enough. Commas, tabs and a table copied from a spreadsheet all work. The site's content and personal data need not be entered, and should not be — this tool sees only how capture and preservation are managed. The register is read in the browser only.",
    "공공 웹기록물 대장": "Public web records register",
    "대장 파일 고르기": "Choose a register file",
    "표본 — 기록 밖의 웹사이트": "Sample — websites outside the record",
    "표본 — 갖춘 대장": "Sample — a complete register",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 사이트, 유형, 상태, 주기, 방식, 범위, 포맷, 재현, 메타, 최근수집, 보관, 페이지수. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다. 유형은 웹사이트·블로그·SNS·포털, 상태는 운영·폐지예정, 주기는 연1회·반기·분기, 방식은 크롤러·수동·미수집, 범위는 전체·일부·첫페이지만, 포맷은 WARC·PDF·스크린샷, 재현은 가능·불가·미확인 가운데 하나로 적으면 됩니다.": "Header example — site, kind, status, cadence, method, coverage, format, replay, metadata, last capture, storage, pages. Column names may differ slightly; absent columns are skipped. Write kind as website, blog, social or portal; status as live or closing; cadence as annual, half-yearly or quarterly; method as crawler, manual or not captured; coverage as whole site, partial or home page only; format as WARC, PDF or screenshot; replay as plays, broken or unknown.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 대장은 사이트가 기록으로 남는다고 말할 수 있는가": "Can this register say the site survives as a record",
    "신호별 점수는 사이트와 항목마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 사이트의 비율만큼 감점을 적용합니다 — 한 사이트라도 기록 밖에 있다면 나머지가 좋아도 그 대장을 근거로 삼을 수 없기 때문입니다. 수집은 출발점일 뿐입니다. WARC로 남지 않으면 링크와 스크립트가 사라지고, 재현되지 않으면 파일이 있어도 열 수 없습니다.": "Each signal score sums the pass rate across sites and items. A deduction is then applied for the share of sites carrying a high finding — a register with even one site outside the record cannot be relied on just because the rest look good. Capture is only the starting point. Without WARC the links and scripts are lost, and without replay a file can be there and still not open.",
    "웹기록물 수집 점수": "Web records capture score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    # ── 03 사이트 ────────────────────────────────────────────────
    "03 — 사이트": "03 — Sites",
    "어느 사이트가 기록 밖에 있나": "Which site sits outside the record",
    "막대 하나가 사이트 한 곳이고, 길이는 그 사이트에서 수집한 페이지 수입니다(로그 눈금). 지적이 많은 사이트일수록 위에 섭니다. 표는 사이트마다 유형·상태·주기·포맷·재현과 그 행의 판정을 보여 줍니다 — ‘고침’이 붙은 사이트는 지금 기록으로 남아 있지 않다는 뜻입니다.": "Each bar is one site and its length is the number of pages captured from it (log scale). A site with more findings rises higher. The table shows, for every site, its type, status, cadence, format and replay with that row's verdict — “fix” means the site is not kept as a record today.",
    "운영 중": "live",
    "크롤러 수집": "crawled",
    "수집 안 함": "not captured",
    "사이트별 페이지 수와 지적": "Pages and findings by site",
    "지적 없음 또는 낮음": "no finding or low",
    "보통 지적": "medium findings",
    "사이트별 대장": "Register by site",
    "유형": "Type",
    "상태": "Status",
    "주기": "Cadence",
    "포맷": "Format",
    "재현": "Replay",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 바꿀 세 가지": "Three things to change now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 새 수집 도구를 사는 일보다 먼저, 폐지 예정 사이트와 손으로 관리하던 SNS를 목록에 올리고 지금 화면을 WARC로 한 번 떠 두는 것이 순서입니다 — 그 목록이 없으면 예산도 일정도 잡히지 않습니다. 고친 뒤 같은 대장을 다시 넣어 점수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. Before buying a new capture tool, put closing sites and hand-managed social channels on the list and take one WARC capture of the screen as it is — without that list, neither budget nor schedule follows. After fixing, put the same register back in and record how the score moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Numbers with their conditions",
    "문장마다 그 숫자가 나온 조건(사이트 수, 크롤러로 수집하는 사이트 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 대장을 대신 고치지 않고, 기록관 운영 점검·감사·정보화 사업 심의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions behind its number — how many sites, how many captured by crawler, which rules and on what basis. This report does not fix the register; it leaves only the grounds for a records office review, an audit or an IT project appraisal.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 기준 ──────────────────────────────────────────────────
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "웹사이트도 기록물이다": "A website is a record too",
    "「공공기록물 관리에 관한 법률」 시행령 제2조 제10호는 웹기록물을 공공기관이 운영·활용하는 웹사이트·블로그·SNS 등 웹을 기반으로 생산된 기록정보 자료와 웹사이트 운영·구축 관리정보로 정의합니다. 시행령 제46조의2는 영구기록물관리기관이 공공기관과 협의해 웹기록물을 수집하고, 기술적 보호조치 해제 협조를 요청하며, 중복·손상으로 재현할 수 없을 때만 평가심의회를 거쳐 폐기하도록 정합니다. 그래서 이 도구는 사이트·블로그·SNS를 같은 대장에 올리고, 수집하지 않는 사이트를 높은 지적으로 봅니다.": "Article 2(10) of the Enforcement Decree of the Public Records Management Act defines a web record as the record information produced on the web — websites, blogs and social channels a public institution runs — together with the management information of building and operating the site. Article 46-2 lets the permanent archive collect web records in consultation with the institution, request release of technical protection measures, and discard them only after the appraisal council when they are duplicated or cannot be replayed. This tool therefore puts websites, blogs and social channels on one register and treats an uncaptured site as a high finding.",
    "찍은 화면은 사이트가 아니다": "A screenshot is not the site",
    "국가기록원은 웹 수집 로봇으로 URL 주소 이하를 일괄 수집하고, 보존 형식으로 웹 기록물 보존포맷 국제표준(ISO 28500)인 WARC에 메타데이터를 더한 K-WARC를 씁니다. 첫 페이지만 찍은 스크린샷은 표지일 뿐이고, PDF는 링크와 스크립트와 상호작용을 재현하지 못합니다. 그래서 수집 범위·보존 포맷·재현 환경을 각각의 신호로 세고, WARC가 아니거나 재현되지 않으면 그 사실을 남깁니다.": "The National Archives captures everything under the site's URL with a web crawler and keeps it as WARC — the ISO 28500 standard for web archives — with added metadata, in the K-WARC form. A screenshot of the home page is only the cover, and a PDF cannot replay links, scripts or interaction. This tool therefore counts coverage, preservation format and replay as separate signals, and records it when the format is not WARC or the capture will not play.",
    "폐지가 수집 시점을 정한다": "Closure sets the capture date",
    "중앙행정기관 사이트는 수집 통보 후 연 1회 이상, 폐지(한시)기관 사이트는 폐지 약 3개월 전부터 한 번 이상 수집하는 것이 국가기록원의 실무 기준입니다. 사이트는 고칠수록 이전 화면이 지워지므로, 폐지가 정해진 뒤에 시작하면 이미 늦습니다. 메타데이터(사이트·획득일자·기관·URL)가 없으면 나중에 어느 시점의 화면인지 가릴 수 없고, 보관 위치가 개인 PC나 공유 드라이브면 접근이력과 무결성을 보장하지 못합니다.": "Under the National Archives' practice, a central government site is captured at least once a year after the capture notice, and a site of an institution being closed at least once from about three months before closure. Every redesign erases the screen before it, so starting after closure is already late. Without metadata — site, capture date, institution, URL — nobody can tell which moment a capture belongs to, and a local PC or shared drive as storage cannot guarantee access history or integrity.",
    "이 도구는 대장에 적힌 값만 봅니다. 사이트에 실린 내용의 진위, 실제 크롤러가 도는지, WARC 파일이 온전한지는 확인하지 못합니다. 수집 대상과 주기의 구체적인 범위는 기관의 기록관리 기준과 국가기록원 안내를 먼저 따르세요. 이 도구는 판정 보조이며 법률 자문이 아닙니다.": "This tool sees only the values written in the register. It cannot judge the truth of the content, whether a crawler actually runs, or whether a WARC file is intact. For the precise scope and cadence, follow your institution's records rules and the National Archives guidance first. This tool assists a judgement; it is not legal advice.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "공공 웹기록물 대장을 대상 파악·수집 주기·수집 방식·수집 범위·보존 포맷·재현 환경·메타데이터·검수와 보관의 여덟 신호로 판정하고, 기록으로 남지 않는 사이트를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a public web records register on eight signals — scope, cadence, capture method, coverage, preservation format, replay, metadata, and review with storage — and points out the site that never became a record, by row. The register is neither stored nor sent anywhere.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT License",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no personal data (no server)",
    "버전": "version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the register in your browser. Turn JavaScript on.",
    "표본 웹기록물 대장의 판정 요약": "Verdict summary of the sample web records register",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "심각도 필터": "Severity filter",
    "바닥글 링크": "Footer links",
}


def main() -> None:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(DICT) - 3} keys → {out}")


if __name__ == "__main__":
    main()
