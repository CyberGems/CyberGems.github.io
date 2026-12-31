---
title: 'Why CyberWall Needs Administrator Rights (and Uses No Kernel Driver)'
description: 'CyberWall asks for Administrator because changing firewall policy is privileged. It filters through Windows Filtering Platform and applies rules as Windows Firewall entries.'
category: 'security'
published: 2026-12-31
updated: 2026-12-31
readingTime: 5
keywords:
  - CyberWall administrator
  - Windows Filtering Platform
  - WFP
  - kernel driver
  - Windows Firewall rules
featured: false
app: cyberwall
image: '/screenshots/cyberwall/settings-en.webp'
imageAlt: 'CyberWall Settings tab showing the General and Appearance section with interface language, theme cards, ten accent swatches and quick setup controls.'
---

The first run of CyberWall asks for Administrator rights, and that request is the part people trust least. It is worth understanding before you click anything, because the reason is mechanical rather than convenient.

CyberWall changes the firewall policy of every Windows profile while protection is on. That operation is privileged by design in Windows, and a program that cannot make it cannot filter anything at all. Asking once, at startup, is the honest version of that constraint.

## Why CyberWall asks for Administrator

Three things require elevation, and all three are about the firewall itself:

- **Changing the profile policy.** While protection is on, every profile is set to block inbound and block outbound, so unknown programs are stopped before they reach the network.
- **Applying per-application rules.** Each decision you make becomes a Windows Advanced Firewall rule, and creating those rules needs administrative rights.
- **Enabling the audit subcategory.** WFP drop events only arrive while the Security audit subcategory is enabled, and that toggle is privileged too.

If CyberWall ran without elevation, it could show you a friendly window and do nothing. Administrator rights are what make the filtering real.

## No kernel driver, by design

Most firewalls install a kernel driver to see traffic early. CyberWall does not. It works at two levels that already exist in Windows:

- **Kernel level: WFP.** CyberWall reads WFP drop events, including the audit events logged when the Windows Firewall blocks a connection. Detection is real-time and catches short-lived command line programs such as `git`, `curl`, `dotnet` and `ssh` within milliseconds.
- **User level: Windows Advanced Firewall.** Every decision is applied as a rule in the built-in firewall, with `netsh` and PowerShell as fallbacks. There is no custom WFP filter to install and nothing to uninstall from the kernel.

A TCP polling fallback covers cases where an event is missed, so a program that connects and disconnects quickly still gets caught. The trade-off is deliberate: no driver means less surface for a crash to take down the whole system, and every rule remains visible in the Windows Firewall interface.

## What changes while protection is on

While protection is running, the audit subcategory that feeds the drop events is enabled, and the profile policy is set to block. Both are restored when CyberWall stops, so the Security log does not keep growing afterwards.

The core service rules are the exception. DNS, DHCP, NTP and loopback stay allowed, and those rules remain even when protection is turned off, because Windows needs an explicit allow rule for loopback traffic. Removing them would break applications that talk to `127.0.0.1` while the filter is being torn down.

## If CyberWall stops unexpectedly

A default-deny policy is a persistent Windows setting, so a crash could leave the host without connectivity. CyberWall guards against that with a scheduled task named **CyberWall Recovery**:

- The task checks a heartbeat file every two minutes while protection is on.
- If CyberWall is running, the task does nothing.
- If CyberWall stopped unexpectedly, the task restores a usable policy, block inbound and allow outbound, and removes leftover Block and Killswitch rules.
- The task is disarmed when CyberWall closes cleanly, so it never interferes with a normal shutdown.

If the restore cannot be confirmed, the task stays armed and tries again, and you are warned on the next start instead of left with a machine that silently cannot reach the internet.

## Normal mode or Windows Service mode

Most people run CyberWall as a normal application. It asks for Administrator through UAC at startup, and the filtering runs while the application is open.

A Windows Service mode exists for machines where the filtering should survive the user session. The service runs as SYSTEM and takes over the filtering work, which means the application no longer needs to be open for the policy to hold. It is a deliberate choice for shared or unattended machines, not a requirement for everyday use.

For what to do when a prompt appears, read [how to read a CyberWall connection prompt](/blog/how-to-read-a-cyberwall-connection-prompt/). The short version is that the prompt is where the Administrator right becomes a decision you control.
