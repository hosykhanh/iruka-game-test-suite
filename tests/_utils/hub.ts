import type { Page } from "@playwright/test";

export async function hubLoadGameAndInit(page: Page, gameUrl: string) {
  await page.evaluate((url) => {
    (window as any).__hubTest.setOriginAny();
    (window as any).__hubTest.clearLogs();
    (window as any).__hubTest.setGameUrl(url);
    (window as any).__hubTest.sendInit();
  }, gameUrl);
}

export async function hubWaitForType(page: Page, type: string, timeout = 15_000) {
  await page.waitForFunction(
    (t) => {
      const logs = (window as any).__hubTest.getLogs();
      return logs.some((x: any) => x.dir === "GAME → HUB" && x.msg?.type === t);
    },
    type,
    { timeout }
  );
}

export async function hubDumpArtifacts(page: Page) {
  return await page.evaluate(() => (window as any).__hubTest.dumpArtifacts());
}
