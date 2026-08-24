import { chromium } from "playwright";

const base = process.env.BASE_URL || "http://127.0.0.1:8080";
const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(base, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
await page.screenshot({ path: "/workspace/screenshots/design-home.png", fullPage: true });

await page.getByPlaceholder(/Octavia|VIN|kód/i).fill("Octavia 2.0 TDI CRLB");
await page.waitForTimeout(350);
await page.screenshot({ path: "/workspace/screenshots/design-suggest.png" });
await page.getByRole("button", { name: /Sestavit/i }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: "/workspace/screenshots/design-plan.png", fullPage: true });

await page.getByTitle("Motiv").click();
await page.waitForTimeout(250);
await page.screenshot({ path: "/workspace/screenshots/design-light.png", fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.getByTitle("Motiv").click();
await page.waitForTimeout(200);
await page.screenshot({ path: "/workspace/screenshots/design-mobile.png", fullPage: true });

const body = await page.locator("body").innerText();
console.log(JSON.stringify({ ok: body.includes("Mazací plán"), hasPlan: body.includes("Octavia") || body.includes("TDI") }));
await browser.close();
