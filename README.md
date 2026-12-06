# ROVA — SMART • FAST • POWERFUL

Starter project for the ROVA Telegram control bot.

## Included in this starter
- Telegram bot built with grammY.
- Arabic/English language selection.
- Mandatory membership check for `@yahia_rova_bot`.
- Verify-subscription button.
- Main menu and safe placeholder screens for WhatsApp linking, sessions, status, settings and support.
- Simple JSON-backed user/session registry to make the first prototype easy to run.

## Not implemented yet
WhatsApp QR/pairing, persistent WhatsApp authentication, reconnect workers, production database, web dashboard, quotas and full developer analytics are intentionally not claimed as complete. These are later milestones.

## Requirements
- Node.js 20 or newer.
- A Telegram bot token stored as `TELEGRAM_BOT_TOKEN`.
- Add `@YahiaRovaBot` as an administrator of the public channel `@yahia_rova_bot` so Telegram can verify member status.

## Run locally
1. Copy `.env.example` to `.env`.
2. Put the newly rotated Telegram bot token in `.env` (do not share it).
3. Set `DEVELOPER_TELEGRAM_ID` to your Telegram numeric user ID (optional for now).
4. Run `npm install`.
5. Run `npm start`.

## Hosting
Set the same environment variables in your hosting provider's secret/environment settings. Do not upload `.env`.

## Important security note
A Telegram bot token that has been posted in a chat should be treated as compromised. Revoke it with BotFather and use a fresh token in your private `.env` or hosting secrets.
