#!/usr/bin/env node
// Deployt einen 24h-Firebase-Preview-Channel und gibt die URL aus.
// Läuft bewusst LOKAL (nicht in CI): die Crossover-Aliase in der vite-Config
// (@fuel/@habits/@journal/@fitness/@db) zeigen absolut auf die Nachbar-Repos
// unter /home/alpha — nur hier existiert der echte Build-Kontext.
// Firebase-Projekt kommt aus .firebaserc.

import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const CHANNEL = 'preview'
const EXPIRES = '24h'

const project = JSON.parse(readFileSync('.firebaserc', 'utf8')).projects?.default
if (!project) {
  console.error('❌ Kein default-Projekt in .firebaserc gefunden.')
  process.exit(1)
}

console.log(`🚀 Deploye Preview-Channel "${CHANNEL}" (${EXPIRES}) → ${project} ...`)
const raw = execSync(`firebase hosting:channel:deploy ${CHANNEL} --expires ${EXPIRES} --project ${project} --json`, {
  encoding: 'utf8',
  stdio: ['inherit', 'pipe', 'inherit'],
})

const result = JSON.parse(raw)
const sites = Object.values(result.result || {})
const url = sites[0]?.url
const expireTime = sites[0]?.expireTime
if (!url) {
  console.error('❌ Keine Preview-URL in der Firebase-Antwort gefunden:', raw)
  process.exit(1)
}
console.log(`✅ Preview: ${url}`)
if (expireTime) console.log(`⏱️  Gültig bis: ${expireTime}`)
