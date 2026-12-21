import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'src'
const PATTERN = /(?:eslint|oxlint)-disable(?:-next-line|-line)?|@ts-(?:ignore|nocheck|expect-error)\b/

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, files)
    else if (/\.[cm]?[jt]sx?$/.test(name)) files.push(path)
  }
  return files
}

let failed = false
for (const file of walk(ROOT)) {
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, index) => {
    if (!PATTERN.test(line)) return
    failed = true
    console.error(
      `${file}:${index + 1}: lint suppression is banned. Remove this comment and fix the warning it hides.`,
    )
  })
}

if (failed) process.exit(1)
