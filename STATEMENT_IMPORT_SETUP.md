# Free bank statement import

Statement extraction now runs locally in the Next.js server using `pdfjs-dist`. It does not call OpenAI or require `OPENAI_API_KEY` / `OPENAI_MODEL`.

## Install dependencies

```bash
npm install
```

## Environment variables

Keep your existing MongoDB and authentication variables in `.env.local`. Remove `OPENAI_API_KEY` and `OPENAI_MODEL` if they were added only for statement extraction; they are no longer used.

## Supported PDFs and limitations

- Text-based PDFs: supported by local text extraction and heuristic parsing.
- Scanned/image-only PDFs: currently detected but not OCR-processed. OCR can be added using a local OCR engine, but will be slower and needs language data.
- Different banks format columns differently. The parser uses date/amount/credit/debit clues and cannot guarantee correct interpretation for every bank. Always review the preview before importing.
- Transaction categories are assigned with local keyword rules; they are not inferred by a paid AI model.
