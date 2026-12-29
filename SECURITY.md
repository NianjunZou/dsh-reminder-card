# Security Policy

## Security Boundaries

`dsh-reminder-card` is a minimal client-only overlay with a zero-access host boundary:

- **Zero host data access**: Requests only `['slots']`; never accesses sessions, workspaces, credentials, network, or host persistence.
- **Scoped visual storage**: Reads and writes only the card's own expansion toggle under `localStorage['dsh-reminder-card:v1']`.
- **Safe styling**: Injects CSS tokens only (`--dsw-alias-*`), without literal colors, remote assets, or HTML injection.

## Supported Versions

| Version | Supported |
| --- | --- |
| `0.2.x` | Yes |

## Reporting a Vulnerability

Please **do not** open a public issue with sensitive details. Report issues privately to the repository maintainer via GitHub Security Advisories or private channel.
