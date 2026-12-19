# Security Policy

## Overview

Numora is a client-side-only web application.
All validation logic runs in the user's browser. No user input is transmitted to
any external server, stored in a database, or logged by the application.

---

## Scope

This policy covers the Numora source code and the deployed web application.

It does **not** cover:

- Third-party dependencies (see "Dependency Security" below).
- The deployment platform (Vercel).
- The user's own browser or operating system.

---

## Honest Limitations

Numora makes the following guarantees:

| Claim | Status |
|-------|--------|
| Validation runs locally in the browser | ✅ True by design |
| No identifier is sent to a server | ✅ True — no backend exists |
| Passing Luhn proves an identifier is real or active | ❌ False — Numora never claims this |
| Submitted identifiers are saved in history | ❌ False — optional history stores tool, outcome, and timestamp only |
| Bulk CSV exports contain complete identifiers | ❌ False — exported values are masked |

---

## Input Security

- All user input is treated as untrusted.
- Input length is validated before any processing.
- Only expected characters (digits, optional formatting) are accepted.
- No `dangerouslySetInnerHTML` is used.
- Error messages do not echo raw user input into log sinks.

---

## Dependency Security

Dependencies are reviewed before installation. The latest `npm audit` run for this
implementation reported:

```
found 0 vulnerabilities
```

Run `npm audit` again when dependencies change. Do not apply major dependency upgrades
without reviewing the changelog for breaking changes or new vulnerabilities.

---

## Privacy

- Numora does not collect analytics.
- Numora does not use cookies.
- Optional validation history is stored exclusively in `localStorage` on the user's device.
- History stores: validation type, outcome, timestamp. It does **not** store the full
  identifier entered.
- History can be cleared at any time from Settings or History.
- Browser storage errors are shown in the interface; validation continues to work without history.
- Font rendering uses system fonts; the application makes no third-party font requests.

---

## Content Security Policy

A restrictive Content Security Policy and additional security headers are configured in
`vercel.json` for Vercel deployments. The production application uses same-origin scripts,
styles, and assets and does not require `unsafe-inline` or `unsafe-eval` script permissions.
Other hosting providers must be configured with equivalent response headers.

---

## Reporting a Vulnerability

If you discover a security issue, please report it privately before disclosing publicly.

**Contact:** Open a GitHub Security Advisory on this repository.

Please include:
- A description of the vulnerability.
- Steps to reproduce.
- Potential impact.
- Suggested mitigation, if known.

We will acknowledge the report within 5 business days and aim to release a fix
within 30 days for confirmed issues.

---

## Out of Scope

The following are explicitly out of scope:

- Denial-of-service via browser tab resource exhaustion (input length limits mitigate this).
- Social engineering attacks.
- Vulnerabilities in the user's browser itself.
- Issues requiring physical access to the device.
