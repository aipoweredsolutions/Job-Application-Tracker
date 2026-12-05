#!/usr/bin/env node
/**
 * Runs the browser fixtures in tools/tests without Kiro.
 *
 * One-time setup:
 *   npm install
 *   npx playwright install chromium
 *
 * Run every release check:
 *   npm run test:e2e
 *
 * Run a named fixture (the routing fixture is added automatically):
 *   npm run test:e2e -- 05-landing-backup
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.__JOBTRACK_ROOT__ = root;
const fixturesDir = path.join(root, 'tools', 'tests');
const all = ['00-route.js', '01-workflow.js', '02-features.js', '03-offline-import.js', '04-modules.js', '05-landing-backup.js', '06-resume.js', '07-migration.js'];
const requested = process.argv.slice(2).map((name) => name.endsWith('.js') ? name : `${name}.js`);
const fixtures = requested.length ? ['00-route.js', ...requested.filter((n) => n !== '00-route.js')] : all;

function loadFixture(name) {
  const file = path.join(fixturesDir, name);
  if (!fs.existsSync(file)) throw new Error(`Unknown fixture: ${name}`);
  const source = fs.readFileSync(file, 'utf8');
  const fn = vm.runInThisContext(`(${source}\n)`, { filename: file });
  if (typeof fn !== 'function') throw new Error(`${name} did not evaluate to a function.`);
  return fn;
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: 'allow' });
const page = await context.newPage();
let failures = 0;
try {
  for (const name of fixtures) {
    const fn = loadFixture(name);
    process.stdout.write(`\n=== ${name} ===\n`);
    const output = await fn(page);
    const text = String(output ?? '');
    process.stdout.write(`${text}\n`);
    if (/^(FAIL|ERROR)\b/m.test(text)) {
      failures++;
      process.stderr.write(`Fixture failed: ${name}\n`);
    }
  }
} catch (error) {
  failures++;
  console.error(error.stack || error);
} finally {
  await context.close();
  await browser.close();
}
process.exitCode = failures ? 1 : 0;
