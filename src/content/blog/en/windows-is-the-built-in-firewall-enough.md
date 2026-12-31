---
title: 'Is the Built-in Windows Firewall Enough? Per-App Rules and Default-Deny'
description: 'Windows Firewall blocks ports, but it does not ask which program is connecting. Default-deny per-app rules change that, and core services stay working.'
category: 'security'
published: 2026-12-31
updated: 2026-12-31
readingTime: 5
keywords:
  - Windows Firewall
  - default deny firewall
  - per-app firewall
  - CyberWall
  - firewall rules
featured: false
app: cyberwall
image: '/screenshots/cyberwall/main-en.webp'
imageAlt: 'CyberWall Firewall dashboard with a green Protection Active toggle, live 60s traffic graph, Allowed and Blocked rule groups, country flags and throughput pills.'
---

The Windows Firewall has protected your PC for years, and it is not broken. It blocks inbound connections by default, allows the services Windows needs, and keeps the operating system usable out of the box. For most everyday use, that is enough.

The gap appears when you ask a different question: which programs on this machine are allowed to reach the internet, and when did they start? Port and protocol rules answer the first half poorly. A browser, an installer, a silent updater and a brand-new download can all use the same port, so a rule that trusts the port trusts every program that uses it.

## The built-in firewall is not broken

Windows Firewall already does the heavy lifting. It filters traffic, it survives reboots, and it needs no third-party component to run. What it does not do is decide by application. Its rules are written for ports, protocols and program paths you configure yourself, and most people never write them.

That is the real difference between a firewall that exists and a firewall you can reason about. Default-deny per-application control moves the decision from the port to the program, and it asks you when something new appears.

## What default-deny changes

Default-deny reverses the default. Instead of allowing traffic until a rule says otherwise, unknown programs are blocked until you allow that specific executable. The change is practical in four ways:

- A new program cannot reach the internet just by launching. It has to earn access, once, with a decision you make.
- You see the attempt. The prompt names the program, its path and the destination, so the decision is informed rather than automatic.
- Rules stay tied to the executable. Two programs with the same file name do not overwrite each other's rule, because each rule carries a hash of the full path.
- Turning protection off restores your original policy instead of leaving your machine in a blocked state.

## Windows Firewall blocks first, CyberWall decides

[CyberWall](/apps/cyberwall/) does not replace the Windows Firewall. It uses the filtering engine that already ships with Windows, and it applies every decision as a Windows Advanced Firewall rule.

1. An application tries to connect, and the Windows Firewall blocks the attempt.
2. CyberWall detects the blocked attempt through WFP drop events and checks whether a rule already exists for that executable.
3. If no rule exists, you get a prompt with the app identity, the remote address and the direction of the connection.
4. Your answer becomes a Windows Firewall rule. Allow always and Block save a persistent rule. Allow once grants access for about 10 minutes. Dismissing the prompt, or letting it expire, saves no rule at all.

Because the decision is a Windows Firewall rule, it survives a CyberWall restart and can be inspected in the Windows interface. There is no custom WFP filter and no third-party kernel driver to install.

## Why DNS, DHCP, NTP and loopback stay allowed

A strict firewall that breaks name resolution would be unusable. CyberWall keeps core service rules in place while protection is on:

- **DNS (port 53)** so names resolve to addresses.
- **DHCP (ports 67 and 68)** so the machine can obtain an address on a network.
- **NTP (port 123)** so the clock stays in sync.
- **Loopback (127.0.0.0/8 and ::1)** so local services can talk to themselves.

These rules stay when protection is turned off as well. Windows needs an explicit allow rule for loopback traffic, so removing them would break applications that talk to `127.0.0.1` while the filter is being torn down.

## Which approach fits your PC

The built-in firewall is a good fit if you trust every program you install and rarely change what runs on the machine. Per-app default-deny is a better fit when new software appears often, when you want to know which program is calling home, or when you prefer to decide once and keep the decision.

- Use the built-in firewall alone if your software set is stable and you never want prompts.
- Use a per-app firewall if you install frequently, test software, or work with tools that connect in the background.
- Keep both. The per-app layer decides by executable, and the Windows Firewall enforces it.

If you want to see how a prompt actually works, read [how to read a CyberWall connection prompt](/blog/how-to-read-a-cyberwall-connection-prompt/). The short version: nothing is saved until you answer, and ignoring a prompt leaves the app blocked rather than silently allowed.
