const { test } = require("node:test");
const assert = require("node:assert/strict");
require("../data/beachData.js");
require("../scripts/plan.js");
const B = globalThis.Bada;
function trip() {
  const t = B.fromIdea(B.ideas[0], "2026-12-12");
  t.meeting = "광안역 🌊 앞";
  t.steps[0].memo = "개인 메모";
  t.steps[0].cost = 26005;
  t.guests = ["yes", "no", "maybe", "yes"].map((answer, i) => ({
    id: B.id(),
    name: "동행" + i,
    answer,
  }));
  return t;
}
test("해변 8곳과 운영 기관 링크, 코스 전체의 장소 및 일정 유효성", () => {
  assert.equal(new Set(B.beaches.map((b) => b.id)).size, 8);
  for (const b of B.beaches) {
    assert.ok(B.activities[b.id].length);
    assert.equal(new URL(b.url).protocol, "https:");
  }
  for (const idea of B.ideas)
    assert.equal(B.fromIdea(idea, "2028-02-29").steps.length, 3);
  for (const e of B.events) {
    assert.ok(B.place(e.beach));
    assert.ok(B.dateOnly(e.from) <= B.dateOnly(e.until));
    assert.equal(new URL(e.url).protocol, "https:");
  }
});
test("한국 자정, 윤년, 다음 날 종료", () => {
  assert.equal(B.today(Date.parse("2026-12-31T14:59Z")), "2026-12-31");
  assert.equal(B.today(Date.parse("2026-12-31T15:00Z")), "2027-01-01");
  for (const s of [
    "2027-02-29",
    "2026-12-32",
    "2026-00-01",
    "2000/12/01",
    "2100-01-01",
  ])
    assert.throws(() => B.dateOnly(s));
  assert.equal(B.dayText("2026-12-12"), "12월 12일 (토)");
  assert.equal(B.endText({ start: 1320, length: 130 }), "다음 날 00:10");
  for (const s of ["1:00", "12:60", "24:00", "99:99"])
    assert.throws(() => B.minutes(s));
  for (let n = 0; n < 1440; n++) assert.equal(B.minutes(B.clock(n)), n);
});
test("공연 날짜 범위와 토요일, 축제 종료 경계", () => {
  const e = B.eventFor("gwangalli-drone-26");
  assert.equal(B.applies(e, "2026-12-12"), true);
  for (const d of ["2026-12-13", "2026-11-28", "2027-01-02"])
    assert.equal(B.applies(e, d), false);
  assert.ok(B.applies(B.events[0], "2027-01-10"));
  assert.ok(!B.applies(B.events[0], "2027-01-11"));
});
test("참석 확정자별 정수 정산과 나머지 보존", () => {
  const { people, total, share, extra, time } = B.calculate(trip());
  assert.deepEqual(
    [people, total, share, extra, time],
    [3, 26005, 8668, 1, 125],
  );
  assert.equal(total, share * people + extra);
});
test("시각순 정렬, 맞닿는 일정 허용과 중복 차단", () => {
  const t = trip();
  t.steps[0].length = 70;
  assert.deepEqual(B.validate({ ...t, steps: t.steps.slice().reverse() }), t);
  t.steps[0].length++;
  assert.throws(() => B.validate(t), /겹쳐요/);
  assert.equal(B.nextSlot([{ start: 1380, length: 90 }]), 480);
});
test("비용과 시각의 경계, 중복 식별자와 별명", () => {
  for (const [field, value] of [
    ["cost", -1],
    ["cost", 1.4],
    ["cost", 100000000],
    ["cost", "1"],
    ["length", 4],
    ["start", 1440],
    ["beach", "invented"],
    ["label", " "],
    ["event", "millac-26x"],
    ["memo", "a\u202eb"],
  ]) {
    const t = trip();
    t.steps[0][field] = value;
    assert.throws(() => B.validate(t));
  }
  const t = trip();
  t.guests[0].name = t.guests[1].name;
  assert.throws(() => B.validate(t), /별명/);
  t.guests = [];
  t.steps[1].id = t.steps[0].id;
  assert.throws(() => B.validate(t));
});
test("레거시 찜 해변 이전과 활성 여행, 권수 제한", () => {
  const book = B.newBook(["haeundae", "x", "haeundae", "gwangalli"]);
  assert.deepEqual(book.favorites, ["haeundae", "gwangalli"]);
  assert.throws(() => B.validBook({ ...book, current: "x" }));
  assert.throws(
    () => B.validBook({ ...book, plans: Array.from({ length: 25 }, trip) }),
    /최대/,
  );
});
test("개인 백업은 완전 복원하고 프로젝트 ID만 교체", () => {
  const t = trip(),
    copy = B.restore(JSON.parse(JSON.stringify(B.backup(t))));
  assert.notEqual(t.id, copy.id);
  assert.deepEqual({ ...copy, id: t.id }, t);
});
test("공유 파일, 문자, 링크, 달력의 개인정보 제외와 한국어·이모지 보존", () => {
  const t = trip();
  const link = B.fragment(t),
    file = B.invite(t),
    fromLink = B.parseLink(link);
  assert.deepEqual(B.invite(fromLink), file);
  assert.deepEqual(fromLink.guests, []);
  assert.equal(fromLink.steps[0].cost, 0);
  for (const content of [JSON.stringify(file), B.message(t), B.calendar(t)]) {
    assert.doesNotMatch(content, /개인 메모|동행0|26005|guests|memo|cost/);
    assert.match(content, /광안역 🌊 앞/);
  }
  const injected = structuredClone(file);
  injected.steps[0].memo = "비밀";
  injected.steps[0].cost = 100;
  injected.guests = t.guests;
  assert.deepEqual(B.invite(B.restore(injected)), file);
});
test("위조된 링크·파일과 과도한 입력 거절", () => {
  for (const s of [
    "%",
    "H",
    "A".repeat(12000),
    btoa("{}"),
    btoa(JSON.stringify({ format: "bada-plan-v1" })),
  ])
    assert.throws(() => B.parseLink(s));
  const item = B.invite(trip());
  for (const data of [
    null,
    [],
    { ...item, steps: Array(19).fill(item.steps[0]) },
    { ...item, title: "x".repeat(43) },
    { ...item, steps: [null] },
    { ...item, meeting: "a\nATTENDEE:x" },
  ])
    assert.throws(() => B.restore(data));
});
test("iCalendar은 KST에서 UTC로 변환하고 각 줄을 75바이트 이내로 접음", () => {
  const t = trip();
  t.day = "2026-12-31";
  t.steps[0].label = "약속\\역,광안;" + "바다🌊".repeat(9);
  Object.assign(t.steps[2], {
    start: 1320,
    length: 130,
    event: "countdown-27",
  });
  const content = B.calendar(t, new Date("2026-12-12T00:00:00Z"));
  for (const line of content.split("\r\n"))
    assert.ok(Buffer.byteLength(line) <= 75);
  assert.ok(content.endsWith("END:VCALENDAR\r\n"));
  assert.equal(content.match(/BEGIN:VEVENT/g).length, 3);
  const unfolded = content.replaceAll("\r\n ", "");
  assert.ok(unfolded.includes("약속\\\\역\\,광안\\;" + "바다🌊".repeat(9)));
  assert.match(unfolded, /DTSTART:20261231T130000Z\r\nDTEND:20261231T151000Z/);
  assert.throws(() => B.calendar(B.newTrip()));
});
test("민락수변공원 행사 방문지는 인근 해변 주소와 구분", () => {
  const t = trip();
  t.steps[0].event = "millac-26";
  assert.match(B.calendar(t), /LOCATION:부산 수영구 광안리 인근 민락수변공원/);
  assert.match(B.message(t), /민락수변공원/);
});
