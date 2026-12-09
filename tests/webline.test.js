import test from "node:test";
import assert from "node:assert/strict";
import {
  analyze, parseTable, parseDate, parseCount, parseKind, parseStatus, parseCadence,
  parseMethod, parseCoverage, parseFormat, parseReplay, parseMeta, parseStorage, toCsv, AXES,
} from "../assets/webline.js";
import { sample } from "../data/samples.js";

const TODAY = { today: "2026-12-09T23:59:59+09:00" };

test("표본 — 기록 밖의 웹사이트: 53.6 F, 사이트 12, 미수집 4", () => {
  const r = analyze(sample("bad", "ko"), TODAY);
  assert.equal(r.ok, true);
  assert.equal(r.stats.sites, 12);
  assert.equal(r.stats.active, 9);
  assert.equal(r.stats.closing, 3);
  assert.equal(r.stats.crawled, 8);
  assert.equal(r.stats.uncrawled, 4);
  assert.equal(r.score, 53.6);
  assert.equal(r.grade, "F");
  assert.equal(r.band, "poor");
  assert.equal(r.findings.length, 45);
  assert.equal(r.stats.highCount, 14);
});

test("표본 — 갖춘 대장: 100.0 A+, 지적 0", () => {
  const r = analyze(sample("clean", "ko"), TODAY);
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A");
  assert.equal(r.band, "ready");
  assert.equal(r.findings.length, 0);
});

test("KO·EN 표본이 같은 점수·축·지적을 낸다", () => {
  for (const kind of ["bad", "clean"]) {
    const ko = analyze(sample(kind, "ko"), TODAY);
    const en = analyze(sample(kind, "en"), TODAY);
    assert.equal(en.score, ko.score);
    assert.deepEqual(en.axes, ko.axes);
    assert.deepEqual(en.findings.map((f) => f.code), ko.findings.map((f) => f.code));
    assert.deepEqual(en.findings.map((f) => f.severity), ko.findings.map((f) => f.severity));
  }
});

test("여덟 축의 배점 합이 100", () => {
  assert.equal(AXES.length, 8);
  assert.equal(AXES.reduce((a, b) => a + b.max, 0), 100);
});

test("미수집·첫 페이지·비WARC는 높은 지적", () => {
  const rows = [
    "사이트,방식,포맷,범위",
    "a.hanbit.example,미수집,WARC,전체",
    "b.hanbit.example,크롤러,PDF,첫 페이지만",
    "c.hanbit.example,크롤러,없음,전체",
  ].join("\n");
  const r = analyze(rows, TODAY);
  const codes = r.findings.map((f) => [f.code, f.records[0]]);
  assert.ok(codes.some(([c, n]) => c === "method_none" && n === "a.hanbit.example"));
  assert.ok(codes.some(([c, n]) => c === "coverage_home" && n === "b.hanbit.example"));
  assert.ok(codes.some(([c, n]) => c === "format_weak" && n === "b.hanbit.example"));
  assert.ok(codes.some(([c, n]) => c === "format_none" && n === "c.hanbit.example"));
});

test("폐지 예정인데 수집 기록이 없으면 closing_not_captured", () => {
  const rows = [
    "사이트,상태,방식,포맷,주기",
    "old.hanbit.example,폐지예정,크롤러,WARC,연 1회",
  ].join("\n");
  const r = analyze(rows, TODAY);
  assert.ok(r.findings.some((f) => f.code === "closing_not_captured" && f.severity === "high"));
});

test("1년 경계 — 2025-12-09는 살아 있고 2025-12-01은 오래됨", () => {
  const base = "사이트,방식,포맷,주기,최근수집";
  const r1 = analyze([base, "a.hanbit.example,크롤러,WARC,연 1회,2025-12-09"].join("\n"), TODAY);
  const r2 = analyze([base, "b.hanbit.example,크롤러,WARC,연 1회,2025-12-01"].join("\n"), TODAY);
  assert.ok(!r1.findings.some((f) => f.code === "cadence_stale"));
  assert.ok(r2.findings.some((f) => f.code === "cadence_stale"));
});

test("값 해석 — 유형·상태·주기·방식·범위·포맷·재현·메타·보관", () => {
  assert.equal(parseKind("블로그"), "blog");
  assert.equal(parseKind("SNS"), "sns");
  assert.equal(parseKind("포털"), "portal");
  assert.equal(parseStatus("폐지예정"), "closing");
  assert.equal(parseCadence("연 1회"), "yearly");
  assert.equal(parseCadence("반기"), "semiannual");
  assert.equal(parseMethod("웹 수집 로봇"), "crawler");
  assert.equal(parseCoverage("첫 페이지만"), "home");
  assert.equal(parseFormat("K-WARC"), "warc");
  assert.equal(parseFormat("PDF"), "pdf");
  assert.equal(parseReplay("뷰어"), "ok");
  assert.equal(parseMeta("완비"), "full");
  assert.equal(parseStorage("국가기록원"), "national");
});

test("날짜·수량 해석", () => {
  assert.equal(parseDate("2026-11-15"), Date.UTC(2026, 10, 15));
  assert.equal(parseDate("2026.2.30"), null);
  assert.equal(parseCount("18,420"), 18420);
  assert.equal(parseCount("1만 2천"), 12000);
});

test("머리글에 사이트·방식·포맷이 없으면 header 오류", () => {
  const r = parseTable("이름,주소\na,b");
  assert.equal(r.ok, false);
  assert.equal(r.error, "header");
  assert.deepEqual(r.missing.sort(), ["format", "method"]);
});

test("탭·파이프 구분자도 읽는다", () => {
  const t = parseTable("사이트\t방식\t포맷\na.hanbit.example\t크롤러\tWARC");
  assert.equal(t.ok, true);
  assert.equal(t.rows.length, 1);
  assert.equal(t.rows[0].name, "a.hanbit.example");
});

test("빈 대장은 empty", () => {
  const r = analyze("사이트,방식,포맷", TODAY);
  assert.equal(r.ok, false);
  assert.equal(r.error, "empty");
});

test("CSV 내보내기 — KO/EN 머리글과 행 수", () => {
  const r = analyze(sample("bad", "ko"), TODAY);
  const ko = toCsv(r, "ko").trim().split("\n");
  const en = toCsv(r, "en").trim().split("\n");
  assert.equal(ko.length, 13);
  assert.equal(en.length, 13);
  assert.ok(ko[0].startsWith("사이트,"));
  assert.ok(en[0].startsWith("site,"));
});

test("사이트가 늘어도 점수는 0~100", () => {
  const r = analyze(sample("bad", "ko"), TODAY);
  assert.ok(r.score >= 0 && r.score <= 100);
  assert.equal(r.axes.scope, 12);
});

test("지적은 모두 문장 코드·심각도·행을 가진다", () => {
  const r = analyze(sample("bad", "ko"), TODAY);
  for (const f of r.findings) {
    assert.equal(typeof f.code, "string");
    assert.ok(["high", "med", "low"].includes(f.severity));
    assert.ok(Array.isArray(f.records) && f.records.length >= 1);
  }
});
