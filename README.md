# FinTrack

FinTrack is your existing Next.js expense and income tracker, extended with AI-powered bank statement PDF import.

## Existing features

- Google authentication with NextAuth
- MongoDB and Mongoose persistence
- Expense and income management
- Budget management
- Dashboard charts and yearly report

## New feature: AI bank statement import

Open **Import PDF** from the navigation bar or dashboard.

1. Sign in to FinTrack.
2. Upload a PDF bank statement (up to 12 MB).
3. OpenAI reads the PDF and extracts transaction date, amount, credit/debit direction, note, and category.
4. Review and edit the extracted rows.
5. Select the rows to import. Debits are saved as expenses and credits as income.
6. Repeated imports are checked using a per-user transaction fingerprint.

The importer uses a bank-agnostic AI prompt rather than assuming one fixed bank layout. It can process text PDFs and supported scanned/visual PDFs, but extraction quality depends on document clarity and the model's ability to read the statement. Always review the preview; AI extraction is not guaranteed to be perfect.

## Setup

Use Node.js 20.9 or newer.

```bash
npm install
```

Create `.env.local` in the project root by copying `.env.example`, then set your own values:

```env
MONGODB_URI=your_mongodb_connection_string
AUTH_SECRET=your_nextauth_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
```

Keep `.env.local` private. Never commit it to GitHub. OpenAI API usage is billed separately from ChatGPT.

Run locally:

```bash
npm run dev
```

Open http://localhost:3000.

## API routes

- `POST /api/statements/extract` — authenticated PDF upload and AI extraction; returns preview data only.
- `POST /api/statements/import` — authenticated import of reviewed transactions into the existing income/expense collections.

The uploaded PDF is processed in memory by the extraction route and is not stored in MongoDB or the project filesystem. Transaction data is saved only after the user confirms the preview.

## Security and limitations

- API keys are read only on the server.
- Both statement endpoints require an authenticated session.
- The import endpoint derives the user ID from the server-side session; it does not trust a user ID supplied by the browser.
- PDF upload is limited to 12 MB and checked for a PDF signature.
- Never upload statements you are not authorised to process.
- The AI may misread amounts, dates, or credit/debit direction. Confirm every transaction against the original statement before importing.
- Bank narration does not always preserve a sender-entered category note. If the note is missing or truncated, the category may be `other`.
- The current importer stores credits in the existing income model and debits in the existing expense model. It does not yet import transfers as linked paired transactions or reconcile statement balances.

## Build

```bash
npm run build
```
