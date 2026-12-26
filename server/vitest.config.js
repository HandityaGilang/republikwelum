import fs from 'node:fs'
import path from 'node:path'
import {cloudflareTest, readD1Migrations} from '@cloudflare/vitest-plugin'
import {defineConfig} from 'vitest/config'

const here=import.meta.dirname
const vars=Object.fromEntries(fs.readFileSync(path.join(here,'.dev.vars.example'),'utf8').split(/\r?\n/)
 .filter(line=>/^[A-Z_]+=/.test(line)).map(line=>[line.slice(0,line.indexOf('=')),line.slice(line.indexOf('=')+1)]))

export default defineConfig({
 root:path.join(here,'..'),
 plugins:[cloudflareTest(async()=>({
  wrangler:{configPath:path.join(here,'wrangler.jsonc')},
  miniflare:{bindings:{...vars,TEST_MIGRATIONS:await readD1Migrations(path.join(here,'migrations'))}}
 }))],
 test:{include:['server/test/**/*.test.js'],setupFiles:[path.join(here,'test/apply-migrations.js')]}
})
