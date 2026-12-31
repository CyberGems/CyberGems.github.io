---
title: 'Lock Screen vs Full Encryption: What Actually Protects a Note on Disk'
description: 'A password lock only gates access while the app is open. Full encryption changes what is stored on disk, and the difference matters when the PC is shared.'
category: 'privacy'
published: 2026-12-23
updated: 2026-12-23
readingTime: 5
keywords:
  - encrypt notes
  - note encryption
  - local notes security
  - CyberNotes
  - password lock
featured: false
app: cybernotes
image: '/screenshots/cybernotes/lock-screen-en.webp'
imageAlt: 'CyberNotes Lock Screen with brand icon halo, greeting, password input and Unlock button.'
---

A password lock on a notes app is not the same as encryption, and the difference shows up only when someone opens the files instead of the app. A lock screen stops you from seeing notes while the app is closed. It does not change what is stored on disk.

CyberNotes has both, and they are separate settings. A master password or PIN with auto-lock gates access while the app is open. Full encryption changes the database, images and new backups into encrypted storage, so the files themselves cannot be read without the password.

## What a lock screen does

1. Set a password or PIN in **Settings → Security**. A PIN runs from 4 to 8 digits, and secrets are hashed with bcrypt before storage.
2. Set auto-lock from 1 minute to 24 hours. After that period of inactivity the lock screen appears and notes become inaccessible.
3. The privacy shield activates when the app is hidden, minimized, sent to the tray or switched away from, so note content does not stay on screen.
4. A recovery code is generated for each lock secret. Keep it somewhere safe, away from this computer, because it is single-use and replaces itself when used.

After five wrong attempts within ten minutes, each further failure waits 30 seconds, doubling up to 30 minutes. That throttling applies to password and recovery attempts alike.

## What full encryption adds

Encryption is optional, off by default, and only available on Windows. It requires a password of at least 12 characters. A PIN cannot enable it.

- The database, including notes, folders, drafts, revision history and settings, is encrypted with SQLCipher.
- Every image in the app data folder is encrypted.
- Every new `.cnbak` backup written while encryption is on is encrypted.
- The master key is wrapped with Argon2id under two independent slots, one for your password and one for the recovery code. Neither credential is stored, and the password cannot be recovered from the key file.

Enabling or disabling re-encrypts the whole profile in place and verifies every image before the change takes effect, so a failed conversion leaves the previous state intact. Keep a verified backup and enough free space for a second copy during conversion.

## What stays unencrypted

Encryption does not cover plain `.json` backups made before it was enabled, Markdown and HTML exports, the clipboard, or anything on screen while the app is unlocked. Scheduled backups made while the app is locked are skipped rather than written unencrypted.

That boundary is the honest part. A locked app with unencrypted files is still readable from disk. An encrypted profile is not, and a lost password plus a lost recovery code means losing access.

## Which one do you need?

- Use a password and auto-lock when the risk is someone sitting at the PC while you step away. The privacy shield and auto-lock cover that.
- Use full encryption when the risk is the files themselves: a shared PC, a disk that may be copied, or backups that leave the machine.
- Keep the recovery code somewhere safe and separate from the computer. It is the only way back if the password is lost.
