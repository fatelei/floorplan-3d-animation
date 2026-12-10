#!/usr/bin/env node
/**
 * Render a standalone floorplan 3D animation HTML directly into an MP4 video.
 *
 * Usage:
 *   node scripts/render_video.mjs --html user_floorplan_3d.html --output floorplan_3d.mp4 [--fps 30] [--width 1080] [--height 1920]
 *
 * Requirements:
 *   - playwright (npx playwright install chromium)
 *   - ffmpeg in PATH
 */

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].filter(Boolean);
  return candidates.find((p) => existsSync(p));
}

function parseArgs(argv) {
  const args = { fps: 30, width: 1080, height: 1920 };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--html') args.html = argv[++i];
    else if (k === '--output') args.output = argv[++i];
    else if (k === '--fps') args.fps = Number(argv[++i]);
    else if (k === '--width') args.width = Number(argv[++i]);
    else if (k === '--height') args.height = Number(argv[++i]);
  }
  if (!args.html || !args.output) {
    console.error('Usage: node render_video.mjs --html <input.html> --output <out.mp4> [--fps 30] [--width 1080] [--height 1920]');
    process.exit(1);
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  const { chromium } = await import('playwright-core');

  const htmlPath = resolve(args.html);
  const htmlContent = await readFile(htmlPath, 'utf-8');

  // Serve HTML over local ephemeral HTTP server
  const server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(htmlContent);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  const executablePath = findChrome();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ['--enable-webgl', '--ignore-gpu-blocklist']
  });
  const page = await browser.newPage({
    viewport: { width: args.width, height: args.height },
    deviceScaleFactor: 1
  });

  await page.goto(`http://127.0.0.1:${port}/?capture=1`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => typeof window.__setAnimationTime === 'function');

  const duration = await page.evaluate(() => window.__DURATION || 52.0);
  const totalFrames = Math.ceil(duration * args.fps);
  console.log(`Rendering ${totalFrames} frames (${duration}s @ ${args.fps}fps, ${args.width}x${args.height}) -> ${args.output}`);

  const ffmpeg = spawn('ffmpeg', [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-r', String(args.fps),
    '-i', '-',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '18',
    '-movflags', '+faststart',
    resolve(args.output)
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  const stage = page.locator('#stage-wrap');
  for (let f = 0; f < totalFrames; f++) {
    const t = f / args.fps;
    await page.evaluate((time) => window.__setAnimationTime(time), t);
    const jpg = await stage.screenshot({ type: 'jpeg', quality: 92 });
    if (!ffmpeg.stdin.write(jpg)) {
      await new Promise((r) => ffmpeg.stdin.once('drain', r));
    }
    if (f % args.fps === 0) {
      process.stdout.write(`\rProgress: ${Math.round((f / totalFrames) * 100)}% (${f}/${totalFrames})`);
    }
  }
  ffmpeg.stdin.end();
  await new Promise((r) => ffmpeg.on('close', r));

  await browser.close();
  server.close();
  console.log(`\nDone! Saved MP4 video to: ${resolve(args.output)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
