// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async H01(page, entry = '[data-level="1"]') {
    const state = async () => [await page.textContent("#ap"), await page.textContent("#turn"),
      await page.textContent("#power"), await page.isEnabled("#undo")];
    await page.click("#welcome-tutorial");
    await page.locator("#welcome-dialog").waitFor({state:"hidden"});
    await page.click('[data-unit="R"]');
    await page.click("#skill-mode");
    const board = page.locator("#board");
    await board.focus();
    for (const [axis, target, minus, plus] of [["x", 3, "Left", "Right"], ["y", 4, "Up", "Down"]]) {
      const delta = target - Number(await board.getAttribute("data-cursor-" + axis));
      for (let n = 0; n < Math.abs(delta); n++) await board.press("Arrow" + (delta < 0 ? minus : plus));
    }
    await board.press("Enter");
    const expected = await state();
    assert.equal(expected.at(-1), true);
    await page.reload();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.locator("#welcome-dialog[open]").waitFor();
    await page.locator("#welcome-restore").press("Enter");
    await page.locator("#welcome-dialog").waitFor({state:"hidden"});
    assert.deepEqual(await state(), expected);
    await page.click("#campaign");
    await page.click(entry);
    assert.deepEqual(await state(), expected);
    await page.reload();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.locator("#welcome-dialog[open]").waitFor();
    await page.locator(entry === "#start-tutorial" ? "#welcome-tutorial" : "#welcome-restore").press("Enter");
    await page.locator("#welcome-dialog").waitFor({state:"hidden"});
    assert.deepEqual(await state(), expected);
    await page.click("#restart");
    assert.equal(await page.isEnabled("#undo"), false);
  },
  async I01(page) {
    await checks.H01(page, "#start-tutorial");
  },
};
