// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

export const checks = {
  async N11(page) {
    await page.locator("#welcome-tutorial").click();
    await page.setViewportSize({width:320,height:844});
    await page.locator("#board").focus();
    let seen = 0;
    for (let i = 0; i < 30 && seen < 5; i++) {
      await page.keyboard.press(seen >= 3 ? "Shift+Tab" : "Tab");
      const item = page.locator("#units :focus");
      if (!await item.count()) continue;
      await page.waitForTimeout(90);
      const visible = await item.evaluate(el => {
        const rect = el.getBoundingClientRect(), top = document.querySelector(".action-strip").getBoundingClientRect().top;
        return rect.top >= 0 && rect.bottom <= Math.min(top, innerHeight) &&
          el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
      });
      assert.ok(visible, "Focused unit must be visible above the command bar");
      seen++;
    }
    assert.equal(seen, 5);
  },
};
