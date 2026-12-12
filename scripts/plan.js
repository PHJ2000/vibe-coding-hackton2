"use strict";
(() => {
  const { beaches, events } = Bada;
  const LIMIT = 18,
    TRIPS = 24;
  const today = (epoch = Date.now()) =>
    new Date(epoch + 9 * 3600_000).toISOString().slice(0, 10);
  const id = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
  const place = (key) => beaches.find((b) => b.id === key);
  const eventFor = (key) => events.find((e) => e.id === key);
  const sorted = (steps) => [...steps].sort((a, b) => a.start - b.start);
  const pad = (n) => String(n).padStart(2, "0");
  const clock = (n) => pad(Math.floor(n / 60) % 24) + ":" + pad(n % 60);
  const endText = (step) =>
    (step.start + step.length >= 1440 ? "다음 날 " : "") +
    clock(step.start + step.length);
  function check(
    valid,
    message = "올바른 바다약속 파일이나 링크를 선택해 주세요.",
  ) {
    if (!valid) throw Error(message);
  }
  function number(n, lo, hi, message) {
    check(Number.isSafeInteger(n) && n >= lo && n <= hi, message);
    return n;
  }
  function field(s, min, max, label) {
    const message =
      label +
      " 항목은 " +
      (min ? min + "~" : "") +
      max +
      "자 이내로 입력하세요.";
    check(
      typeof s === "string" &&
        !/[\u0000-\u001f\u007f-\u009f\ud800-\udfff\u2028-\u2029\u202a-\u202e\u2066-\u2069]/u.test(
          s,
        ),
      message,
    );
    s = s.trim();
    check(s.length >= min && s.length <= max, message);
    return s;
  }
  function key(k) {
    check(typeof k === "string" && /^[a-f0-9]{20}$/.test(k));
    return k;
  }
  function dateOnly(s) {
    const message = "여행 날짜를 확인하세요. 2000~2099년까지 지원합니다.";
    check(typeof s === "string" && /^20\d\d-\d\d-\d\d$/.test(s), message);
    const dt = new Date(s + "T00:00:00Z");
    check(
      Number.isFinite(dt.getTime()) && dt.toISOString().slice(0, 10) === s,
      message,
    );
    return s;
  }
  function minutes(text) {
    check(/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(text), "시작 시각을 선택하세요.");
    return +text.slice(0, 2) * 60 + +text.slice(3);
  }
  function dayText(day) {
    const d = new Date(dateOnly(day) + "T00:00Z");
    return (
      d.getUTCMonth() +
      1 +
      "월 " +
      d.getUTCDate() +
      "일 (" +
      "일월화수목금토"[d.getUTCDay()] +
      ")"
    );
  }
  function applies(event, date) {
    return (
      !!event &&
      date >= event.from &&
      date <= event.until &&
      (event.weekday === undefined ||
        event.weekday === new Date(date + "T00:00Z").getUTCDay())
    );
  }
  function validateStep(raw) {
    check(raw && place(raw.beach));
    const step = {
      id: key(raw.id),
      beach: raw.beach,
      start: number(raw.start, 0, 1439, "시작 시각은 여행 당일로 정해 주세요."),
      length: number(
        raw.length,
        5,
        480,
        "머무는 시간은 5~480분으로 정해 주세요.",
      ),
      label: field(raw.label, 1, 45, "일정 이름"),
      cost: number(
        raw.cost,
        0,
        99999999,
        "비용은 0~99,999,999원 사이의 정수로 입력하세요.",
      ),
      memo: field(raw.memo, 0, 140, "개인 메모"),
      event: field(raw.event, 0, 60, "행사"),
    };
    if (step.event)
      check(
        eventFor(step.event)?.beach === step.beach,
        "행사 위치가 맞지 않아요.",
      );
    return step;
  }
  function validate(raw) {
    check(raw && Array.isArray(raw.steps) && Array.isArray(raw.guests));
    check(
      raw.steps.length <= LIMIT,
      "하루에 일정은 " + LIMIT + "개까지 담을 수 있어요.",
    );
    check(raw.guests.length <= 30, "동행자는 30명까지 기록할 수 있어요.");
    const steps = sorted(raw.steps.map(validateStep));
    const guests = raw.guests.map((g) => {
      check(g && ["yes", "maybe", "no"].includes(g.answer));
      return {
        id: key(g.id),
        name: field(g.name, 1, 18, "별명"),
        answer: g.answer,
      };
    });
    check(
      new Set([...steps, ...guests].map((row) => row.id)).size ===
        steps.length + guests.length,
    );
    check(
      new Set(guests.map((g) => g.name.toLocaleLowerCase())).size ===
        guests.length,
      "이미 있는 별명이에요.",
    );
    for (let i = 1; i < steps.length; i++) {
      const prev = steps[i - 1];
      check(
        prev.start + prev.length <= steps[i].start,
        clock(prev.start) +
          " " +
          prev.label +
          " 일정과 시간이 겹쳐요. " +
          endText(prev) +
          "에 끝납니다.",
      );
    }
    return {
      id: key(raw.id),
      title: field(raw.title, 1, 42, "여행 이름"),
      day: dateOnly(raw.day),
      meeting: field(raw.meeting, 0, 95, "만날 장소"),
      guests,
      steps,
    };
  }
  function newTrip(day = today()) {
    return {
      id: id(),
      title: "부산 바다 여행",
      day,
      meeting: "",
      guests: [],
      steps: [],
    };
  }
  function fromIdea(idea, day) {
    const trip = newTrip(day);
    trip.title = idea.title;
    trip.steps = idea.steps.map(([start, length, label, beach = idea.id]) => ({
      id: id(),
      start,
      length,
      label,
      beach,
      cost: 0,
      memo: "",
      event: "",
    }));
    return validate(trip);
  }
  function validBook(raw) {
    check(
      raw?.version === 1 &&
        Array.isArray(raw.plans) &&
        raw.plans.length &&
        Array.isArray(raw.favorites),
    );
    check(
      raw.plans.length <= TRIPS,
      "저장할 수 있는 여행은 최대 " +
        TRIPS +
        "개예요. 기존 여행을 백업하고 사용하지 않는 항목을 삭제하세요.",
    );
    const plans = raw.plans.map(validate);
    check(
      new Set(plans.map((p) => p.id)).size === plans.length &&
        plans.some((p) => p.id === raw.current),
    );
    return {
      version: 1,
      plans,
      current: raw.current,
      favorites: [...new Set(raw.favorites.filter((k) => place(k)))],
    };
  }
  function newBook(legacy = []) {
    const trip = newTrip();
    return validBook({
      version: 1,
      current: trip.id,
      plans: [trip],
      favorites: Array.isArray(legacy) ? legacy : [],
    });
  }
  function calculate(trip) {
    const people = trip.guests.filter((g) => g.answer === "yes").length + 1;
    const total = trip.steps.reduce((n, s) => n + s.cost, 0);
    const time = trip.steps.reduce((n, s) => n + s.length, 0);
    return {
      people,
      total,
      share: Math.floor(total / people),
      extra: total % people,
      time,
    };
  }
  function nextSlot(steps, length = 60) {
    const last = steps.at(-1);
    if (!last) return 11 * 60;
    const next = last.start + last.length + 30;
    if (next < 1440) return next;
    let t = 8 * 60;
    for (const step of steps) {
      if (step.start - t >= length) return t;
      t = Math.max(t, step.start + step.length);
    }
    return t < 1440 ? t : 0;
  }
  function invite(trip) {
    const { day, title, meeting, steps } = validate(trip);
    return {
      format: "bada-invite-v1",
      day,
      title,
      meeting,
      steps: steps.map(({ beach, start, length, label, event }) => ({
        beach,
        start,
        length,
        label,
        event,
      })),
    };
  }
  function backup(trip) {
    return { format: "bada-plan-v1", trip: validate(trip) };
  }
  function restore(raw) {
    if (raw?.format === "bada-plan-v1")
      return { ...validate(raw.trip), id: id() };
    check(
      raw?.format === "bada-invite-v1" &&
        Array.isArray(raw.steps) &&
        raw.steps.length <= LIMIT,
    );
    return validate({
      id: id(),
      title: raw.title,
      meeting: raw.meeting,
      day: raw.day,
      guests: [],
      steps: raw.steps.map((step) => ({
        id: id(),
        beach: step?.beach,
        start: step?.start,
        length: step?.length,
        label: step?.label,
        event: step?.event,
        cost: 0,
        memo: "",
      })),
    });
  }
  function fragment(trip) {
    const text = JSON.stringify(invite(trip));
    const bytes = new TextEncoder().encode(text);
    return btoa(String.fromCharCode(...bytes))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "");
  }
  function parseLink(value) {
    check(
      typeof value === "string" &&
        value.length < 12000 &&
        /^[a-zA-Z0-9_-]+$/.test(value),
    );
    let data;
    try {
      const binary = atob(value.replaceAll("-", "+").replaceAll("_", "/"));
      data = JSON.parse(
        new TextDecoder("utf8", { fatal: true }).decode(
          Uint8Array.from(binary, (ch) => ch.charCodeAt(0)),
        ),
      );
    } catch {
      check(false);
    }
    check(data?.format === "bada-invite-v1");
    return restore(data);
  }
  function venue(s) {
    const event = eventFor(s.event);
    const site = place(s.beach);
    return event?.place ?? site.name;
  }
  function message(trip) {
    const { title, day, meeting, steps } = invite(trip);
    return [
      title,
      day + " · " + dayText(day) + " · 한국 시각",
      meeting && "만날 곳 · " + meeting,
      ...steps.map(
        (s) =>
          clock(s.start) + "–" + endText(s) + " " + venue(s) + " · " + s.label,
      ),
      "운영과 행사는 방문 전에 다시 확인해 주세요.",
    ]
      .filter(Boolean)
      .join("\n");
  }
  function icsEscape(value) {
    return value
      .replaceAll("\\", "\\\\")
      .replaceAll(",", "\\,")
      .replaceAll(";", "\\;")
      .replace(/\r?\n/g, "\\n");
  }
  function fold(line) {
    const enc = new TextEncoder();
    let current = "",
      bytes = 0;
    for (const ch of line) {
      const size = enc.encode(ch).length;
      if (bytes + size > 75) {
        current += "\r\n ";
        bytes = 1;
      }
      current += ch;
      bytes += size;
    }
    return current;
  }
  const utc = (date) =>
    date.toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
  function calendar(trip, stamp = new Date()) {
    const p = validate(trip);
    check(p.steps.length, "달력에 넣을 일정을 먼저 추가하세요.");
    const base = Date.parse(p.day + "T00:00:00+09:00");
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Bada Busan//Day Trip 1.0//KO",
      "CALSCALE:GREGORIAN",
    ];
    for (const s of p.steps) {
      const site = place(s.beach);
      lines.push(
        "BEGIN:VEVENT",
        "UID:" + p.id + "." + s.id + "@bada.invalid",
        "DTSTAMP:" + utc(stamp),
        "DTSTART:" + utc(new Date(base + s.start * 60000)),
        "DTEND:" + utc(new Date(base + (s.start + s.length) * 60000)),
        "SUMMARY:" + icsEscape(s.label + " · " + site.name),
        "LOCATION:" +
          icsEscape(
            "부산 " +
              site.district +
              " " +
              (eventFor(s.event)?.place ?? site.address),
          ),
        "DESCRIPTION:" +
          icsEscape(
            [
              p.title,
              p.meeting && "만날 곳 · " + p.meeting,
              "예정한 일정입니다. 운영 여부를 확인하세요.",
            ]
              .filter(Boolean)
              .join("\n"),
          ),
        "END:VEVENT",
      );
    }
    lines.push("END:VCALENDAR");
    return lines.map(fold).join("\r\n") + "\r\n";
  }
  Object.assign(Bada, {
    id,
    place,
    eventFor,
    clock,
    endText,
    minutes,
    dateOnly,
    dayText,
    today,
    applies,
    validate,
    newTrip,
    newBook,
    fromIdea,
    validBook,
    calculate,
    nextSlot,
    invite,
    backup,
    restore,
    fragment,
    parseLink,
    message,
    calendar,
    LIMIT,
    TRIPS,
  });
})();
