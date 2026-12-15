const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { resolve } = require("node:path");

(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
        args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-background-networking",
            "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", "--no-proxy-server"]
    });
    try {
        for (const width of [320, 390, 768, 1440]) {
            const page = await browser.newPage({ viewport: { width, height: 960 } });
            await page.route(/^https?:/, route => new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort());
            await page.goto("http://127.0.0.1:18876/");
            assert.match(await page.locator("h1").innerText(), /Your BYD\.\s+On your wrist\./);
            assert.equal(await page.getByRole("main").count(), 1);
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
            await page.keyboard.press("Tab");
            assert.equal(await page.evaluate(() => document.activeElement.textContent), "Skip to content");
            await Promise.all([page.waitForURL("**/#main"), page.keyboard.press("Enter")]);
            assert.equal(new URL(page.url()).hash, "#main");
            assert.equal(await page.evaluate(() => document.activeElement.id), "main");
            assert.equal(await page.getByRole("heading", { name: "Garmin and BYD compatibility" }).count(), 1);
            assert.equal(await page.getByRole("img", { name: /sample range/ }).count(), 1);
            if (process.env.SCREENSHOTS_DIR && [390, 1440].includes(width)) {
                await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); });
                await page.screenshot({path: resolve(process.env.SCREENSHOTS_DIR, "home-" + width + ".png"), fullPage: true});
            }
            await page.close();
            console.log("PASS", width, "px");
        }
    } finally {
        await browser.close();
    }
})().catch(err => { console.error(err); process.exitCode = 1; });
