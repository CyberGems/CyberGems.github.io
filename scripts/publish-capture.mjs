import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

/**
 * Publishes one manual capture into the public gallery.
 *
 * Apps without a capture script (SUITE-CAPTURES "Per-app capture tooling")
 * produce their PNGs by driving the real build by hand; this helper turns one
 * PNG into the published WebP at the dimensions the screenshots log already
 * records, and rewrites that row's weight so log and file can never drift.
 * It refuses to distort: a source aspect that does not match the logged size
 * fails instead of resizing.
 *
 * Usage: node scripts/publish-capture.mjs --app <slug> --view <view> --lang <lang> --png <file> [--date YYYY-MM-DD] [--dry-run]
 */

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const logPath = path.join(root, 'docs', 'screenshots-log.md')

function parseArgs(argv) {
  const opts = { app: null, view: null, lang: null, png: null, date: null, dryRun: false }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--app' && argv[i + 1]) opts.app = argv[++i]
    else if (arg === '--view' && argv[i + 1]) opts.view = argv[++i]
    else if (arg === '--lang' && argv[i + 1]) opts.lang = argv[++i]
    else if (arg === '--png' && argv[i + 1]) opts.png = argv[++i]
    else if (arg === '--date' && argv[i + 1]) opts.date = argv[++i]
    else if (arg === '--dry-run') opts.dryRun = true
  }
  for (const key of ['app', 'view', 'lang', 'png']) {
    if (!opts[key]) throw new Error(`Missing --${key}`)
  }
  return opts
}

/** Finds the log row whose file cell points at this app/view/lang WebP. */
function findRow(lines, fileCell) {
  const index = lines.findIndex((line) => line.includes(`\`${fileCell}\``))
  if (index === -1) throw new Error(`No screenshots-log row references ${fileCell}`)
  return index
}

function scaleSize(line) {
  const match = line.match(/\((\d+)x(\d+)\)/)
  if (!match) throw new Error('The log row has no (WxH) size in its scale column')
  return { width: Number(match[1]), height: Number(match[2]) }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  const fileCell = `public/screenshots/${opts.app}/${opts.view}-${opts.lang}.webp`
  const absolute = path.join(root, fileCell)
  const lines = fs.readFileSync(logPath, 'utf8').split('\n')
  const index = findRow(lines, fileCell)
  const target = scaleSize(lines[index])

  const source = sharp(opts.png)
  const meta = await source.metadata()
  // Refuse distortion: the manual capture must already match the logged aspect.
  if (meta.width !== target.width || meta.height !== target.height) {
    const aspectOk = Math.abs(meta.width / meta.height - target.width / target.height) < 0.01
    if (!aspectOk) {
      throw new Error(`${opts.png} is ${meta.width}x${meta.height} but the log records ${target.width}x${target.height}; capture at the published aspect first`)
    }
    // Same aspect, different scale: a clean lanczos resize is lossless enough
    // for the gallery and keeps the logged dimensions true.
  }

  let image = source
  if (meta.width !== target.width || meta.height !== target.height) {
    image = image.resize(target.width, target.height, { kernel: 'lanczos3' })
  }
  const buffer = await image.webp({ lossless: true, effort: 6 }).toBuffer()
  const weight = (buffer.length / 1024).toFixed(1)

  if (opts.dryRun) {
    console.log(`DRY-RUN ${fileCell}: ${target.width}x${target.height}, ${weight} KB (source ${meta.width}x${meta.height})`)
    return
  }

  fs.writeFileSync(absolute, buffer)
  const cells = lines[index].split('|')
  // Column layout: '', app, view, lang, version, theme, scale, date, file, weight, ...
  const dateIndex = 7
  const weightIndex = 9
  if (opts.date) cells[dateIndex] = ` ${opts.date} `
  cells[weightIndex] = ` ${weight} KB `
  lines[index] = cells.join('|')
  fs.writeFileSync(logPath, lines.join('\n'))
  console.log(`Published ${fileCell}: ${target.width}x${target.height}, ${weight} KB; log row updated`)
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})