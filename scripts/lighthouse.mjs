/**
 * Run Lighthouse against a running instance and print category scores.
 *
 * Usage:
 *   bun run build && bun run start   (terminal 1, local production server)
 *   bun run lighthouse               (terminal 2, defaults to localhost:3000)
 *   bun run lighthouse https://staging.example.com
 *
 * Requires a local Chrome/Chromium install (set CHROME_PATH if needed).
 * Lighthouse itself is fetched ephemerally via `bunx`, not pinned as a
 * devDependency, because it is an occasional audit tool, not build input.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const url = process.argv[2] || process.env.LIGHTHOUSE_URL || 'http://localhost:3000'
const reportPath = 'lighthouse-report.json'

const result = spawnSync(
  'bunx',
  [
    'lighthouse',
    url,
    `--output-path=${reportPath}`,
    '--output=json',
    '--chrome-flags=--headless=new --disable-features=CrossOriginOpenerPolicy',
    '--only-categories=performance,accessibility,best-practices,seo',
    '--quiet',
  ],
  { stdio: 'inherit', shell: process.platform === 'win32' }
)

if (result.status !== 0 || !existsSync(reportPath)) {
  console.error(`Lighthouse failed for ${url} (is the server running?)`)
  process.exit(result.status ?? 1)
}

const report = JSON.parse(readFileSync(reportPath, 'utf8'))
for (const [id, category] of Object.entries(report.categories)) {
  const score = Math.round((category.score ?? 0) * 100)
  console.log(`${id}: ${score}/100`)
}
console.log(`Full JSON report: ${reportPath}`)
