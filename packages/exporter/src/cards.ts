/**
 * Draw the link-preview picture of every object with the viewer's own renderer,
 * in a headless Chrome. Set CHROME to use a particular browser.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { build, preview } from 'vite';
import { assets } from '@polysino/assets';
import { root } from './paths.ts';

const BROWSERS = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];

/** Start a private Chrome and return a function that runs an expression in its page. */
async function openPage(url: string, profile: string) {
  const binary = process.env.CHROME ?? BROWSERS.find((p) => existsSync(p));
  if (!binary) throw new Error('no Chrome found');
  // Software rendering is enough where there is no graphics card, as on a build server.
  const chrome = spawn(binary, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--enable-unsafe-swiftshader', '--lang=en-US',
    // Build servers often forbid the sandbox. The page is our own.
    ...(process.env.CI ? ['--no-sandbox'] : []), url],
    { stdio: ['ignore', 'ignore', 'pipe'] });
  const closed = new Promise<void>((done) => chrome.on('close', () => done()));
  const close = () => { chrome.kill(); return closed; };
  try {
    const endpoint = await new Promise<string>((done, fail) => {
      let log = '';
      chrome.stderr.on('data', (data) => {
        log += data;
        const found = log.match(/ws:\/\/([^/]+)\//);
        if (found) done(found[1]!);
      });
      chrome.on('error', fail);
      chrome.on('close', () => fail(new Error('Chrome stopped: ' + log.slice(-400))));
    });
    const pages = await (await fetch(`http://${endpoint}/json`)).json() as { type: string; webSocketDebuggerUrl: string }[];
    const socket = new WebSocket(pages.find((p) => p.type === 'page')!.webSocketDebuggerUrl);
    await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error('no connection to Chrome')); });
    let id = 0;
    const waiting = new Map<number, (message: { result?: { result: { value: unknown }; exceptionDetails?: { exception?: { description?: string } } }; error?: { message: string } }) => void>();
    socket.onmessage = (event) => { const message = JSON.parse(String(event.data)); waiting.get(message.id)?.(message); };
    const run = <T>(expression: string) => new Promise<T>((done, fail) => {
      const timer = setTimeout(() => fail(new Error('Chrome did not answer in 60 seconds')), 60_000);
      waiting.set(++id, ({ result, error }) => {
        clearTimeout(timer);
        const problem = error?.message ?? result?.exceptionDetails?.exception?.description;
        if (problem) fail(new Error(problem));
        else done(result!.result.value as T);
      });
      socket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    return { run, close };
  } catch (error) {
    await close();
    throw error;
  }
}

/** Write `<id>.jpg` for every object. */
export async function drawCards(outDir: string) {
  await mkdir(outDir, { recursive: true });
  const temp = await mkdtemp(join(tmpdir(), 'polysino-cards-'));
  const viewer = join(root, 'packages/viewer');
  const bundle = join(temp, 'site');
  // A real build: the development server reloads the page when it first meets a dependency.
  await build({ root: viewer, logLevel: 'error', build: { outDir: bundle, emptyOutDir: true, rollupOptions: { input: join(viewer, 'card.html') } } });
  const site = await preview({ root: viewer, logLevel: 'error', build: { outDir: bundle }, preview: { port: 0, host: '127.0.0.1' } });
  try {
    const { port } = site.httpServer.address() as { port: number };
    const page = await openPage(`http://127.0.0.1:${port}/card.html`, join(temp, 'profile'));
    try {
      // Ask from outside: while the browser is still opening the page, a question may fail along with the page it was put to.
      for (const started = Date.now(); !(await page.run<boolean>('Boolean(window.drawCard)').catch(() => false)); await sleep(100)) {
        if (Date.now() - started > 45_000) throw new Error('the page that draws the pictures did not load');
      }
      for (const { meta } of assets) {
        const url = await page.run<string>(`window.drawCard(${JSON.stringify(meta.id)})`);
        await writeFile(join(outDir, meta.id + '.jpg'), Buffer.from(url.split(',')[1]!, 'base64'));
      }
    } finally {
      await page.close();
    }
  } finally {
    await site.close();
    await rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
