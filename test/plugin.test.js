import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (name) => readFileSync(join(root, name), 'utf8')

const pkg = JSON.parse(read('package.json'))
const client = read('client/client.js')
const patch = read('cordis.patch.yml')

test('publish identity is three-way coupled', () => {
  // package.json name == client module id == bundle name in the cordis patch.
  assert.equal(pkg.name, '@pianner/dsh-reminder-card')
  assert.match(client, new RegExp(`id: '${pkg.name}'`))
  assert.match(patch, new RegExp(`name:\\s*['"]?${pkg.name}['"]?\\b`))
  assert.match(client, new RegExp(`const NS = 'dsh-reminder-card'`))
})

test('client entry declares the minimal surface', () => {
  assert.match(client, /window\.__ModuleLoader__\.load\(/)
  assert.match(client, /exports\.apply = apply/)
  // Only the slot service: no host data, no optional services.
  assert.match(client, /exports\.inject = \['slots'\]/)
  assert.doesNotMatch(client, /exports\.inject = \[[^\]]*'jobs'/)
})

test('the strip mounts below the header through the scroll-body frame and can be removed', () => {
  assert.match(client, /slots\.inject\('conversation\.hero\.frame'/)
  assert.match(client, /name: 'conversation\.hero\.frame'/)
  // It must never take width from the title-adjacent header actions again.
  assert.doesNotMatch(client, /conversation\.session\.header\.actions'/)
  // The wrapper is layout-neutral, so the scroll body stays a flex item.
  assert.match(client, /\.drc-layer \{ display: contents; \}/)
  assert.match(client, /\.drc-strip \{[^}]*flex: none;/)
  // A frame layer must hand the wrapped scroll body through, or the chat disappears.
  assert.match(client, /children: \[props\.hero === true \? null : strip, props\.children\]/)
  // Every effect has a disposer, so disabling the plugin leaves no residue.
  assert.match(client, /return \(\) => \{ element\.remove\(\) \}/)
  assert.match(client, /ctx\.effect\(/)
})

test('the card keeps host data out of its own storage', () => {
  // Only one namespaced key, and it carries visual preference only.
  const keys = [...client.matchAll(/'(dsh-reminder-card:v?\d?)'/g)].map((m) => m[1])
  assert.deepEqual([...new Set(keys)], ['dsh-reminder-card:v1'])
  assert.doesNotMatch(client, /localStorage\.(setItem|getItem)\('(session|workspace)/i)
})

test('locale dictionaries carry plugin-visible metadata', () => {
  for (const lang of ['en', 'zh']) {
    const dict = JSON.parse(read(`locale/${lang}.json`))
    assert.equal(typeof dict.meta?.title, 'string')
    assert.ok(dict.meta.title.length > 0)
    assert.equal(typeof dict.meta?.description, 'string')
  }
})

test('package ships no machine-specific paths or credentials', () => {
  for (const name of ['package.json', 'cordis.patch.yml', 'client/client.js', 'src/index.js']) {
    const text = read(name)
    assert.doesNotMatch(text, /\/Users\//)
    assert.doesNotMatch(text, /npm_[A-Za-z0-9]{30,}/)
  }
})

test('the strip carries no colour literal and no alert colour', () => {
  const css = client.slice(client.indexOf('const CSS = `'), client.indexOf('`\n\n    /** Read the card'))
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,6}\b|rgba?\(/)
  // Red reads as an error in this shell; a standing reminder must not borrow it.
  assert.doesNotMatch(css, /state-error/)
})

test('the expanded view is an ordered four-step sequence with short lines', () => {
  assert.match(client, /jsx\('ol', \{\s+id: 'drc-tips',\s+className: 'drc-steps'/)
  // One line per step at an explicit 12px: the host would otherwise size the list.
  assert.match(client, /\.drc-text \{[^}]*white-space: nowrap;[^}]*font-size: 12px;/)
  assert.match(client, /\.drc-steps \{[^}]*padding-inline-start: 0;/)
  assert.match(client, /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/)
})
