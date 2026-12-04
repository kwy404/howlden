# Changelog

All notable changes to howlden are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.0] - 2026-12-04

### Changed

- Joining is one step. Type, paste or scan the six words (or open the QR link) and you are in. Nobody reads confirmation words back, nobody types them, and there is no Accept or Confirm button: the words themselves are the key, so share them only with the people you invite. Everyone already in the den connects to the newcomer by themselves.
- One set of den words now lets in everyone you give them to until they expire in 10 minutes, each person with an invite of their own. A friend invite is still for one person.
- Friends and dens stay. Every friend and den member is kept on both sides until someone removes them, and you connect again by yourselves when you both have howlden open: after a reload, a new network, both of you restarting, or days apart. No new invite is needed. Offline friends show as offline with a note that they connect by themselves.
- Calling a friend you met in a den needs no invite: the call rings as soon as they are online.
- A friend whose identity key changed is shown a notice instead of being kept out.
- Den menu: Disconnect stays disconnected until you choose Connect.

### Fixed

- Messages sent while someone was away now reach them when they come back. Before, the history was only exchanged with the person who invited you, once.
- A member who reloaded or lost the network had to be invited again to see the den.
- Two connections to the same person opening at once (for example an invite and a reconnect) could close each other, leaving nobody connected, or play the lost connection sound for a moment.
- A member invited again lost their place in the den, which could change who relays for the others.
- A friend you removed came back as a friend the next time you met in a den.
- Den changes made right before a reload (new members, read marks) could be lost.

## [0.3.1] - 2026-12-04

### Changed

- The app no longer uses the browser's own form controls. Switches, checkboxes, radio cards, selects, sliders, the accent color picker and the backup file picker are Voodoo.js components drawn with the app's colors in both themes, with labels, keyboard support (the slider takes arrow keys, Page Up and Down, Home and End) and the same settings behind them. The app now loads Monsoon 0.2.1.
- The pictures in the tour, the use cases, the guides and the guide cards are redrawn in the lookout palette of the website, with forest ridges, pine rows and the fire lookout on the far ridge, instead of the old purple drawings under a color filter.
- Every guide is now also in Portuguese, Spanish and Japanese. The guide index, the home page, the footer, search and the sitemap of each language link to the guides in that language.
- CI also runs on Node 24.

### Fixed

- The 404 page works on the local server: `scripts/serve.mjs` also answers under `/howlden/`, the base path of GitHub Pages. Search results on the 404 page pointed to a broken address and now open the right page.
- The create channel dialog labeled the channel type as "Channel name".
- A wrong answer in the friendly check at sign up logged an error when its shake animation ended.

## [0.3.0] - 2026-12-04

### Added

- The website in four languages: English, Portuguese, Spanish and Japanese. Each language has its own home page and guide index with hreflang links, its own search index, and a language menu that remembers the choice. Every visible string, aria label, alt text and meta tag comes from `scripts/site/i18n/`, and `npm run site:i18n` (also part of `npm run site:check`) fails when a language is missing a string.
- The README in Spanish and Japanese, next to the Portuguese one in `i18n/`.

### Changed

- A new look for the website: a fire lookout radio station. Original drawings of the lookout tower, the pack's mesh of towers and a radio for the 404 page; a tuning dial under the top bar whose needle follows the section in view; the demo as a radio console with VU meters and a magic eye that closes as the friends connect; tour pictures that arrive like slow scan TV; invites shown as QSL cards. Light and dark themes both follow the system until you pick one. Notes in `scripts/site/DESIGN.md`.
- The website now uses Monsoon 0.2.1, Voodoo.js 1.1.1 and glyphfox 1.3.1 icons, and its footer credits all three.
- CI uses actions/checkout and actions/setup-node v7, so it no longer runs on the deprecated Node 20 action runtime.

### Fixed

- The backup test could fail at random: it checked that the encrypted file did not contain the letters "Ana", which base64 ciphertext sometimes does. It now looks for the name as a JSON value.

## [0.2.0] - 2026-10-17

### Added

- A big "Call a friend" button on the home screen: one tap makes the six words, opens the share menu (or copies the words where there is none), and starts a voice call as soon as the friend types them; the friend's phone rings.
- Stickers drawn for howlden: Luna the wolf in eight moods (wave, howl, love, laugh, party, sleepy, thanks, cool), built from SVG shapes, with a small animation when they arrive and on hover.
- Reactions pop when they are added, and live reactions float over a call from the sender's tile for everyone in it (not stored, rate limited).
- Push to talk on touch screens: a big "Hold to talk" button in the call, and a Push to talk switch in the call's More menu.
- Music mode for a call: echo cancellation, noise suppression, automatic gain and our own noise suppression off, stereo where the device has it, and the Opus bitrate raised to 128 kbps. Others see a Music tag.
- Local call recording: after a confirmation, everything this device hears in the call is mixed into one audio file (WebM or Ogg Opus, or MP4) that stays on this device until you download it. Everyone in the call sees a "Recording" notice with who records, hears a short sound and gets a message; the recorder sees a timer and a Stop button. The notice comes from howlden itself and cannot stop someone who records with another program.
- Threads: "Reply in thread" opens a side panel with its own composer; the message shows how many replies it has and who replied. Thread replies sync like other messages and stay out of the main timeline.
- Pinned messages per channel (anyone may pin or unpin, the last change wins) with a Pins panel.
- Search across the den with filters: `from:name` or `from:me`, `has:file`, `has:image`, `has:voice`, `has:link`, `has:poll`, `has:sticker`, `before:` and `after:` a date, and quoted phrases. It runs on this device only.
- Polls with live results, single or multiple choice, from the attach menu or `/poll Question | A | B`. Votes merge like reactions, so late joiners get the same results.
- Voice messages: record from the composer's microphone button (up to 5 minutes), see a 48 point waveform, seek on it and play at 1x, 1.5x or 2x.
- A file gallery per channel: images in a grid, then files and voice messages.
- Syntax highlighting in code blocks for common languages, drawn with one text node per token (never parsed as markup).
- A formatting toolbar (bold, italic, strikethrough, spoiler, code, code block, quote) with Ctrl+B and Ctrl+I.
- Edit history: earlier versions of an edited message are kept (up to 10) and shown from "(edited)".
- Forwarding a message to any channel or direct conversation, labeled with who wrote it and where.
- Slash commands with suggestions: `/me`, `/roll 2d6`, `/coin`, `/poll`, `/shrug`, `/tableflip`, `/unflip`, `/nick`, `/clear` (this device only) and `/help`. Start with `//` to send a message that begins with a slash.
- Saved messages and reminders on a message, kept only on this device, with a Saved panel and a reminder card when it is time.
- Read markers: a "Jump" bar to the first unread message when it is out of view; drafts are now kept per channel across reloads; the typing line names up to three people.
- Custom status with an end time (30 minutes, 1 hour, 4 hours, today or never); peers stop showing it once it expires.
- The reaction picker shows your most used reactions first.
- Special dates, with the shared seasons script of the site: a quiet accent in the app chrome, Luna in costume on the first screen, a seasonal sticker and a seasonal reaction offered only during the season (New Year, Carnival, Easter, Valentine's, Festa Junina or Midsummer, Halloween, Christmas), seasonal empty states, a "Halloween mode" style switch on the home screen, and softer seasonal message sounds at Christmas, New Year and Halloween.
- One menu for the whole app, opened by right click, a long press on touch screens, or the Menu key and Shift+F10: on messages (quick reactions, reply, thread, edit, forward, pin, mark unread, save, remind, copy text, copy a link to the message, select, delete), people (profile, message, call, a volume slider, mute for me, hide video for me, copy name, add friend), channels (mark read, mute, notifications, copy an invite, rename, settings), dens in the rail, conversations, friends, links, images and files (open, save, copy), and call tiles (volume, mute, pin to the big view, full screen). It uses menu roles, arrow keys, Home and End, typeahead, submenus, Escape, and flips to stay inside the screen.
- A quick switcher (Ctrl+K) to jump to any channel, conversation, friend or action by typing a few letters, with # and @ to narrow it.
- A shortcuts sheet (Ctrl+/), Alt+arrows between channels (with Shift for unread ones), Escape back to the newest message, Shift+Escape to read a whole den, Ctrl+Shift+M, D, E and O in calls, and letters on a focused message (R, E, T, P, U, S, C, +, Delete).
- A pop out call window that stays on top while you use other apps, where the browser supports it, with faces or video, who is speaking, mute, deafen, camera and hang up; other browsers get picture in picture.
- Notification settings: all messages, only mentions and direct messages, or nothing, per den from its menu; muted channels; quiet hours every day; and an option to hide message text in notifications.
- Read receipts as an option, off by default: people who both turn them on see "Seen by" under their last message. Nothing is stored.
- Mute for me and hide video for me, per person and only on this device.
- Mark unread, select several messages to copy, save or delete your own, a link to a message that opens it for den members who have it, and "Jump to present" with a count of new messages.
- Image groups with a "+N" tile, a lightbox with arrows and copy, a live preview of formatted text, search results with the words marked and arrow keys, and drafts marked in the channel list.
- An info panel next to the chat: the den or friend, a notifications switch, shared images and files, and the member list.
- A quick status menu on your own card, and microphone, speaker and camera choices from the call controls and the user panel.

### Changed

- A darker look: panels float on a near black background with one violet accent, messages sit in rounded bubbles (yours on the right; Settings can switch back to a flat list), hover actions on messages include your most used reactions, and categories in the channel list fold.
- The call stage is black with large rounded tiles in a grid that fills the space, a name pill and a "..." button on each tile, a LIVE badge on screen shares, grouped controls with device menus, and pop out and full screen in the corner.
- The voice connected card has quick buttons for camera, screen, live reactions and pop out.
- Invites are six words and a QR code only. No link or URL text is shown anywhere, and sharing sends the words as text. The QR code still holds the words so a phone camera opens the app with them.
- The invite link and reply link mode ("Zero third parties") is gone from the app and from Settings. Opening an invite link from an older version explains that six words are needed now.
- With reduced motion, the new animations stay still; reactions over a call fade in place instead of flying.
- The website opens with one short line, three steps and a two window demo of Luna and Nova connecting with six words, then a 30 second tour and the live app preview. It keeps four plain guides in English and two in Portuguese, describes six word invites only, and dresses up for special dates with the pack in costume and an off switch.
- Shorter READMEs, package description and keywords, with no references to other brands.

### Fixed

- A phrase pasted into the six word boxes now spreads over all six even when a phone keyboard inserts it without a paste event.

## [0.1.1] - 2026-10-14

### Added

- Connect with six words instead of a link: the inviter shows six BIP39 words and a small QR code, the friend types or scans them and is in, with nothing to send back. Both devices derive a topic and an AES-GCM key from the words (PBKDF2, then HKDF) and meet on several public MQTT relays at once (EMQX, HiveMQ, Mosquitto) through a small MQTT 3.1.1 client written for howlden. The relays only see ciphertext; replayed and stale messages are rejected; the words work once and expire after 10 minutes. The first four letters of each word are enough and single typos are fixed.
- Six confirmation words made from both DTLS certificates: the joiner reads them, the inviter types them, and three wrong tries refuse the guest before anything is shared. A known friend whose identity key verifies is let in on the signature, so calling a friend needs only the six words. Words work for den invites, friend invites and calls.
- A "Zero third parties" setting that keeps the invite link and reply link exchange.
- Strong noise suppression, on by default: an AudioWorklet runs a 90 Hz high pass, an 8 kHz low pass, spectral suppression with an adaptive noise floor and a decision directed Wiener gain, and a voice activity gate with attack, hold and release. About 10.7 ms of added latency and about 1.3% of one CPU core. On synthetic tests (pink noise, fan hum and keyboard clicks under a voice like signal) it lowers the noise by about 31 dB in the pauses right after speech and by about 73 dB when nobody talks (the spectral part alone: about 23 dB), keeps speech band energy within 0.5 dB, and keeps the gate shut for clicks, fans and hum. Echo cancellation and automatic gain are always on, voice isolation where supported. Settings offer Off, Standard and Strong, a gate sensitivity slider, a live meter and a "Test my mic" loopback; the speaking ring follows the processed signal.
- The shared screen becomes the focused stage, with a filmstrip, full screen, picture in picture, double click to focus, and a draggable divider between a 1 to 1 call and its chat.
- Original interface sounds made with WebAudio (calls, people joining and leaving, mute, deafen, messages, mentions, the incoming call ring, screen share, connection), with a volume slider, a switch per sound and a Do not disturb mode.

### Fixed

- Pasting a reply in a friend invite could show "Failed to set remote answer sdp: Called in wrong state: stable" when the reply was applied twice (paste and click, or a reply handed over by another tab). Answers are now idempotent everywhere (invites, introductions, renegotiation for video and screen share, reconnects), the Connect button waits while connecting, and errors are shown in plain words instead of browser messages.
- The user card on a message author no longer overlaps the composer or clips the name: it flips and shifts inside the viewport and shows the full name, tag, badge and status.
- A guest who is refused no longer ends up in either friends list.
- The landing preview, the mesh illustration and a guide still said 8 people: everything now says 5.

[0.4.0]: https://github.com/kwy404/howlden/releases/tag/v0.4.0
[0.3.1]: https://github.com/kwy404/howlden/releases/tag/v0.3.1
[0.3.0]: https://github.com/kwy404/howlden/releases/tag/v0.3.0
[0.2.0]: https://github.com/kwy404/howlden/releases/tag/v0.2.0
[0.1.1]: https://github.com/kwy404/howlden/releases/tag/v0.1.1

## [0.1.0] - 2026-10-14

### Added

- The howlden web app: dens with text channels and voice channels, video, screen share, files sent browser to browser, reactions, mentions and replies, for up to 5 people per den.
- Local profiles with no email, password or phone: a username, an avatar and a signing key pair (Ed25519 where supported, ECDSA P-256 otherwise) made on the device, with an optional PIN lock and encrypted backups.
- Serverless invites: the WebRTC offer, compressed with deflate-raw and written as base64url, travels in a link and a QR code; the guest answers with a reply code. The den then introduces newcomers to every member over existing encrypted links.
- An own QR code encoder (byte mode, error correction, masking) and camera scanning with BarcodeDetector where available, with paste as a fallback.
- End to end encryption by WebRTC (DTLS and SRTP), an optional den passphrase (PBKDF2 to AES-GCM) and a connection fingerprint to compare.
- Detection of failed connections behind strict NAT, explained in plain words, and a setting for your own TURN servers, stored locally.
- An installable PWA with a service worker that opens offline once loaded.
- The website: a landing page with a live, interactive preview of the app, honest limits, a comparison of server based and direct chat, an FAQ, 12 English guides and 3 Portuguese guides with hreflang, a sitemap, robots.txt, an Open Graph image per page and a 404 page.
- Luna the wolf, her pack, 44 icons and 14 illustrations, each in a dusk and a night version.

[0.1.0]: https://github.com/kwy404/howlden/releases/tag/v0.1.0
