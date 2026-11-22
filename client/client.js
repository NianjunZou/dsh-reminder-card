/*!
 * dsh-reminder-card — browser half.
 *
 * A one-line reading strip below the conversation header: the motto, and the
 * four stages behind a click that unfolds them in place. It mounts through
 * `conversation.hero.frame`, the layer that wraps the conversation scroll
 * body, so the strip is its own row between the header and the messages and
 * never competes with the title-adjacent header actions for width.
 *
 *   - the wrapper is `display: contents`, like the shipped whale frame, so the
 *     scroll body stays a direct flex item of the conversation body;
 *   - the blank home (`hero`) shows no strip: it has no header to sit under;
 *   - a typing hint still sits in `conversation.composer.dock`.
 *
 * It reads no host session/workspace data; the only thing it stores is this
 * card's own expanded flag, under a namespaced key.
 */
window.__ModuleLoader__.load({
  id: 'dsh-reminder-card',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const { jsx, jsxs } = require('react/jsx-runtime')
    const { useCallback, useRef, useState } = require('react')

    /** Plugin name: matches package.json, the client id and the bundle entry. */
    const NS = 'dsh-reminder-card'
    /** Element id of the injected stylesheet, so it installs at most once. */
    const STYLE_ID = 'dsh-reminder-card-styles'
    /** The card's own preference only — never host data. */
    const STORE_KEY = 'dsh-reminder-card:v1'

    const QUOTE = '君子慎始，差若毫厘，谬以千里。'
    const ATTRIB = '《礼记 · 经解》'

    /** [stage, the short line shown on the strip, the full advice in the tooltip]. */
    const TIPS = [
      ['调研', '磨刀不误砍柴工', '磨刀不误砍柴工。调研做得仓促，后期返工的概率最大。'],
      ['设计', '概设必有，详设打磨', '概要设计必须有；详细设计是把 Demo 打磨到并发、解耦、可扩展、够鲁棒。'],
      ['编码', '功课做足再上手', '写代码占的时间最少，也最容易着急上手；前面功课不够，后面反复重做。'],
      ['测试', '自测是底线', '自测是底线，自己的代码自己最清楚；规矩上线，减少线上事故。'],
    ]

    /* Readings and surfaces are the shipped ones: pill = StatsPills.module.css,
       panel = stat-dialog.module.css. No colour literal appears here. */
    const CSS = `
.drc-layer { display: contents; }
.drc-strip {
  flex: none;
  box-sizing: border-box;
  width: 100%;
  padding: 4px 16px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.drc-line {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  margin: 0 auto;
  max-width: var(--dsh-chat-content-width, 820px);
}
.drc-toggle {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
  padding: 1px 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
}
.drc-toggle:hover,
.drc-toggle:focus-visible {
  background: var(--dsw-alias-interactive-bg-hover);
  outline: none;
}
.drc-quote {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: "Songti SC", "STSong", "Source Han Serif SC", serif;
  font-size: 14px;
  letter-spacing: 0.04em;
  color: var(--dsw-alias-label-secondary);
}
.drc-sep { color: var(--dsw-alias-separator-primary); }
.drc-attrib { flex: none; font-size: 12px; }
.drc-caret { flex: none; font-size: 8px; opacity: 0.8; }
/* Every size is set here: the host styles bare lists and inherited sizes in
   the conversation body, which made the steps render at body size. */
.drc-steps {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 12px;
  box-sizing: border-box;
  margin: 6px auto 4px;
  padding: 0;
  padding-inline-start: 0;
  max-width: var(--dsh-chat-content-width, 820px);
  font-size: 12px;
  line-height: 18px;
  counter-reset: drc-step;
}
.drc-step {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  margin: 0;
  padding: 9px 0 0 20px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  font-size: 12px;
  counter-increment: drc-step;
  cursor: default;
}
/* The ordinal sits on the rule like a station on a line, so the four read as a sequence. */
.drc-step::before {
  content: counter(drc-step);
  position: absolute;
  top: -7px;
  left: 0;
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  border: 0.5px solid var(--dsw-alias-label-tertiary);
  border-radius: 50%;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-tertiary);
  font-size: 9px;
  font-variant-numeric: tabular-nums;
  line-height: 13px;
  text-align: center;
}
.drc-stage {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 500;
}
.drc-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}
@container (max-width: 560px) {
  .drc-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 12px; }
}
.drc-hint {
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-label-tertiary);
  font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);
  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
  white-space: nowrap;
}
`

    /** Read the card's own preference; a corrupt value just means defaults. */
    function readPref() {
      try {
        const raw = window.localStorage.getItem(STORE_KEY)
        if (raw === null) return {}
        const value = JSON.parse(raw)
        return value !== null && typeof value === 'object' ? value : {}
      } catch {
        return {}
      }
    }

    /** Persist the card's own preference; a blocked store simply forgets. */
    function writePref(value) {
      try { window.localStorage.setItem(STORE_KEY, JSON.stringify(value)) } catch { /* ignore */ }
    }

    /**
     * The scroll-body frame layer: the reading strip, then the wrapped body.
     * `hero` (the blank home of a new session) unfolds the stages; after that
     * the reader's own choice, remembered under the card's key, decides.
     */
    function ReminderFrame(props) {
      const saved = useRef(readPref())
      const [open, setOpen] = useState(saved.current.expanded === true)
      const shown = open
      const toggle = useCallback(() => {
        const next = !shown
        setOpen(next)
        writePref({ expanded: next })
      }, [shown])
      const strip = jsxs('div', {
        className: 'drc-strip',
        'data-drc-strip': 'true',
        children: [
          jsx('div', {
            className: 'drc-line',
            children: jsxs('button', {
              type: 'button',
              className: 'drc-toggle',
              'aria-expanded': shown,
              'aria-controls': 'drc-tips',
              title: shown ? '收起四个阶段' : '君子慎始 —— 点开看四个阶段的要点',
              onClick: toggle,
              children: [
                jsx('span', { className: 'drc-quote', children: QUOTE }, 'quote'),
                jsx('span', { className: 'drc-sep', children: '·' }, 'sep'),
                jsx('span', { className: 'drc-attrib', children: ATTRIB }, 'attrib'),
                jsx('span', { className: 'drc-caret', 'aria-hidden': 'true', children: shown ? '▴' : '▾' }, 'caret'),
              ],
            }),
          }, 'line'),
          shown ? jsx('ol', {
            id: 'drc-tips',
            className: 'drc-steps',
            'aria-label': '开工前先过这四个阶段',
            children: TIPS.map(([stage, short, full]) => jsxs('li', {
              className: 'drc-step',
              title: `${stage}：${full}`,
              children: [
                jsx('span', { className: 'drc-stage', children: stage }, 'stage'),
                jsx('span', { className: 'drc-text', children: short }, 'text'),
              ],
            }, stage)),
          }, 'tips') : null,
        ],
      })
      // The blank home has no header or tabs above it, so a strip there sits
      // alone on the window's top edge, far from the composer. It appears once
      // the session has a header to sit under. The wrapper and the position of
      // the children never change between the two phases, so leaving the home
      // does not remount the scroll body (and the composer with its draft).
      return jsxs('div', { className: 'drc-layer', children: [props.hero === true ? null : strip, props.children] })
    }

    /** 输入时的轻提示：草稿够长才出现，发送或清空即消失。 */
    function DraftHint(props) {
      const useInput = props.useInput ?? (() => 0)
      const draftLength = useInput((state) => state?.draft?.length ?? 0)
      if (draftLength < 60) return null
      return jsx('span', {
        className: 'drc-hint',
        children: '动手前先对齐三件事：目标是什么 · 最坏结果是什么 · 第一步先验哪个不确定项',
      })
    }

    function installStyles() {
      if (document.getElementById(STYLE_ID) !== null) return () => {}
      const element = document.createElement('style')
      element.id = STYLE_ID
      element.textContent = CSS
      document.head.append(element)
      return () => { element.remove() }
    }

    /** Mount the reading strip below the header and the typing hint in the composer dock. */
    function apply(ctx) {
      ctx.effect(installStyles, 'reminder-card: stylesheet')
      ctx.effect(() => {
        // Fail open: a slot that is missing or renamed must not take the whole
        // web boot down with it — the reading simply does not appear.
        try {
          return ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
            name: 'conversation.hero.frame',
            id: NS,
          }, ReminderFrame))
        } catch (error) {
          console.warn('[dsh-reminder-card] 提醒条挂载失败，已跳过：', error)
          return () => {}
        }
      }, 'reminder-card: strip below the conversation header')
      ctx.effect(() => {
        try {
          return ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
            name: 'conversation.composer.dock',
            id: `${NS}-draft-hint`,
            order: 20,
          }, DraftHint))
        } catch (error) {
          console.warn('[dsh-reminder-card] 输入提示挂载失败，已跳过：', error)
          return () => {}
        }
      }, 'reminder-card: composer draft hint')
    }

    // Only the slot service: the entry reads no host state.
    exports.inject = ['slots']
    exports.apply = apply
    exports.name = NS
    return module.exports
  },
})
