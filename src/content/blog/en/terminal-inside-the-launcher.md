---
title: 'A Terminal Inside the Launcher: Search First, Run Second'
description: 'Opening a terminal to run one command costs three steps. A built-in terminal with persistent PowerShell and CMD sessions keeps the command next to the search.'
category: 'productivity'
published: 2026-12-28
updated: 2026-12-28
readingTime: 5
keywords:
  - terminal
  - PowerShell
  - launcher terminal
  - command palette
  - CyberLauncher
featured: false
app: cyberlauncher
image: '/screenshots/cyberlauncher/terminal-en.webp'
imageAlt: 'CyberLauncher embedded Cyber Terminal running PowerShell commands and tests inside the launcher workspace.'
---

Opening a terminal to run one command costs three steps: find the terminal, open it, then type. The command itself is the easy part. A terminal inside the launcher removes the first two steps, so a search and a command stay in the same window.

CyberLauncher includes a Cyber Terminal with persistent PowerShell and CMD sessions. Everything typed goes to the shell, exactly as in a standalone window, with native history and shell features.

## Open it without leaving the launcher

1. Press `Ctrl+J`, click the terminal button in the top bar, open **More options → Cyber Terminal**, or find it in the Command Palette with `Ctrl+K`.
2. Close it with `Ctrl+J` again, or with `Alt+Q`.

## Switch shells without losing history

- Press `Alt+1` for PowerShell and `Alt+2` for CMD, or switch from the toolbar. Each session keeps its own history, and the shell remembers what you typed.
- `↑` and `↓` walk native shell history, `Alt+I` interrupts the foreground command, and `Alt+C` and `Alt+V` copy and paste.
- `Alt+O` opens the session folder in Explorer, and `Alt+E` opens an external terminal in the current folder.
- `Alt+L` clears the screen, `Alt+R` restarts an exited session, and `Esc` sends Escape to the shell.

## Use it for real work

```
notepad
calc
dir
git status
```

These run exactly as they would in a standalone PowerShell or CMD window, with pipes, batch scripts and interactive programs supported. A command you run every day stays one shortcut away instead of one application away.

## Keep the terminal tidy

- Sessions persist, so a long command does not lose its output when you switch views.
- Close the terminal to return to search, and the search state is still there when you come back.
- Use the terminal for quick commands and the file index for finding files, so each tool does the job it is good at.

## Before you rely on it

1. Confirm the shell you need. PowerShell and CMD behave differently, and the session remembers which one you picked.
2. Test a command you know, like `dir`, before typing something destructive.
3. Keep the launcher visible when you run something you need to watch, and use Hide on Blur only when you want it to disappear.

A terminal that lives in the launcher turns a three-step task into one. Search first, run second, and the command stays where you found it.
