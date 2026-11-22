/**
 * Host half.
 *
 * The reminder card is a pure client overlay: it renders inside the web frame
 * and reads no host service, so the host half has nothing to start or stop.
 * Keeping the entry point lets the bundle be registered like any other plugin.
 */

export const name = 'dsh-reminder-card'

export function apply() {}
