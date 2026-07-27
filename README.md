# Mitrocare — predaja materialov

A private, password-protected upload page for collecting original photos and videos from a client. Files upload directly from the browser to Vercel Blob, avoiding the Vercel Function request-size limit.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

For uploads to work locally, create a Blob store in Vercel and copy its `BLOB_READ_WRITE_TOKEN` into `.env.local`. Set `UPLOAD_PASSWORD` to the password you want to share with the client.

## Deploy to Vercel

1. Import this Git repository into Vercel.
2. Open **Storage**, create/connect a **Blob** store, and connect it to this project. Vercel adds `BLOB_READ_WRITE_TOKEN` automatically.
3. Under **Settings → Environment Variables**, add `UPLOAD_PASSWORD` for Production, Preview, and Development.
4. Deploy, then add the custom domain under **Settings → Domains**.
5. Share the domain and password with the client.

Uploaded files are available in the project’s **Storage → Blob** dashboard, where they can be previewed and downloaded. Blob URLs are technically public but contain long, unguessable random suffixes; the upload page and asset listing require the shared password.

## Notes

- Accepted files: any browser-recognized image or video format.
- Per-file limit: 5 GB (actual limits also depend on the Vercel plan).
- Files over 10 MB use multipart uploads for greater reliability.
- Change `hello@mitrocare.si` in `app/page.tsx` if a different support email is desired.
