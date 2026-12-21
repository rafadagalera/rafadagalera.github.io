const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
let browser, server, url;
before(async () => {
  server = spawn(
    "python3",
    ["-u", "-m", "http.server", "0", "--bind", "127.0.0.1"],
    { stdio: ["ignore", "pipe", "ignore"] },
  );
  const [out] = await once(server.stdout, "data");
  url =
    process.env.SITE_URL ||
    "http://127.0.0.1:" + out.toString().match(/port (\d+)/)[1] + "/";
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || undefined,
  });
});
after(async () => {
  await browser?.close();
  server?.kill();
});
for (const width of [360, 1280]) {
  test("Portfolio navigation at " + width, async () => {
    const p = await browser.newPage({
      viewport: { width, height: 860 },
      reducedMotion: "reduce",
    });
    await p.goto(url);
    assert.equal(await p.locator("#work article").count(), 5);
    assert.equal(await p.locator("#motion").isVisible(), false);
    for (const item of await p.locator("summary").all()) await item.click();
    assert.equal(await p.locator("details[open]").count(), 4);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await p.locator('a[href="./pluvia/"]').click();
    await p.waitForSelector(".bar");
    assert.equal(await p.locator("form").isVisible(), false);
    await p.selectOption("#metric", "dias");
    await p.selectOption("#month", "2");
    assert.equal(await p.locator("#year option").count(), 6);
    await p.selectOption("#year", "2020");
    assert.match(await p.locator("h2").innerText(), /2020/);
    assert.match(await p.locator("main > p").first().innerText(), /210.432/);
    await p.selectOption("#year", "2025");
    const rows = await p.locator(".line b").allTextContents();
    assert.equal(rows.length, 4);
    assert.ok(rows.every((x) => parseInt(x) <= 28));
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await p.close();
  });
}
test("Motion control and simulator deep link", async () => {
  const p = await browser.newPage({ reducedMotion: "no-preference" });
  await p.goto(url);
  await p.click("#motion");
  assert.equal(
    await p.locator(".hero svg").evaluate((e) => e.style.animationPlayState),
    "paused",
  );
  await p.click("a.preview");
  await p.waitForSelector(".lab");
  await p.getByText("Cenários de inflação").click();
  assert.match(await p.locator(".total").innerText(), /mediano/);
  await p.close();
});
