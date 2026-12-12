"use strict";
(() => {
  const B = Bada;
  const { icon, stamp } = B;
  const $ = (id) => document.getElementById(id);
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  function button(text, action, symbol = "", cls = "") {
    const el = make("button", text, cls);
    el.type = "button";
    el.onclick = action;
    if (symbol) el.prepend(icon(symbol));
    return el;
  }
  function link(text, url) {
    const a = make("a", text);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.append(icon("out"));
    return a;
  }
  function label(el, name) {
    el.setAttribute("aria-label", name);
    el.title = name;
  }
  function press(el, value) {
    el.setAttribute("aria-pressed", String(value));
  }
  document
    .querySelectorAll("[data-icon]")
    .forEach((el) => el.prepend(icon(el.dataset.icon)));
  const money = (value) => value.toLocaleString("ko-KR") + "원";
  const storage = "bada:book:v1";
  let book,
    last = null,
    disabled = false,
    paused = false,
    previous = null,
    tab = "places",
    theme = "",
    starred = false,
    timer;
  const plan = () => book.plans.find((p) => p.id === book.current);
  function toast(text) {
    clearTimeout(timer);
    $("toast").textContent = text;
    $("toast").hidden = false;
    timer = setTimeout(() => ($("toast").hidden = true), 4500);
  }
  const warn = (message) => {
    if (!$("modal").open) {
      toast(message);
      return;
    }
    $("error").textContent = message;
    $("error").hidden = false;
    $("error").scrollIntoView({ block: "nearest" });
  };
  function modal(title) {
    $("heading").textContent = title;
    $("body").replaceChildren();
    $("error").hidden = true;
    $("toast").hidden = true;
    if (!$("modal").open) $("modal").showModal();
    $("modal").scrollTop = 0;
    $("close").focus();
    return $("body");
  }
  const close = () => $("modal").close();
  $("close").onclick = close;
  function protection() {
    $("saved").textContent =
      paused || disabled ? "저장 일시 중지" : "이 기기에 저장";
    const alert = $("conflict");
    alert.hidden = !paused && !disabled;
    if (!alert.hidden) {
      alert.textContent = paused
        ? "다른 탭에서 여행 수첩이 바뀌어 자동 저장을 멈췄어요. 현재 여행을 백업하고 새로고침하세요."
        : "이 브라우저에 저장할 수 없어요. 창을 닫기 전에 여행을 백업하세요.";
      alert.append(button("백업", () => savePrivate()));
    }
  }
  try {
    last = localStorage.getItem(storage);
    if (last) book = B.validBook(JSON.parse(last));
    else {
      let old = [];
      try {
        old = JSON.parse(localStorage.getItem("favorite-beaches") || "[]");
      } catch {}
      book = B.newBook(old);
    }
  } catch {
    disabled = true;
    book = B.newBook();
  }
  function persist() {
    if (!paused && !disabled) {
      try {
        if (localStorage.getItem(storage) !== last) paused = true;
        else {
          const value = JSON.stringify(book);
          localStorage.setItem(storage, value);
          last = value;
        }
      } catch {
        disabled = true;
      }
    }
    protection();
  }
  window.addEventListener("storage", (e) => {
    if ((e.key === storage || !e.key) && e.newValue !== last) {
      paused = true;
      protection();
    }
  });
  window.addEventListener("beforeunload", (e) => {
    if (paused || disabled) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
  function mutate(fn, remember = true) {
    try {
      const next = structuredClone(book);
      fn(
        next.plans.find((p) => p.id === next.current),
        next,
      );
      const changed = B.validBook(next);
      if (remember && JSON.stringify(changed) !== JSON.stringify(book))
        previous = book;
      if (!remember) previous = null;
      book = changed;
      persist();
      paint();
      return true;
    } catch (error) {
      warn(error.message);
      return false;
    }
  }
  function newPlan(trip) {
    const added = mutate((_, all) => {
      all.plans.unshift(trip);
      all.current = trip.id;
    });
    if (added) {
      close();
      show(true);
      toast("새 여행 수첩을 열었어요.");
    }
  }
  function show(planning) {
    document.body.classList.toggle("planning", planning);
    press($("toPlan"), planning);
    press($("toPlaces"), !planning);
    window.scrollTo(0, 0);
  }
  function showTab(id) {
    tab = id;
    for (const name of ["places", "events", "ideas"])
      press($(name), name === id);
    $("explore").hidden = tab !== "places";
    $("options").hidden = tab === "places";
    paintOptions();
  }
  $("home").onclick = () => {
    show(false);
    showTab("places");
  };
  $("places").onclick =
    $("events").onclick =
    $("ideas").onclick =
      (e) => showTab(e.currentTarget.id);
  $("startIdea").onclick = () => {
    show(false);
    showTab("ideas");
    $("ideas").scrollIntoView({ block: "start" });
  };
  $("toPlaces").onclick = () => show(false);
  $("toPlan").onclick = () => show(true);
  $("query").oninput = paintCards;
  $("hearts").onclick = () => {
    starred = !starred;
    press($("hearts"), starred);
    paintCards();
  };
  function favorite(site) {
    const next = book.favorites.includes(site.id)
      ? book.favorites.filter((id) => id !== site.id)
      : [...book.favorites, site.id];
    book = { ...book, favorites: next };
    if (previous) previous = { ...previous, favorites: [...next] };
    persist();
    paintCards();
  }
  const themes = ["", "산책", "야경", "해양 스포츠", "노을", "자연", "도심"];
  const chips = themes.map((value) => {
    const chip = button(value || "전체", () => {
      theme = value;
      paintCards();
    });
    $("themes").append(chip);
    return chip;
  });
  function paintCards() {
    chips.forEach((chip, i) => press(chip, theme === themes[i]));
    const q = $("query").value.toLowerCase().replaceAll(/\s/g, "");
    const cards = $("cards");
    cards.replaceChildren();
    for (const place of B.beaches) {
      const saved = book.favorites.includes(place.id);
      if (starred && !saved) continue;
      if (theme && !place.tags.includes(theme)) continue;
      if (
        ![place.name, place.district, place.address, ...place.tags, place.id]
          .join("")
          .toLowerCase()
          .replaceAll(/\s/g, "")
          .includes(q)
      )
        continue;
      const card = make("article", undefined, "card");
      const detail = button("", () => beachDialog(place), "", "detail");
      const words = make("span");
      words.append(make("small", place.district), make("strong", place.name));
      detail.append(stamp(place), words);
      const heart = button("", () => favorite(place), "heart", "heart");
      press(heart, saved);
      label(heart, place.name + " 찜");
      const add = button(
        "",
        () => stepDialog({ beach: place.id }),
        "plus",
        "add",
      );
      label(add, place.name + " 일정 추가");
      const row = make("div", undefined, "row cardBottom");
      row.append(make("span", place.tags.join(" · ")), add);
      card.append(detail, heart, row);
      cards.append(card);
    }
    if (!cards.children.length) {
      const empty = make("div", undefined, "empty");
      empty.append(
        make(
          "strong",
          starred
            ? "조건에 맞는 찜한 해변이 없어요."
            : "맞는 해변을 찾을 수 없어요.",
        ),
        button("전체 보기", () => {
          theme = "";
          starred = false;
          press($("hearts"), false);
          $("query").value = "";
          paintCards();
        }),
      );
      cards.append(empty);
    }
  }
  function beachDialog(site) {
    const body = modal(site.name);
    const intro = make("div", undefined, "intro");
    intro.append(stamp(site), make("p", site.intro));
    body.append(
      intro,
      make("h3", "위치와 교통"),
      make("p", "부산 " + site.district + " " + site.address),
      make("p", site.transit),
      link(site.source + " 안내", site.url),
    );
    if (site.district === "기장군") body.append(link("갈맷길", B.links.trails));
    body.append(make("h3", "여기서 할 일"));
    const choices = make("div", undefined, "choices");
    for (const action of B.activities[site.id])
      choices.append(
        button(
          action,
          () => stepDialog({ beach: site.id, label: action }),
          "plus",
        ),
      );
    body.append(choices);
    const events = B.events.filter(
      (e) => e.beach === site.id && B.applies(e, plan().day),
    );
    if (events.length) {
      body.append(make("h3", B.dayText(plan().day) + " 행사"));
      for (const event of events) body.append(eventCard(event));
    }
    const links = make("div", undefined, "external");
    links.append(
      link("해상 예보", B.links.sea),
      link("물놀이 안내", B.links.safety),
    );
    if (site.id === "haeundae") links.append(link("이안류 예측", B.links.rip));
    body.append(
      make(
        "p",
        "해양 스포츠 운영 여부와 예약 조건, 현장 통제는 방문 전에 직접 확인하세요.",
        "muted",
      ),
      links,
    );
  }
  function eventCard(event) {
    const item = make("article", undefined, "option");
    const heading = make("div", undefined, "row");
    heading.append(stamp(B.place(event.beach)), make("strong", event.name));
    item.append(
      heading,
      make("p", event.place + " · " + event.info),
      make("small", event.from + " ~ " + event.until + " · 공지 기준"),
    );
    const row = make("div", undefined, "row");
    row.append(
      link("공식 안내", event.url),
      button(
        "일정 추가",
        () =>
          stepDialog({
            beach: event.beach,
            event: event.id,
            label: event.name,
            start: event.times?.[0] ?? 18 * 60,
            length: event.length,
          }),
        "plus",
      ),
    );
    item.append(row);
    return item;
  }
  function paintOptions() {
    const events = B.events.filter((e) => B.applies(e, plan().day));
    $("eventCount").textContent = String(events.length);
    const options = $("options");
    options.replaceChildren();
    if (tab === "events") {
      const label = make("label", "행사 날짜", "eventDate");
      const date = make("input");
      Object.assign(date, {
        type: "date",
        id: "eventDay",
        value: plan().day,
        min: "2000-01-01",
        max: "2099-12-31",
      });
      date.onchange = $("day").onchange;
      label.append(date);
      options.append(label, make("p", "여행 날짜도 함께 변경됩니다.", "muted"));
      options.append(
        make(
          "p",
          "2026.12.12에 확인한 일부 행사입니다. 취소·변경 가능성이 있어 주최 측 공지를 확인하세요.",
          "muted",
        ),
      );
      if (!events.length)
        options.append(
          make(
            "p",
            "수첩에 등록된 행사가 없는 날짜예요. 부산시의 행사 목록에서 찾아보세요.",
          ),
        );
      for (const e of events) options.append(eventCard(e));
      options.append(
        link("부산시 행사 달력", B.links.festival),
        link("광안리 공연 공지", B.links.drone),
      );
    } else if (tab === "ideas") {
      options.append(
        make("h2", "가볍게 시작하는 세 코스"),
        make(
          "p",
          "선택한 날짜로 새 수첩을 만듭니다. 머무는 시간과 이동 여유는 예시입니다.",
          "muted",
        ),
      );
      B.ideas.forEach((idea) => {
        const card = make("article", undefined, "option");
        const row = make("div", undefined, "row");
        row.append(stamp(B.place(idea.id)), make("strong", idea.title));
        card.append(
          row,
          make(
            "p",
            idea.steps.map((s) => B.clock(s[0]) + " " + s[2]).join(" → "),
          ),
          button(
            "새 여행으로 시작",
            () => newPlan(B.fromIdea(idea, plan().day)),
            "arrow",
          ),
        );
        options.append(card);
      });
    }
  }
  function paint() {
    const p = plan(),
      calc = B.calculate(p);
    $("dateLabel").textContent =
      p.day.slice(0, 4) + "년 " + B.dayText(p.day) + " · DAY TRIP";
    $("name").textContent = p.title;
    $("day").value = p.day;
    $("meeting").replaceChildren(
      button(
        p.meeting || "만날 곳 정하기",
        editTrip,
        "pin",
        p.meeting ? "where" : "unset",
      ),
    );
    $("people").textContent = "확정 " + calc.people + "명";
    $("count").textContent = p.steps.length + "곳";
    $("mobileCount").textContent = p.steps.length;
    $("sum").textContent = money(calc.total);
    $("howMany").textContent = calc.people + "명 · 한 사람당";
    $("split").textContent =
      money(calc.share) + (calc.extra ? " · 남음 " + money(calc.extra) : "");
    $("undo").disabled = !previous;
    $("steps").replaceChildren();
    $("blank").hidden = !!p.steps.length;
    $("share").disabled = $("calendar").disabled = !p.steps.length;
    p.steps.forEach((step, i) => {
      const site = B.place(step.beach);
      const li = make("li");
      const el = button("", () => stepDialog(step), "", "stop");
      const time = make("span", undefined, "time");
      time.append(
        make("strong", B.clock(step.start)),
        make("small", B.endText(step)),
      );
      const info = make("span", undefined, "stopInfo");
      info.append(
        make("b", step.label),
        make("small", site.name + " · " + step.length + "분"),
      );
      if (step.cost)
        info.append(make("small", money(step.cost), "privateCost"));
      if (step.memo)
        info.append(make("span", "개인 메모 · " + step.memo, "memo"));
      const event = B.eventFor(step.event);
      if (event) info.append(make("small", event.place));
      if (event && !B.applies(event, p.day))
        info.append(make("span", "행사 기간 밖 · 날짜 확인", "noticeText"));
      else if (event?.times && !event.times.includes(step.start))
        info.append(make("span", "공연 시작 시각 확인", "noticeText"));
      el.append(time, info, icon("pen"));
      li.append(el);
      const next = p.steps[i + 1];
      if (next && step.beach !== next.beach) {
        const gap = next.start - step.start - step.length;
        li.append(make("span", "이동 여유 " + gap + "분 · 교통편 확인", "gap"));
      }
      $("steps").append(li);
    });
    paintCards();
    paintOptions();
    protection();
  }
  $("day").onchange = (e) => {
    const date = e.target.value;
    if (!mutate((p) => (p.day = date))) e.target.value = plan().day;
  };
  $("undo").onclick = () => {
    if (!previous) return;
    book = previous;
    previous = null;
    persist();
    paint();
    toast("직전 변경을 되돌렸어요.");
  };
  function field(parent, key, text, value, attrs = {}) {
    const el = make("input");
    el.type = "text";
    el.id = key;
    Object.assign(el, attrs);
    el.value = value;
    const label = make("label", text);
    label.htmlFor = key;
    label.append(el);
    parent.append(label);
    return el;
  }
  function select(parent, key, text, options, value) {
    const el = make("select");
    el.id = key;
    for (const [v, title] of options) el.add(new Option(title, v));
    el.value = value;
    const label = make("label", text);
    label.htmlFor = key;
    label.append(el);
    parent.append(label);
    return el;
  }
  function saveForm(parent, text, action, del) {
    const row = make("div", undefined, "row actions");
    if (del) row.append(button("삭제", del, "trash", "danger"));
    const submit = make("button", text, "primary");
    submit.id = "confirm";
    submit.type = "submit";
    row.append(submit);
    parent.append(row);
    parent.onsubmit = (e) => {
      e.preventDefault();
      try {
        action();
      } catch (error) {
        warn(error.message);
      }
    };
  }
  function editTrip() {
    const p = plan();
    const b = modal("여행 정보"),
      form = make("form");
    b.append(form);
    const name = field(form, "title", "여행 이름", p.title, {
      required: true,
      maxLength: 42,
    });
    const date = field(form, "when", "여행 날짜", p.day, {
      type: "date",
      required: true,
      min: "2000-01-01",
      max: "2099-12-31",
    });
    const meeting = field(form, "where", "만날 곳 · 선택", p.meeting, {
      maxLength: 95,
      placeholder: "예) 광안역 5번 출구",
    });
    form.append(
      make(
        "p",
        "이 정보는 초대장에 들어갑니다. 개인 연락처는 적지 마세요.",
        "muted",
      ),
    );
    saveForm(form, "여행 수정", () => {
      if (
        mutate((t) => {
          t.title = name.value;
          t.day = date.value;
          t.meeting = meeting.value;
        })
      )
        close();
    });
  }
  $("editPlan").onclick = editTrip;
  function stepDialog(seed = {}) {
    const p = plan();
    const current = seed.id;
    const b = modal(current ? "일정 수정" : "일정 추가"),
      form = make("form");
    b.append(form);
    const event = B.eventFor(seed.event);
    const beach = select(
      form,
      "beach",
      "해변",
      B.beaches.map((b) => [b.id, b.name]),
      seed.beach || p.steps.at(-1)?.beach || B.beaches[0].id,
    );
    const title = field(
      form,
      "action",
      "일정 이름 · 초대장에 표시",
      seed.label || "해변 산책",
      { maxLength: 45, required: true },
    );
    const pair = make("div", undefined, "pair");
    form.append(pair);
    const length = seed.length || 60;
    const time = field(
      pair,
      "time",
      "시작 · 한국 시각",
      B.clock(seed.start ?? B.nextSlot(p.steps, length)),
      { type: "time", required: true },
    );
    const minutes = field(pair, "length", "머무는 시간 (분)", length, {
      type: "number",
      inputMode: "numeric",
      min: 5,
      max: 480,
      step: 1,
      required: true,
    });
    const hint = make("p", "", "muted");
    form.append(hint);
    const update = () => {
      try {
        const step = {
          start: B.minutes(time.value),
          length: Number(minutes.value),
        };
        hint.textContent =
          B.dayText(p.day) +
          " " +
          time.value +
          " ~ " +
          B.endText(step) +
          (step.start + step.length >= 1440 ? " · 자정 이후 종료" : "");
      } catch {
        hint.textContent = "시각을 확인하세요.";
      }
    };
    time.oninput = minutes.oninput = update;
    update();
    if (event) {
      form.append(
        make("p", event.name + " · " + event.info),
        link("주최 측 안내", event.url),
      );
      if (event.times) {
        const choices = make("div", undefined, "chips");
        event.times.forEach((n) =>
          choices.append(
            button(B.clock(n) + " 맞추기", () => {
              time.value = B.clock(n);
              update();
            }),
          ),
        );
        form.append(choices);
      }
    }
    const cost = field(
      form,
      "cost",
      "모두의 예상 경비 (원) · 비공개",
      seed.cost || 0,
      {
        type: "number",
        inputMode: "numeric",
        min: 0,
        max: 99999999,
        step: 1,
        required: true,
      },
    );
    const memo = field(form, "memo", "개인 메모 · 비공개", seed.memo || "", {
      maxLength: 140,
      placeholder: "내 수첩과 개인 백업에만 남습니다",
    });
    saveForm(
      form,
      current ? "수정 완료" : "일정 담기",
      () => {
        const value = {
          id: current || B.id(),
          start: B.minutes(time.value),
          length: +minutes.value,
          label: title.value,
          beach: beach.value,
          memo: memo.value,
          cost: +cost.value,
          event: event?.beach === beach.value ? event.id : "",
        };
        const ok = mutate((t) => {
          if (current)
            t.steps = t.steps.map((s) => (s.id === current ? value : s));
          else t.steps.push(value);
        });
        if (ok) {
          close();
          toast(current ? "일정을 수정했어요." : "내 일정에 담았어요.");
        }
      },
      current
        ? () => {
            if (
              mutate((t) => (t.steps = t.steps.filter((s) => s.id !== current)))
            ) {
              close();
              toast("일정을 삭제했어요. 직전 변경을 취소할 수 있어요.");
            }
          }
        : null,
    );
  }
  $("append").onclick = () => stepDialog();
  function partyDialog() {
    const p = plan(),
      calc = B.calculate(p);
    const b = modal("동행자 · " + calc.people + "명 확정");
    b.append(
      make(
        "p",
        "나를 포함해 참석이 확정된 사람만 경비를 나눕니다. 답변은 직접 받아 이 기기에 기록하세요. 별명과 답변은 초대장에 들어가지 않습니다.",
        "muted",
      ),
    );
    const options = [
      ["yes", "참석"],
      ["maybe", "미정"],
      ["no", "불참"],
    ];
    for (const g of p.guests) {
      const row = make("div", undefined, "guest");
      row.append(make("span", g.name));
      const answer = make("select");
      options.forEach(([v, n]) => answer.add(new Option(n, v)));
      answer.value = g.answer;
      label(answer, g.name + " 답변");
      answer.onchange = () => {
        if (
          mutate(
            (t) =>
              (t.guests.find((person) => person.id === g.id).answer =
                answer.value),
          )
        )
          partyDialog();
      };
      const remove = button(
        "",
        () => {
          if (
            mutate(
              (t) =>
                (t.guests = t.guests.filter((person) => person.id !== g.id)),
            )
          )
            partyDialog();
        },
        "trash",
      );
      label(remove, g.name + " 삭제");
      row.append(answer, remove);
      b.append(row);
    }
    const form = make("form");
    const pair = make("div", undefined, "pair");
    b.append(form);
    form.append(pair);
    const name = field(pair, "nickname", "별명", "", {
      required: true,
      maxLength: 18,
      placeholder: "이름 대신 별명",
    });
    const answer = select(pair, "reply", "참석 여부", options, "maybe");
    saveForm(form, "동행자 추가", () => {
      if (
        mutate((t) =>
          t.guests.push({ id: B.id(), name: name.value, answer: answer.value }),
        )
      )
        partyDialog();
    });
  }
  $("guests").onclick = partyDialog;
  function library() {
    const b = modal("내 여행 · " + book.plans.length + "/" + B.TRIPS);
    b.append(
      button("새 여행 만들기", () => newPlan(B.newTrip()), "plus", "primary"),
    );
    for (const p of book.plans) {
      const current = book.current === p.id;
      const row = make("div", undefined, "entry");
      const load = button("", () => {
        if (!current) mutate((_, all) => (all.current = p.id), false);
        close();
        show(true);
      });
      load.append(
        make("strong", p.title),
        make(
          "small",
          p.day +
            " · " +
            p.steps.length +
            "개 일정" +
            (current ? " · 열림" : ""),
        ),
      );
      const remove = button(
        "",
        () => {
          if (
            !confirm(
              "이 여행과 메모를 지울까요? 먼저 개인 백업을 받을 수 있어요.",
            )
          )
            return;
          if (
            mutate((_, all) => {
              all.plans = all.plans.filter((other) => other.id !== p.id);
              if (!all.plans.length) all.plans.push(B.newTrip());
              if (current) all.current = all.plans[0].id;
            })
          )
            library();
        },
        "trash",
      );
      label(remove, p.title + " 삭제");
      row.append(load, remove);
      b.append(row);
    }
    b.append(
      make(
        "p",
        "이 브라우저에만 보관합니다. 기기를 바꾸기 전에 각 여행을 파일로 저장하세요.",
        "muted",
      ),
    );
  }
  $("library").onclick = library;
  function download(value, type, ext) {
    const blob = new Blob([value], { type });
    const a = make("a");
    a.download =
      plan().day + "-" + plan().title.replace(/[\\/:*?"<>|.]/gu, "_") + ext;
    a.href = URL.createObjectURL(blob);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function savePrivate() {
    download(
      JSON.stringify(B.backup(plan())),
      "application/json",
      ".private.bada.json",
    );
  }
  function saveInvite() {
    download(
      JSON.stringify(B.invite(plan())),
      "application/json",
      ".invite.bada.json",
    );
  }
  function saveCalendar() {
    try {
      download(B.calendar(plan()), "text/calendar;charset=utf-8", ".ics");
    } catch (error) {
      warn(error.message);
    }
  }
  $("calendar").onclick = saveCalendar;
  function importPlan(trip, pub) {
    const b = modal(pub ? "여행 초대장" : "개인 백업 확인");
    const preview = make("pre", B.message(trip));
    b.append(
      preview,
      make(
        "p",
        pub
          ? "비용, 동행자와 개인 메모는 공유되지 않습니다."
          : "개인 정보와 비용이 포함된 백업입니다.",
        "muted",
      ),
    );
    const options = make("div", undefined, "row");
    options.append(
      button("닫기", close),
      button("새 여행으로 열기", () => newPlan(trip), "plus", "primary"),
    );
    b.append(options);
  }
  $("file").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 200000) throw Error();
      const raw = JSON.parse(await file.text());
      importPlan(B.restore(raw), raw.format === "bada-invite-v1");
    } catch {
      warn("열 수 없는 여행 파일입니다. 현재 수첩은 유지했습니다.");
    }
  };
  function tools() {
    const b = modal("저장 · 열기");
    const buttons = make("div", undefined, "choices");
    buttons.append(
      button("초대장 또는 개인 백업 열기", () => $("file").click(), "file"),
      button("현재 여행 개인 백업 · JSON", savePrivate, "down"),
      button("일정 달력 저장 · ICS", saveCalendar, "calendar"),
      button(
        "공유용 일정 인쇄",
        () => {
          close();
          window.print();
        },
        "printer",
      ),
    );
    b.append(
      buttons,
      make(
        "p",
        "개인 백업은 비용·별명·답변·개인 메모를 포함한 평문 파일입니다. 달력과 인쇄에는 공개 일정과 만날 장소만 넣습니다.",
        "muted",
      ),
    );
  }
  $("tools").onclick = tools;
  function invitation() {
    const p = plan();
    if (!p.steps.length) {
      toast("공유할 일정을 먼저 추가하세요.");
      return;
    }
    const b = modal("여행 초대장");
    const msg = B.message(p);
    const preview = make("textarea");
    preview.value = msg;
    preview.readOnly = true;
    preview.rows = Math.min(11, p.steps.length + 5);
    label(preview, "초대장 내용");
    b.append(preview);
    const text = make(
      "p",
      "여행 이름, 만날 곳과 일정 이름은 공개됩니다. 비용, 별명과 개인 메모는 제외했습니다.",
      "muted",
    );
    b.append(text);
    const copy = async (value) => {
      try {
        await navigator.clipboard.writeText(value);
        result.textContent = "복사했어요. 보낼 곳에 붙여 넣으세요.";
      } catch {
        preview.value = value;
        preview.select();
        result.textContent = "내용을 선택했어요. 기기에서 복사하세요.";
      }
    };
    const buttons = make("div", undefined, "choices");
    const result = make("p");
    result.setAttribute("role", "status");
    buttons.append(
      button("초대 문구 복사", () => copy(msg), "copy", "primary"),
      button("초대장 파일 저장 · JSON", saveInvite, "down"),
    );
    const shareURL = new URL(location.pathname, location.href);
    shareURL.search = "";
    shareURL.hash = "invite=" + B.fragment(p);
    if (location.protocol.startsWith("http") && shareURL.href.length <= 7900) {
      buttons.append(
        button("초대 링크 복사", () => copy(shareURL.href), "share"),
      );
    }
    if (typeof navigator.share === "function")
      buttons.append(
        button(
          "기기 공유 메뉴",
          () => navigator.share({ title: p.title, text: msg }).catch(() => {}),
          "out",
        ),
      );
    b.append(buttons, result);
    b.append(
      make(
        "p",
        "받은 분은 바다약속의 저장·열기에서 초대장 파일을 열 수 있어요. 모든 내용은 링크나 파일을 가진 사람이 읽을 수 있습니다.",
        "muted",
      ),
    );
    if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname))
      b.append(
        make(
          "p",
          "이 링크는 이 기기에서만 열립니다. 다른 사람에게는 초대 문구나 파일을 전달하세요.",
          "noticeText",
        ),
      );
  }
  $("invite").onclick = $("share").onclick = $("toInvite").onclick = invitation;
  $("about").onclick = () => {
    const b = modal("자료 출처 · 개인정보");
    b.append(
      make(
        "p",
        "부산광역시 해수욕장 현황, 비짓부산과 기장군의 교통·관광 정보, 부산시 및 주최 측 행사 공지를 2026.12.12에 확인해 요약했습니다. 해변별 안내와 행사 카드에 원문을 연결했습니다.",
      ),
    );
    b.append(
      link("부산시 해변 자료", B.links.city),
      link("국민안전24 물놀이 행동요령", B.links.safety),
    );
    b.append(
      make(
        "p",
        "행사는 일부만 수록합니다. 해변 날씨와 입수 가능 여부를 실시간으로 확인하지 않습니다. 현장 안내를 확인하고, 물에 빠진 사람을 보면 주위에 알리고 즉시 119로 신고하세요.",
      ),
    );
    b.append(
      make(
        "p",
        "여행과 동행 정보는 이 브라우저에 저장합니다. 별도 서버로 전송하지 않고 초대장을 자동으로 보내지도 않습니다. 외부 안내를 누르면 해당 사이트로 이동합니다.",
      ),
    );
    b.append(
      make(
        "p",
        "내 여행에서 개별 수첩을 지울 수 있습니다. 전체 삭제는 브라우저의 사이트 데이터 삭제를 이용하세요. 내려받은 파일은 별도로 관리하세요.",
      ),
    );
  };
  $("official").append(
    link("기상특보", B.links.warning),
    link("해상 예보", B.links.sea),
    link("국민안전24", B.links.safety),
  );
  function receive() {
    if (!location.hash.startsWith("#invite=")) return;
    const fragment = location.hash.slice(8);
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {}
    try {
      importPlan(B.parseLink(fragment), true);
    } catch {
      toast("초대 링크가 올바르지 않아요. 초대장 파일로 다시 열어 보세요.");
    }
  }
  window.addEventListener("hashchange", receive);
  paint();
  receive();
})();
