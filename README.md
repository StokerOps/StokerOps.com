# HarborCheck PWA prototype

An early, mobile-friendly progressive web app prototype for marina dock checks, safety inspections, and rental condition logs.

## Run it

Serve the repository over HTTPS (or use `localhost` during development). For example, from the repository root with Python installed:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`. The service worker caches the app shell; after the first visit, the interface can reopen offline. On supported browsers, use **Install app** or the browser's **Add to Home Screen** option.

## What the prototype does

- Offers daily dock, safety, before-rental, after-return, and equipment check forms.
- Stores inspection fields and selected photos in browser IndexedDB on the current device.
- Shows local records and an online/offline indicator.
- Caches the PWA shell for offline reopening.
- Warns dock hands not to rely on the app for urgent safety communication; use the marina's established phone or emergency process.
- Provides clearly marked placeholders for weather and office notifications.

## Important limitations before real marina use

This is a front-end prototype, not a production SaaS. It has no user sign-in, marina separation, server/database, cross-device backup, data export, remote sync, SMS/email delivery, live weather provider, or subscription billing. Records and photos stay in the current browser's local storage and may be lost if its site data is cleared or the device is lost. The online indicator only reports network connectivity; **it does not upload data**. Do not use this prototype as the sole record system or for emergency response.

A production version needs a secure backend and tenant-aware accounts, durable queued uploads with retry/conflict handling, access controls and retention policies, configured SMS/email and weather providers, and testing on the target iPhone and Android devices. Background syncing and notifications vary by browser and operating system; they must be validated rather than assumed.
