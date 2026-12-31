---
title: 'Import Your Windows Shortcuts, Then Sync Without Losing Your Order'
description: 'Rebuilding a launcher by hand wastes an afternoon. Import from the Desktop, Start menu and Store apps with a review step, then sync additively.'
category: 'productivity'
published: 2026-12-26
updated: 2026-12-26
readingTime: 5
keywords:
  - import shortcuts
  - Windows Import Sync
  - Steam games
  - Microsoft Store apps
  - CyberTray
featured: false
app: cybertray
image: '/screenshots/cybertray/settings-en.webp'
imageAlt: 'CyberTray Settings window on General tab with default view toggles, watcher off by default, data management and window behaviour controls.'
---

Rebuilding a launcher by hand wastes an afternoon. Every shortcut you drag in is a minute, and the order you build takes another hour to fix. Windows already has most of those shortcuts, so the move should start from them.

CyberTray reads the shortcuts Windows already has and brings them into the shelf, with a review step before anything enters the library. Later syncs are additive, so an import never deletes or reorders what you already organized.

## Import with a review first

1. Open the **Import** button in the shelf toolbar, which opens Windows Import & Sync directly.
2. Pick the source: Desktop, Start menu, any custom folder, or Microsoft Store apps.
3. Choose the destination folder and review which items to keep. Nothing enters the library until you confirm.

That review step is the whole point. A Start menu full of utilities you never use should not become a shelf full of utilities you never use.

## Later syncs stay additive

- New items are added, and changed targets are updated. Folders, hotkeys, favorites and usage stats stay as you left them.
- Names and icons follow the source unless you have customized them, so a renamed app updates without losing your edits.
- Shortcuts that disappear from disk are reported, never removed automatically. Deleting a shortcut is your decision, not the sync's.
- The last import can be reverted in one click, from the import panel or from the success toast after applying.

## Icons, Store apps and Steam

- Imported shortcuts render the real application logo at full resolution, up to 256 px, without the shortcut arrow. Store apps take their logo from the app's own manifest, so tiles stay sharp at any icon size.
- Desktop shortcuts of Store apps resolve to the app id from inside the `.lnk`, so those entries keep working after the desktop file is deleted.
- Steam shortcuts resolve to the real game executable, with the game's path in the subtitle instead of an opaque `steam://` string. Games that are not installed keep the original Steam entry and still launch through Steam.
- The **Refresh icon** in a shortcut's context menu drops the cached extraction and resolves again, which is handy after an app updates and changes its logo.

## When to use the new-item watcher

The watcher offers to add shortcuts as they appear, without you opening the shelf. It watches the Desktop, the Start menu and Microsoft Store apps, each with its own toggle, and the notice appears bottom-right on the monitor where your cursor is without stealing focus.

- It is **off by default**. Enable it in Settings, General tab, or with the watcher button in the shelf toolbar.
- Anything left undecided waits in the notification center, where you can add, dismiss or clear everything at once.
- Announcements are deduplicated by launch target, so an installer that drops the same shortcut on the Desktop and the Start menu prompts once, not twice.

## Export when you are ready

Export your entire shortcut configuration, with embedded icons, as a JSON backup file. Import restores all shortcuts, categories and settings. This is separate from Windows Import & Sync, which reads the shortcuts already installed on the system.

Import first, review once, then sync. The shelf grows from what Windows already has, and your order survives every sync.
