# Numora

**Validate · Verify · Understand**

Numora is a privacy-focused number validation platform that runs entirely in the browser.
It validates numerical identifiers using deterministic mathematical algorithms and explains
*why* a number passes or fails — not just whether it does.

---

## Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Product overview and links to each tool |
| **Luhn Algorithm** | Step-by-step checksum breakdown for numeric identifiers |
| **IMEI Validator** | 15-digit format and Luhn check-digit validation |
| **Mobile Validator** | Indian 10-digit mobile format, with optional +91 prefix |
| **Bulk Validator** | Validate up to 500 lines and export masked CSV results |
| **Learn Mode** | Interactive Luhn walkthrough and practice question |
| **History & Settings** | Optional local-only metadata, privacy, theme, and motion preferences |

> **Privacy guarantee:** Validation happens locally. Identifiers are not sent to a server or
> written to history. Optional history stores only tool type, pass/fail outcome, and timestamp.
> Bulk exports contain masked identifiers only.

---

## Prerequisites

| Tool | Minimum Version | Notes |
|------|----------------|-------|
| [Node.js](https://nodejs.org/) | 20.19+ or 22.12+ | Required by Vite 8; includes npm and npx |

---

## Installation

Open a terminal in the project root and install the locked dependencies:

```bash
npm ci
```

On Windows, if npm.ps1 is blocked by the PowerShell execution policy, run:

```powershell
cmd /c "npm ci"
```

---

## Typography and font loading

The interface uses Plus Jakarta Sans for headings, Inter for body/UI text, and JetBrains
Mono for identifiers and calculations. These fonts are requested from Google Fonts with
`display=swap`; if the service is unavailable or blocked, the CSS uses system sans-serif
and monospace fallbacks. Validation remains entirely client-side and does not depend on
the font service. Vercel's Content Security Policy allows only the Google Fonts stylesheet
and font-file origins required to load these typefaces.

---

## Development

```bash
# Start the Vite development server (hot reload)
npm run dev
# → http://localhost:5173
```

If PowerShell blocks `npm.ps1`, use `cmd /c "npm run dev"` from PowerShell.

---

## Testing

```bash
# Run all unit and UI tests once
npm test

# Re-run tests when files change
npm run test:watch

# Open the Vitest browser UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Check source with Oxlint
npm run lint
```

---

## Production Build

```bash
# Run TypeScript project checks and create the production bundle
npm run build

# Serve the production bundle locally
npm run preview

# Check installed dependencies for known advisories
npm audit
```

Build output is written to `dist/`. `npm run build` runs `tsc -b` before Vite, so a
successful build includes the configured TypeScript checks.

---

## Deployment (Vercel)

1. Import the project from your Git provider in the [Vercel dashboard](https://vercel.com).
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. No environment variables are required; validation is client-side only.
6. Vercel security response headers are defined in `vercel.json`. Configure equivalent
   headers and a fallback to `index.html` if using another static host.

The deployment platform needs access to the project source; this README does not publish
or push the application.

---

## Project Architecture

```
src/
├── App.tsx         # Navigation shell, preferences, optional history
├── components/     # Shared brand/logo components
├── pages/          # Validation and dashboard feature pages
├── lib/
│   ├── validation/ # Pure TypeScript Luhn, IMEI, mobile, and bulk logic
│   └── privacy.ts  # Optional metadata-only history and preferences
├── types/          # Shared validation types
└── tests/          # Vitest unit and React UI tests
```

### Design principles

- **Validation engine is framework-free.** Logic in `src/lib/validation/` is pure
  TypeScript and is reused by the UI rather than duplicated in components.
- **No floating-point arithmetic.** Digits are processed as integers from strings to
  prevent rounding surprises.
- **No external network requests for validation.** It is a static browser app with no backend requirement.
- **History is opt-in and metadata-only.** It is capped at 50 entries and stores only the
  tool, outcome, and timestamp. Submitted values are processed in page memory but are not
  written to history or application logs.
- **Bulk export is masked.** Identifiers longer than four digits show only the final four;
  shorter identifiers are fully masked. The submitted values are not included in CSV files.
- **Preferences are local.** Theme, reduced-motion, and history preferences use browser
  `localStorage`; clearing site data also removes them.

---

## Supported Validation Rules

| Identifier | Algorithm | Format rule |
|------------|-----------|-------------|
| Generic numeric | Luhn checksum | 1–30 digits; common formatting separators accepted |
| IMEI | Luhn checksum | Exactly 15 digits; format and checksum reported separately |
| Indian mobile | Format rules | 10 digits, valid prefix (6–9), optional +91 |

Bulk validation accepts up to 500 non-empty lines and 60,000 input characters. Blank
lines are ignored; malformed lines remain in the results as failures. CSV exports contain
masked identifiers.

### Limitations

- Passing a Luhn checksum **does not** prove an identifier is genuine, active, registered,
  or owned by any particular person.
- IMEI validation checks format and check-digit only — it does not query the GSMA database.
- Mobile number validation checks format only — it does not verify if the number is active
  or reachable.
- No tool verifies ownership, authenticity, registration, or network status. No server,
  database, account system, or external validation API is included.

---

## Security

See [SECURITY.md](./SECURITY.md) for the security policy, known limitations, and how to
report vulnerabilities.

---

## License

MIT — see [LICENSE](./LICENSE) for details.
