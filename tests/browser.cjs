const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { chromium, firefox, webkit } = require("playwright");
const engineName = process.env.ENGINE || "chromium";
const browserType = [chromium, firefox, webkit].find((b) => b.name() === engineName);
if (!browserType) throw Error("ENGINE must be chromium, firefox or webkit");
const { pathToFileURL } = require("node:url");
const path = require("node:path"),
  fs = require("node:fs/promises");
const http = require("node:http");
const root = path.resolve(__dirname, "..");
let url, browser, server;
const isBundle = process.env.BADA_BUNDLE === "1";
const allowed = [
  "index.html",
  "styles.css",
  "scripts/plan.js",
  "scripts/app.js",
  "data/beachData.js",
  "scripts/art.js",
  "data/mark.svg",
];
before(async () => {
  browser = await browserType.launch({
    channel: engineName === "chromium" ? process.env.PLAYWRIGHT_CHANNEL : undefined,
  });
  server = http.createServer(async (req, res) => {
    const item = req.url === "/" ? "index.html" : req.url.slice(1);
    if (!allowed.includes(item)) {
      res.writeHead(404);
      res.end();
      return;
    }
    const type = {
      ".html": "text/html",
      ".css": "text/css",
      ".svg": "image/svg+xml",
      ".js": "text/javascript",
    }[path.extname(item)];
    res.writeHead(200, { "Content-Type": type + ";charset=utf-8" });
    res.end(
      await fs.readFile(
        path.join(root, isBundle ? "dist/BadaBusan.html" : item),
      ),
    );
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  url = "http://127.0.0.1:" + server.address().port + "/";
});
after(async () => {
  server?.close();
  await browser?.close();
});
const scenario = (name, run, width = 1280) =>
  test(name, async () => {
    const context = await browser.newContext({
      viewport: { width, height: 890 },
      timezoneId: "America/Los_Angeles",
      locale: "ko-KR",
    });
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (text) => (window.__copy = text) },
      });
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (req) => {
      if (!req.url().startsWith(url) && !req.url().startsWith("file:"))
        errors.push("외부 요청");
    });
    page.setDefaultTimeout(9000);
    try {
      await run(page, context);
      assert.deepEqual(errors, []);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
    } finally {
      await context.close();
    }
  });
async function download(page, loc) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    loc.click(),
  ]);
  return {
    name: file.suggestedFilename(),
    text: await fs.readFile(await file.path(), "utf8"),
  };
}
const btn = (p, name) => p.getByRole("button", { name, exact: true });
const add = async (p) => {
  await p.locator(".add").first().click();
  await p.fill("#action", "해운대 만나기");
  await p.fill("#cost", "27001");
  await p.fill("#memo", "메모확인");
  await p.click("#confirm");
};
const json = (value) => ({
  name: "data.json",
  mimeType: "application/json",
  buffer: Buffer.from(value),
});
scenario("기존 찜 가져오기, 지역 검색, 테마와 빈 상태 해제", async (p) => {
  await p.addInitScript(() =>
    localStorage.setItem("favorite-beaches", '["haeundae","old"]'),
  );
  await p.goto(url);
  await p.click("#hearts");
  assert.equal(await p.locator(".card").count(), 1);
  await btn(p, "해운대 해수욕장 찜").click();
  await btn(p, "전체 보기").click();
  assert.equal(await p.locator(".card").count(), 8);
  await p.fill("#query", "기 장 군");
  assert.equal(await p.locator(".card").count(), 2);
  await btn(p, "야경").click();
  assert.equal(await p.locator(".card").count(), 0);
  await btn(p, "전체 보기").click();
  await p.locator(".detail").first().click();
  await btn(p, "동백섬 쪽으로 걷기").click();
  assert.equal(await p.inputValue("#action"), "동백섬 쪽으로 걷기");
});
scenario(
  "이름과 만날 곳, 겹치는 일정 수정, 삭제와 복구·새로고침",
  async (p) => {
    await p.goto(url);
    await p.click("#editPlan");
    await p.fill("#title", "함께 가요");
    await p.fill("#where", "지하철역");
    await p.click("#confirm");
    await add(p);
    await p.click("#append");
    await p.fill("#time", "11:30");
    await p.click("#confirm");
    assert.match(await p.innerText("#error"), /겹쳐요/);
    await p.fill("#time", "12:00");
    await p.click("#confirm");
    await p.locator(".stop").first().click();
    await p.click(".danger");
    assert.equal(await p.innerText("#count"), "1곳");
    await p.click("#undo");
    await p.reload();
    assert.equal(await p.innerText("#count"), "2곳");
    assert.equal(await p.innerText("#name"), "함께 가요");
    assert.match(await p.innerText("#meeting"), /지하철역/);
  },
);
scenario("특정 날짜 행사, 이튿날 종료와 범위 밖 경고", async (p) => {
  await p.goto(url);
  await p.click("#events");
  await p.fill("#eventDay", "2026-12-31");
  await p
    .locator(".option")
    .filter({ hasText: "2027 카운트다운" })
    .locator("button")
    .click();
  await p.click("#confirm");
  assert.match(await p.innerText("#steps"), /다음 날 00:10/);
  await p.fill("#day", "2027-02-01");
  assert.equal(await p.innerText("#eventCount"), "0");
  assert.match(await p.innerText("#steps"), /행사 기간 밖/);
});
scenario(
  "동행자 응답 변경, 공유·달력·인쇄에서 개인 정보 제외, 백업 복원",
  async (p, ctx) => {
    await p.goto(url);
    await add(p);
    await p.click("#guests");
    await p.fill("#nickname", "동행확인");
    await p.click("#confirm");
    await p.selectOption(".guest select", "yes");
    await p.click("#close");
    assert.equal(await p.innerText("#split"), "13,500원 · 남음 1원");
    const privateText = /동행확인|메모확인|27,?001|13,?500|확정 2명/;
    const calendar = await download(p, p.locator("#calendar"));
    assert.doesNotMatch(calendar.text, privateText);
    assert.match(calendar.text, /해운대 만나기/);
    await p.click("#share");
    await btn(p, "초대 문구 복사").click();
    assert.doesNotMatch(await p.evaluate(() => window.__copy), privateText);
    const invitation = await download(p, btn(p, "초대장 파일 저장 · JSON"));
    assert.doesNotMatch(invitation.text, privateText);
    await btn(p, "초대 링크 복사").click();
    const dest = await p.evaluate(() => window.__copy);
    await p.click("#close");
    await p.click("#tools");
    const backup = await download(p, btn(p, "현재 여행 개인 백업 · JSON"));
    assert.match(backup.name, /\.private\.bada\.json$/);
    assert.match(backup.text, /동행확인/);
    assert.match(backup.text, /메모확인/);
    await p.setInputFiles("#file", json(backup.text));
    await btn(p, "새 여행으로 열기").click();
    assert.equal(await p.innerText("#sum"), "27,001원");
    await p.emulateMedia({ media: "print" });
    const printed = await p.innerText("body");
    assert.match(printed, /해운대 만나기/);
    assert.doesNotMatch(printed, privateText);
    await p.emulateMedia({ media: "screen" });
    await p.goto(dest);
    await p.waitForSelector("#modal[open]");
    assert.doesNotMatch(await p.innerText("pre"), privateText);
    assert.equal(new URL(p.url()).hash, "");
    await btn(p, "새 여행으로 열기").click();
    assert.equal(await p.innerText("#sum"), "0원");
    await p.click("#library");
    assert.equal(await p.locator(".entry").count(), 3);
  },
);
scenario("잘못된 파일, 큰 파일, 잘못된 링크에서 기존 여행 보존", async (p) => {
  await p.goto(url);
  await add(p);
  for (const value of ["{", "{}", " ".repeat(200001)]) {
    await p.click("#tools");
    await p.setInputFiles("#file", json(value));
    await p.waitForSelector("#error:visible");
    await p.click("#close");
  }
  await p.goto(url + "#invite=broken");
  await p.waitForFunction(() =>
    document.querySelector("#toast").textContent.includes("올바르지"),
  );
  assert.equal(await p.innerText("#sum"), "27,001원");
});
scenario(
  "두 탭에서 자동 저장이 충돌하면 먼저 변경한 쪽 보존",
  async (p, ctx) => {
    await p.goto(url);
    const other = await ctx.newPage();
    await other.goto(url);
    await add(p);
    await other.waitForSelector("#conflict:visible");
    await other.click("#append");
    await other.click("#confirm");
    await p.reload();
    assert.equal(await p.innerText("#sum"), "27,001원");
  },
);
scenario("저장 차단 환경에서 개인 파일 내려받기", async (p) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("사용 불가");
      },
    }),
  );
  await p.goto(url);
  await add(p);
  const file = await download(p, p.locator("#conflict button"));
  assert.equal(JSON.parse(file.text).trip.steps[0].cost, 27001);
});
scenario(
  "좁은 화면에서 추천 코스, 저장된 여행 선택과 인쇄",
  async (p) => {
    await p.goto(url);
    await p.click("#ideas");
    await btn(p, "새 여행으로 시작").nth(1).click();
    assert.equal(await p.innerText("#count"), "3곳");
    await p.click("#toPlaces");
    await p.emulateMedia({ media: "print" });
    const visible = await p.innerText("body");
    assert.match(visible, /동측 해안 산책로/);
    assert.doesNotMatch(visible, /추천 코스|경비/);
    await p.emulateMedia({ media: "screen" });
    await p.click("#library");
    await p.locator(".entry button:first-child").last().click();
    assert.equal(await p.innerText("#count"), "0곳");
  },
  320,
);
scenario(
  "단일 HTML 직접 실행과 여행 파일 재열기",
  async (p) => {
    await p.goto(pathToFileURL(path.join(root, "dist/BadaBusan.html")).href);
    await add(p);
    await p.click("#toInvite");
    assert.equal(await btn(p, "초대 링크 복사").count(), 0);
    const file = await download(p, btn(p, "초대장 파일 저장 · JSON"));
    await p.click("#close");
    await p.setInputFiles("#file", json(file.text));
    await btn(p, "새 여행으로 열기").click();
    assert.match(await p.innerText("#steps"), /해운대 만나기/);
    assert.equal(await p.innerText("#sum"), "0원");
  },
  390,
);
