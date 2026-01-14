import { test, expect } from "@playwright/test";
import { mustEnv, withE2E } from "./_utils/env";
import { hubLoadGameAndInit, hubWaitForType } from "./_utils/hub";
import { getGameFrame } from "./_utils/frame";
import { attachArtifactsOnFailure } from "./_utils/artifacts";

test("Smoke: __irukaSpy + __irukaTest tồn tại (e2e=1)", async ({ page }, testInfo) => {
  const GAME_URL = mustEnv("GAME_URL");
  const HUB_URL = process.env.HUB_URL || "http://127.0.0.1:4173/hub.html";

  await page.goto(HUB_URL);
  await hubLoadGameAndInit(page, withE2E(GAME_URL));

  // đợi READY trước cho chắc iframe xong init
  await hubWaitForType(page, "READY", 15_000);

  const frame = await getGameFrame(page);

  try {
    await frame.waitForFunction(() => !!(window as any).__irukaSpy, null, { timeout: 15_000 });
    await frame.waitForFunction(() => !!(window as any).__irukaTest, null, { timeout: 15_000 });
  } finally {
    await attachArtifactsOnFailure({ page, frame, testInfo });
  }
});

test("Conformance: wrong/correct/hint counts + finish → COMPLETE", async ({ page }, testInfo) => {
  const GAME_URL = mustEnv("GAME_URL");
  const HUB_URL = process.env.HUB_URL || "http://127.0.0.1:4173/hub.html";

  await page.goto(HUB_URL);
  await hubLoadGameAndInit(page, withE2E(GAME_URL));
  await hubWaitForType(page, "READY", 15_000);

  const frame = await getGameFrame(page);

  try {
    await frame.waitForFunction(() => !!(window as any).__irukaSpy, null, { timeout: 15_000 });
    await frame.waitForFunction(() => !!(window as any).__irukaTest, null, { timeout: 15_000 });

    // reset spy
    await frame.evaluate(() => (window as any).__irukaSpy.reset());

    // drive
    await frame.evaluate(() => {
      const drv = (window as any).__irukaTest;
      drv.makeWrong(2);
      drv.makeCorrect(3);
      drv.useHint(1);
      drv.finish();
    });

    const summary = await frame.evaluate(() => (window as any).__irukaSpy.getSummary());
    expect(summary["stats:recordWrong"]).toBe(2);
    expect(summary["stats:recordCorrect"]).toBe(3);
    expect(summary["stats:addHint"]).toBe(1);

    // SDK có thể log sendEvent: nếu bạn đã spyPush ở createGameSdk
    expect(summary["sdk:sendEvent"] ?? 0).toBeGreaterThan(0);

    // Hub phải nhận COMPLETE
    await hubWaitForType(page, "COMPLETE", 15_000);
  } finally {
    await attachArtifactsOnFailure({ page, frame, testInfo });
  }
});
