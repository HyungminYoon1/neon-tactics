// Playwright checks. Supply a fresh page at the app root for each case.
// W08 uses a context where localStorage writes fail.
import assert from "node:assert/strict";

export const checks = {
  async W08(page) {
    await page.locator('#welcome-tutorial').click();
    await page.locator('[data-unit=R]').click();
    await page.locator('#skill-mode').click();
    const board = page.locator('#board');
    await board.focus();
    for (const [axis,target,positive,negative] of [['x',3,'ArrowRight','ArrowLeft'],['y',4,'ArrowDown','ArrowUp']]) {
      const offset = target-Number(await board.getAttribute('data-cursor-'+axis));
      for(let i=0;i<Math.abs(offset);i++) await page.keyboard.press(offset>0?positive:negative);
    }
    await page.keyboard.press('Enter');
    const warning = page.getByText(/저장 불가|저장하지 못/).first();
    await warning.waitFor();
    const box = await warning.boundingBox();
    assert.ok(box.y>=0 && box.y+box.height<=page.viewportSize().height,'Save failure must be visible without scrolling');
  }
};
