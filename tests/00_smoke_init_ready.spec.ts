import { test, expect } from "@playwright/test";
import { mustEnv, withE2E } from "./_utils/env";
import { hubLoadGameAndInit, hubWaitForType } from "./_utils/hub";
import { attachArtifactsOnFailure } from "./_utils/artifacts";

test("Smoke: INIT → READY", async ({ page }, testInfo) => {
  const GAME_URL = mustEnv("GAME_URL");
  const HUB_URL = process.env.HUB_URL || "http://127.0.0.1:5500/iruka-game-test-suite/public/hub.html";

  await page.goto(HUB_URL);

  const gameUrl = withE2E(GAME_URL);
  await hubLoadGameAndInit(page, gameUrl);

  try {
    await hubWaitForType(page, "READY", 15_000);
    expect(true).toBeTruthy();
  } finally {
    await attachArtifactsOnFailure({ page, testInfo });
  }
});
