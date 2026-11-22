/**
 * Contract lane: run the real client factory against a fake host context and
 * assert what `apply` declares and what `cleanup` removes — without a browser.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(root, 'client/client.js'), 'utf8')

/** Minimal DOM surface the entry touches: a head, style nodes, removal. */
function fakeDocument() {
  const head = {
    children: [],
    append(node) { this.children.push(node); node._parent = this },
  }
  return {
    head,
    body: {},
    createElement(tag) {
      return {
        tag,
        id: '',
        textContent: '',
        remove() {
          const at = head.children.indexOf(this)
          if (at >= 0) head.children.splice(at, 1)
        },
      }
    },
    getElementById(id) { return head.children.find((node) => node.id === id) ?? null },
  }
}

/** Host context stub: records effects, slot waits and registrations. */
function fakeContext({ injectThrows = false } = {}) {
  const effects = []
  const injected = []
  const registered = []
  return {
    effects,
    injected,
    registered,
    ctx: {
      effect(fn, label) {
        effects.push({ label, dispose: fn() })
        return () => {}
      },
      slots: {
        inject(name, factory) {
          injected.push(name)
          if (injectThrows) throw new Error(`slot "${name}" is not declared`)
          return factory()
        },
        register(options, component) {
          registered.push({ options, component })
          return () => { registered.pop() }
        },
      },
    },
  }
}

/** Load the browser entry once per call, against the supplied globals. */
function loadEntry() {
  return loadEntryWith({})
}

/** Load the entry with some modules overridden (e.g. a real-shaped jsx). */
function loadEntryWith(overrides) {
  let loaded = null
  globalThis.window = {
    __ModuleLoader__: { load: (spec) => { loaded = spec } },
    innerWidth: 1400,
    innerHeight: 900,
    localStorage: { getItem: () => null, setItem: () => {} },
  }
  globalThis.document = fakeDocument()
  new Function(source)()
  assert.ok(loaded !== null, 'client entry must call __ModuleLoader__.load')
  const require = (name) => {
    if (name in overrides) return overrides[name]
    if (name === 'react/jsx-runtime') return { jsx: () => null, jsxs: () => null }
    if (name === 'react') return { useCallback: (fn) => fn, useEffect: () => {}, useRef: (v) => ({ current: v }), useState: (v) => [v, () => {}] }
    if (name === 'react-dom') return { createPortal: (node) => node }
    throw new Error(`unexpected require: ${name}`)
  }
  return loaded.factory(require)
}

test('apply mounts the strip in the scroll-body frame, not the header actions', () => {
  const api = loadEntry()
  const fake = fakeContext()
  api.apply(fake.ctx)

  assert.deepEqual(api.inject, ['slots'])
  assert.deepEqual(fake.injected, [
    'conversation.hero.frame',
    'conversation.composer.dock',
  ])
  assert.equal(fake.registered.length, 2)

  const [frame, dock] = fake.registered
  assert.equal(frame.options.name, 'conversation.hero.frame')
  assert.equal(frame.options.id, 'dsh-reminder-card')
  assert.equal(typeof frame.component, 'function')
  // The typing hint is a second, independently removable entry.
  assert.equal(dock.options.name, 'conversation.composer.dock')
  assert.equal(dock.options.id, 'dsh-reminder-card-draft-hint')
  assert.equal(typeof dock.component, 'function')
})

test('cleanup removes the stylesheet and the slot registration', () => {
  const api = loadEntry()
  const fake = fakeContext()
  api.apply(fake.ctx)

  const stylesheet = globalThis.document.head.children.find((node) => node.id === 'dsh-reminder-card-styles')
  assert.ok(stylesheet !== undefined, 'stylesheet must be installed')
  assert.equal(fake.registered.length, 2)

  for (const effect of [...fake.effects].reverse()) effect.dispose()

  assert.equal(fake.registered.length, 0, 'registration must be withdrawn')
  assert.equal(globalThis.document.getElementById('dsh-reminder-card-styles'), null, 'stylesheet must be removed')
})

test('a missing slot fails open instead of taking the boot down', () => {
  const api = loadEntry()
  const fake = fakeContext({ injectThrows: true })
  assert.doesNotThrow(() => api.apply(fake.ctx))
  assert.equal(fake.registered.length, 0)
  // The stylesheet is still installed by its own effect and can be disposed.
  for (const effect of [...fake.effects].reverse()) effect.dispose()
  assert.equal(globalThis.document.getElementById('dsh-reminder-card-styles'), null)
})

test('the blank home shows no strip and keeps the wrapped body in place', () => {
  const element = (type, props) => ({ type, props })
  const loadedJsx = { jsx: element, jsxs: element }
  const api = loadEntryWith({ 'react/jsx-runtime': loadedJsx })
  const fake = fakeContext()
  api.apply(fake.ctx)
  const Frame = fake.registered[0].component
  const body = { type: 'scroll-body' }
  const home = Frame({ hero: true, children: body })
  const started = Frame({ hero: false, children: body })
  assert.equal(home.props.className, 'drc-layer')
  assert.equal(home.props.children[0], null, 'no strip on the blank home')
  assert.equal(home.props.children[1], body)
  assert.equal(started.props.children[0].props.className, 'drc-strip', 'the strip appears once the session started')
  assert.equal(started.props.children[1], body, 'the body keeps its position, so it does not remount')
})
