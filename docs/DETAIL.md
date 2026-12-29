# Reminder Card

A lightweight floating engineering reminder strip inside DeepSeek Harness (`>=0.3.0-rc.1 <0.5.0-0`): one standing motto plus four pre-flight stage reminders.

## Key capabilities

- **Non-intrusive reading strip**: Mounts via `conversation.hero.frame` (`display: contents`) directly below the conversation header without competing for header action width, unfolding the four engineering stages (Research, Design, Coding, Testing) in place on click.
- **Hidden on blank home**: Automatically hides on new-session blank home screens (`hero === true`) while keeping child indices stable so the scroll container and composer draft never remount.
- **Composer draft hint**: Displays a subtle one-line checklist in `conversation.composer.dock` once the draft reaches 60 characters, clearing when sent or emptied.
- **Zero host data access**: Requests only `['slots']` and persists only its own expansion flag under `dsh-reminder-card:v1`; disabling removes all DOM and styles cleanly.

## Limitations

- Operates strictly as a visual client overlay inside DSH conversation views (`>=0.3.0-rc.1 <0.5.0-0`).
- Fails open if either target slot is absent, without blocking web boot.
