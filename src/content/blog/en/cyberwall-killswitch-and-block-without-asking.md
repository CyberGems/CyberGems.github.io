---
title: 'Killswitch and Block Without Asking: When CyberWall Stops Asking'
description: 'Ask to Connect, Block without asking, Killswitch and Disabled are four different levels of control. Learn when silence is better than a prompt, and how to come back.'
category: 'security'
published: 2026-12-31
updated: 2026-12-31
readingTime: 5
keywords:
  - CyberWall killswitch
  - block without asking
  - firewall modes
  - default deny
  - lockdown
featured: false
app: cyberwall
image: '/screenshots/cyberwall/alerts-en.webp'
imageAlt: 'CyberWall floating alerts showing a first network activity toast, an auto-block alert with an Allow this program button and a stacked monitor alert for an app version change and restored internet access.'
---

Ask to Connect is the default because prompts are useful. They tell you what a program wants to do before you allow it. But a prompt in the middle of a fullscreen game or a presentation is the worst possible moment to make a firewall decision.

CyberWall has four modes, and they differ in one thing only: whether unknown programs get a chance to ask. The mode does not change what allowed programs may do. It changes whether unknown programs are blocked silently or get a prompt first.

## The four modes at a glance

| Mode | What unknown programs get | What allowed programs get |
|---|---|---|
| Ask to Connect | A prompt, then your decision | Normal access |
| Block without asking | Silent block, no prompt | Normal access |
| Killswitch | Total lockdown, no prompt | No access at all |
| Disabled | No filtering | Normal access |

The mode selector lives in the main window toolbar. The tray menu only switches protection on or off, so a mode change is always a deliberate action in the main window.

## Ask to Connect: the everyday default

This is the mode for normal work. A program with no rule prompts you, and your answer becomes a rule. Allow always and Block persist. Allow once lasts about 10 minutes. Dismissing a prompt, or letting it expire, saves no rule and leaves the app blocked until you decide.

Use this mode when you install software, test something new, or simply want to know what a program is doing online. It is the only mode that keeps the decision in your hands.

## Block without asking: quiet hours

Block without asking is the mode for when prompts would be disruptive. Unknown programs are blocked silently, while every program you have already allowed keeps working normally.

- During a game or a presentation, when a prompt would break immersion or a fullscreen session.
- While you are away from the desk and do not want a backlog of prompts waiting for you.
- When you are testing whether a new program actually needs the network at all.

Switch back to Ask to Connect when you return. Any program that needed access during the quiet period will prompt again, and you can decide then with full information.

## Killswitch: total lockdown

Killswitch blocks all network traffic, including programs you have already allowed. No prompts are shown, and there is nothing to decide. It is an emergency tool, not a daily mode.

- Use it when you suspect something is wrong and want the machine off the network immediately.
- Use it before handing the PC to someone else, or while you clean up a suspicious installation.
- Exit it by switching back to another mode in the main window. Your rules are still there when you return.

Killswitch is the strongest setting CyberWall offers, and the easiest to misunderstand. It does not block only unknown programs. It blocks everything, so a browser, an updater and your mail client all stop until you leave the mode.

## Turning protection off restores your policy

Switching protection off is not the same as forgetting your rules. When protection is turned off, CyberWall restores the original profile policy and removes the per-application rules it applied, so a program you blocked is not left blocked by accident.

The restore is applied in a fixed order and then verified:

1. Outbound access is restored on every profile first, so the machine can reach the internet again immediately.
2. The inbound action that was captured when protection was enabled is applied on top.
3. The effective policy is read back through the firewall API and checked.

If the restore cannot be confirmed, the application rules are kept rather than guessing, and the failure is reported on the next start. The core service rules for DNS, DHCP, NTP and loopback stay in place either way.

For why the app needs administrator rights to do any of this safely, read [why CyberWall needs Administrator rights](/blog/why-cyberwall-needs-administrator/). The short version is that changing firewall policy is a privileged operation, and CyberWall would rather ask once than guess.
