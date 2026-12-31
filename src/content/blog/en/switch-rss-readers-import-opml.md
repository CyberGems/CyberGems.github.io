---
title: 'Switch RSS Readers in Two Minutes: Import Your OPML and Move On'
description: 'Moving to a new RSS reader usually means re-adding fifty feeds by hand. Import your OPML instead, check the folders and run a first refresh.'
category: 'productivity'
published: 2026-12-26
updated: 2026-12-26
readingTime: 5
keywords:
  - import OPML
  - switch RSS reader
  - OPML import
  - RSS reader migration
  - CyberFeeds
featured: false
app: cyberfeeds
image: '/screenshots/cyberfeeds/welcome-en.webp'
imageAlt: 'CyberFeeds three-panel window with editorial photography article cards, a Video badge, folder groups and the Reading Space overview.'
---

Changing RSS readers usually means re-adding fifty feeds by hand, one URL at a time. The folder structure disappears, duplicates creep in, and the move takes longer than the reader you are leaving. OPML exists for exactly this reason, and most readers export it in one click.

CyberFeeds imports OPML with its folder structure, skips duplicates, and leaves the first refresh to you. The move takes minutes, and the library arrives organized the way you already know it.

## Export first, in the old reader

1. Open your current reader and export your feed list as an `.opml` file.
2. Keep the file somewhere you can find it. It is the only thing the move needs.
3. Do not unsubscribe anything yet. A failed import should not cost you the only copy of the list.

## Import in CyberFeeds

1. Open **Settings → Backup & Data → Feed Lists** and choose **Import OPML**.
2. Select the exported file. Your feeds and folders appear automatically, and duplicates are skipped.
3. Run **Refresh** to fetch the latest articles, so the library is not empty on first open.
4. Make a **Backup** once the list looks right. It is the cheapest insurance against a bad import.

## Check before you delete anything

- Open the sidebar and confirm the folders match the old reader. Folders arrive with the import, so a missing folder usually means the export was incomplete, not that the import dropped it.
- Search the sidebar by title or URL to find a feed that should be there. Matching folders expand while you search, so a hidden feed is easy to spot.
- Preview a feed you did not expect before subscribing to more. The preview shows the title, description, last update and article count, so a wrong feed is visible before it joins the list.

## Add feeds you missed

- Paste a website address instead of a feed URL. CyberFeeds discovers RSS and Atom feeds on the page and lists what it finds.
- For YouTube, paste a channel URL, a handle like `youtube.com/@ChannelName`, a video URL or a playlist. CyberFeeds resolves it to the feed, no channel ID lookup needed.
- For Reddit, enter `r/subreddit` or `u/username`. CyberFeeds falls back from RSS to the JSON API when needed.

## Keep it from going stale

- The default polling interval is 15 minutes. Increase it if you read in bursts, and decrease it if a feed needs to arrive quickly.
- Pause a feed or a folder when you do not want it, and resume it later. Pausing stops fetching, not the subscription.
- Run **Feeds Doctor** when a feed stops updating. It reports broken feeds, redirect problems and SSL issues, and shows the latest error from the feed.

A move is only done when the old list is gone from the old reader and the new one reads the same way. Import, refresh, back up, then delete the old copy.
