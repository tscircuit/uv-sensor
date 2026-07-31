import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renders an honest disconnected raw UV dashboard", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>UV Stream — Live LTR390 Raw Monitor<\/title>/i);
  assert.match(html, /Not connected/);
  assert.match(html, /Connect Feather/);
  assert.match(html, /Export CSV/);
  assert.match(html, /Connect your Feather to begin/);
  assert.match(html, /Expected serial format: UV Raw: 12345/);
  assert.match(html, /Close or disconnect Thonny before connecting/);
  assert.doesNotMatch(html, /demo signal|try demo|stop demo/i);
});

test("validates compatible LTR390 raw output and reports failures", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(page, /UV Raw:\\s\*\(\[0-9\]\+/);
  assert.match(page, /const SENSOR_SCRIPT/);
  assert.match(page, /i2c\.writeto_mem\(address, MEAS_RATE, b"\\\\x04"\)/);
  assert.match(page, /i2c\.writeto_mem\(address, GAIN, b"\\\\x04"\)/);
  assert.match(page, /i2c\.writeto_mem\(address, MAIN_CTRL, b"\\\\x0A"\)/);
  assert.match(page, /raw_uv = data\[0\] \| \(data\[1\] << 8\) \| \(data\[2\] << 16\)/);
  assert.doesNotMatch(page, /uv_index|uvi|2300/i);
  assert.match(page, /writer\.write\(Uint8Array\.of\(13, 3, 3\)\)/);
  assert.match(page, /writer\.write\(Uint8Array\.of\(13, 1\)\)/);
  assert.match(page, /writer\.write\(encoder\.encode\(SENSOR_SCRIPT\)\)/);
  assert.match(page, /writer\.write\(Uint8Array\.of\(4\)\)/);
  assert.match(page, /ESPRESSIF_USB_VENDOR_ID = 0x303a/);
  assert.match(page, /filters: \[\{ usbVendorId: ESPRESSIF_USB_VENDOR_ID \}\]/);
  assert.match(page, /Stop and disconnect Thonny first/);
  assert.match(page, /did not start the LTR390 program within 5 seconds/);
  assert.match(page, /not running the compatible LTR390 script/);
  assert.match(page, /The Feather reported a sensor error/);
  assert.match(page, /stopped sending raw UV readings/);
  assert.match(page, /DEFAULT_CHART_MIN_RAW = 0/);
  assert.match(page, /DEFAULT_CHART_MAX_RAW = 30_000/);
  assert.match(page, /18× gain · 500 ms interval/);
  assert.match(page, /<strong>20 bit<\/strong>/);
  assert.match(page, /Graph lower bound in raw UV counts/);
  assert.match(page, /Graph upper bound in raw UV counts/);
  assert.match(page, /upper bound must be greater than the lower bound/i);
  assert.match(page, /"timestamp,raw_uv_count"/);
  assert.match(page, /type: "text\/csv;charset=utf-8"/);
  assert.match(page, /link\.download = `uv-raw-readings-/);
  assert.match(page, /disabled=\{!hasReadings\}/);
  assert.match(page, /<RawUvChart[\s\S]*minRaw=\{chartMinRaw\}[\s\S]*maxRaw=\{chartMaxRaw\}/);
  assert.match(page, /role="alert"/);
  assert.doesNotMatch(page, /demoMode|Math\.random|Try demo|Demo signal/);
  assert.doesNotMatch(page, /Confirm that device\/main\.py is running/);
  assert.match(css, /\.status-dot\.error/);
  assert.match(css, /\.empty-chart\.error/);
  assert.doesNotMatch(css, /text-overflow:\s*ellipsis/);
});
