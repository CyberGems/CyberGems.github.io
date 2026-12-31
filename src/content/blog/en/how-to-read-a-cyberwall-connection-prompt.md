---
title: 'How to Read a CyberWall Connection Prompt: Allow Once, Always, or Block'
description: 'A CyberWall prompt names the app, its path and the destination. Learn what Allow once, Allow always, Block and Dismiss each save, and what ignoring saves.'
category: 'security'
published: 2026-12-31
updated: 2026-12-31
readingTime: 5
keywords:
  - CyberWall prompt
  - firewall prompt
  - allow once
  - allow always
  - block application
featured: false
app: cyberwall
image: '/screenshots/cyberwall/prompt-en.webp'
imageAlt: 'CyberWall connection prompts comparing a single outbound prompt for CyberStudio Sync with a stacked three-card prompt with a count badge, scroll bar and Allow all and Block all header buttons.'
---

A prompt is the moment CyberWall hands the decision to you. It appears because a program tried to connect and no rule exists for it yet. Read it slowly, because what you choose determines whether a rule is saved at all.

Nothing is created while the prompt is open. The connection stays blocked under default-deny until you answer, and the answer is what creates a rule. That is the whole model: the firewall blocks first, and your decision is the only thing that changes the state.

## What the prompt shows you

A good prompt answers the question before you decide. CyberWall shows:

- The app icon and display name, resolved from the program's own metadata.
- The full executable path, which is the key the rule will use.
- The remote address and port, so you can see where the connection goes.
- The protocol and direction, inbound or outbound.
- A country flag for the destination, looked up locally without sending the address to an external service.

If any of those look wrong for the program you launched, that is useful information. A browser reaching your own address is expected. A helper process you did not start reaching an unfamiliar address deserves a closer look.

## The four answers, and what each one saves

Only two answers create a persistent rule. The other two leave the app blocked.

- **Allow always** saves a persistent allow rule for that executable path. The next connection goes through without a prompt, including after a reboot.
- **Allow once** grants access for about 10 minutes and saves no persistent rule. It is the right choice while testing something you are not ready to trust.
- **Block** saves a persistent block rule. The program stays blocked until you change or delete the rule.
- **Dismiss** closes the prompt without saving anything. The app stays blocked under default-deny and the decision waits in the Notification Center as a pending item, where you can allow or block it later.

## Ignoring a prompt does not create a rule

This is the behavior people most often guess wrong. Letting a prompt expire does not block the program permanently, and it does not allow it either. It leaves the decision open.

- The prompt closes after a configurable timeout, 5 minutes by default and adjustable from 30 seconds to 30 minutes.
- No rule is saved. The app remains blocked under default-deny and appears as **Waiting for your decision** in the Notification Center.
- On the next connection attempt, after a 60-second cooldown, the prompt comes back.

If you would rather have silence, enable **Auto-block unanswered prompts** in Settings. With auto-block on, an unanswered prompt becomes a persistent block rule when the timer expires. It is off by default, because a block rule you never chose is harder to explain later than a prompt you ignored.

## Companion programs that travel together

Some programs launch helpers that look unfamiliar. CyberWall resolves the known companion executables so you do not have to approve every helper by hand:

- Git and its helpers such as `git-remote-https`, `git-remote-http` and `ssh`.
- Edge WebView2 host processes, mapped back to the application that embeds them.
- Updaters and installers that belong to a program you already allowed.

If the prompt is for a helper of something you trust, allow the parent program and let the companion resolution do the rest. If the helper is not on a known list, decide on its own merits.

## A simple decision rule

Start with the program you know, then decide about the destination.

1. If you recognize the program and the destination, choose **Allow always** and stop seeing the prompt.
2. If you recognize the program but not the destination, choose **Allow once** and check what it did.
3. If you do not recognize either, choose **Block** and investigate before allowing anything.

When in doubt, dismiss. A dismissed prompt costs you nothing but a second look, and the pending decision stays available until you decide. For the modes that stop asking altogether, read [Killswitch and Block without asking](/blog/cyberwall-killswitch-and-block-without-asking/).
