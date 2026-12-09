/*!
 * samples.js — Webline 표본 대장 두 벌(KO/EN). 한빛시청과 사이트는 모두 가상이다.
 * 실제 기관 주소·담당자·개인정보는 담지 않는다 — 주소는 example 도메인만 쓴다.
 */

const KO_HEAD = [
  "사이트", "유형", "상태", "주기", "방식", "범위", "포맷", "재현", "메타", "최근수집", "보관", "페이지수",
].join(",");

const KO_BAD = [
  KO_HEAD,
  "www.hanbit.example,웹사이트,운영,연 1회,크롤러,전체,WARC,가능,완비,2026-11-15,국가기록원,18420",
  "blog.hanbit.example,블로그,운영,반기,크롤러,일부,WARC,가능,일부,2025-12-20,기관서버,2140",
  "시장 SNS,SNS,운영,없음,미수집,—,없음,미확인,없음,—,개인PC,0",
  "www.hanbit.example/closed-desk,웹사이트,폐지예정,연 1회,크롤러,첫 페이지만,PDF,불가,일부,2026-03-02,기관서버,320",
  "민원포털,포털,운영,분기,크롤러,전체,K-WARC,가능,완비,2026-12-01,국가기록원,9210",
  "채용정보,웹사이트,운영,없음,수동,일부,스크린샷,미확인,없음,2025-02-11,공유드라이브,180",
  "행사 블로그,블로그,종료,없음,미수집,—,없음,미확인,없음,—,개인PC,0",
  "정책 아카이브,웹사이트,운영,반기,크롤러,전체,WARC,가능,완비,2026-06-20,기관서버,5400",
  "부서 SNS,SNS,운영,월,크롤러,일부,PDF,미확인,일부,2026-10-01,기관서버,760",
  "옛 홈페이지,웹사이트,이전,없음,수동,첫 페이지만,PDF,불가,없음,—,개인PC,90",
  "공고 게시판,웹사이트,운영,반기,크롤러,전체,K-WARC,가능,완비,2026-07-01,기관서버,3050",
  "교육 자료실,웹사이트,운영,연 1회,크롤러,전체,WARC,가능,완비,2026-05-12,국가기록원,1120",
].join("\n");

const KO_CLEAN = [
  KO_HEAD,
  "www.hanbit.example,웹사이트,운영,연 1회,크롤러,전체,K-WARC,가능,완비,2026-11-15,국가기록원,18420",
  "blog.hanbit.example,블로그,운영,연 1회,크롤러,전체,WARC,가능,완비,2026-11-02,기관서버,2140",
  "민원포털,포털,운영,분기,크롤러,전체,K-WARC,가능,완비,2026-12-01,국가기록원,9210",
  "정책 아카이브,웹사이트,운영,반기,크롤러,전체,WARC,가능,완비,2026-06-20,기관서버,5400",
  "채용정보,웹사이트,운영,연 1회,크롤러,전체,K-WARC,가능,완비,2026-09-30,국가기록원,180",
  "부서 SNS,SNS,운영,월,크롤러,전체,WARC,가능,완비,2026-10-01,기관서버,760",
].join("\n");

const EN_HEAD = [
  "site", "kind", "status", "cadence", "method", "coverage", "format", "replay", "metadata", "last capture", "storage", "pages",
].join(",");

const EN_BAD = [
  EN_HEAD,
  "www.hanbit.example,website,live,annual,crawler,full,WARC,plays,complete,2026-11-15,national,18420",
  "blog.hanbit.example,blog,live,half yearly,crawler,partial,WARC,plays,partial,2025-12-20,agency,2140",
  "Mayor social channel,social,live,none,none,—,none,unknown,none,—,personal,0",
  "www.hanbit.example/closed-desk,website,closing,annual,crawler,home page,PDF,broken,partial,2026-03-02,agency,320",
  "Civil service portal,portal,live,quarterly,crawler,full,K-WARC,plays,complete,2026-12-01,national,9210",
  "Recruitment page,website,live,none,manual,partial,screenshot,unknown,none,2025-02-11,cloud,180",
  "Event blog,blog,retired,none,none,—,none,unknown,none,—,personal,0",
  "Policy archive,website,live,half yearly,crawler,full,WARC,plays,complete,2026-06-20,agency,5400",
  "Department social,social,live,monthly,crawler,partial,PDF,unknown,partial,2026-10-01,agency,760",
  "Old homepage,website,retired,none,manual,home page,PDF,broken,none,—,personal,90",
  "Notice board,website,live,half yearly,crawler,full,K-WARC,plays,complete,2026-07-01,agency,3050",
  "Training library,website,live,annual,crawler,full,WARC,plays,complete,2026-05-12,national,1120",
].join("\n");

const EN_CLEAN = [
  EN_HEAD,
  "www.hanbit.example,website,live,annual,crawler,full,K-WARC,plays,complete,2026-11-15,national,18420",
  "blog.hanbit.example,blog,live,annual,crawler,full,WARC,plays,complete,2026-11-02,agency,2140",
  "Civil service portal,portal,live,quarterly,crawler,full,K-WARC,plays,complete,2026-12-01,national,9210",
  "Policy archive,website,live,half yearly,crawler,full,WARC,plays,complete,2026-06-20,agency,5400",
  "Recruitment page,website,live,annual,crawler,full,K-WARC,plays,complete,2026-09-30,national,180",
  "Department social,social,live,monthly,crawler,full,WARC,plays,complete,2026-10-01,agency,760",
].join("\n");

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? EN_CLEAN : KO_CLEAN;
  return en ? EN_BAD : KO_BAD;
}
