// User-facing text, in English. This file is the source of truth: every key
// here must have a translation in the other catalogs (the type below makes a
// missing one a compile error), and only user-facing text belongs here.
//
// Placeholders are written `{name}` and filled in by `translate`.
//
// Links that sit inside a sentence are split into `.before` / `.after` parts
// around a separate key for the link text, so nothing has to be assembled from
// HTML. `{n}` counts that take a plural have `.one` and `.other` keys.
export const en = {
  // Navigation and the shell (App.svelte).
  "nav.send": "Send",
  "nav.receive": "Receive",
  "nav.inbox": "Inbox",
  "nav.devices": "Devices",
  "app.updateReady": "A new version of QRSend is ready.",
  "app.reload": "Reload",
  "app.copyLog": "Copy log",
  "app.copyLogTitle": "What happened when, without file names, contents, IDs or addresses: for a bug report",
  "app.logCopied": "Copied ({lines} lines)",
  "app.logSelect": "Select and copy it below",
  "app.openSource": "is open source (Apache-2.0). Nothing you send or receive leaves your devices.",
  "app.featurePreview": "Feature preview",
  "app.storage": "Storage",
  "app.language": "Language",

  // Home.
  "home.title": "Send anything through QR codes",
  "home.intro":
    "Text, files and whole folders travel as a stream of QR codes from one screen to another camera. No network, no accounts — everything happens on your devices.",
  "home.pending.one": "{n} unfinished transfer in your inbox",
  "home.pending.other": "{n} unfinished transfers in your inbox",
  "home.how": "How it works",
  "home.how.body":
    "The sender shows an endless, fountain-coded stream of codes. The receiver only needs enough of them, in any order — missed frames don’t matter, and long transfers can be paused and resumed.",
  "home.how.pair.before": "For private transfers, pair your devices once on the ",
  "home.how.pair.link": "Devices",
  "home.how.pair.after":
    " page: data is then end-to-end encrypted for the receiving device and signed by the sender.",
  "home.how.offline": "Works offline once loaded. Also available as a command-line tool:",
  "home.how.offline.end": ".",
  "home.how.preview.before": "Curious about what is next? Turn on new features in the ",
  "home.how.preview.link": "Feature preview",
  "home.how.preview.after": ".",

  // Send.
  "send.files": "Files & folders",
  "send.text": "Text",
  "send.dropLabel": "Drop files here",
  "send.dropHint": "Drop files or folders here",
  "send.chooseFiles": "Choose files",
  "send.chooseFolder": "Choose folder",
  "send.removeFile": "Remove {path}",
  "send.textLabel": "Text to send",
  "send.textPlaceholder": "Paste or type anything…",
  "send.total": "Total: {size}",
  "send.whoCanRead": "Who can read it?",
  "send.badge.pq": "post-quantum",
  "send.badge.pqTitle": "Known with its post-quantum keys: encrypted with X25519 and ML-KEM together.",
  "send.badge.older": "older keys only",
  "send.badge.olderTitle": "Known by an ID from before post-quantum keys: encrypted with X25519 alone.",
  "send.badge.oneTime": "one-time key ✓",
  "send.olderWarning.title": "Older encryption.",
  "send.olderWarning.one":
    "{names} is trusted with keys from before post-quantum ones, so this transfer will be encrypted the older way only (no protection against a future quantum computer) — for every receiver of it. Have it show the device ID again and add it on the ",
  "send.olderWarning.other":
    "{names} are trusted with keys from before post-quantum ones, so this transfer will be encrypted the older way only (no protection against a future quantum computer) — for every receiver of it. Have them show the device ID again and add it on the ",
  "send.olderWarning.after": " page.",
  "send.anyone": "Anyone who sees the codes",
  "send.notEncrypted": "not encrypted",
  "send.summary.devices.one": "{n} device",
  "send.summary.devices.other": "{n} devices",
  "send.forward.title": "Forward secrecy",
  "send.forward.before":
    "(optional): if the receiver shows a one-time key (its Receive page, or ",
  "send.forward.after":
    "), read it here before sending. The receiver destroys that key once the transfer has arrived, and a recording of the codes cannot be read later, not even with its device keys.",
  "send.forward.many": "With several receivers, each shows its own key: read one after the other.",
  "send.oneTime.badgeOn": "forward secrecy",
  "send.oneTime.badgePending": "not yet",
  "send.oneTime.done.one": "The receiver's one-time key is read: nothing more to scan.",
  "send.oneTime.done.many": "The one-time key of every chosen receiver is read: nothing more to scan.",
  "send.oneTime.pending":
    "Read: {read}. Still without a one-time key: {wanted}. Each receiver shows its own key, and the transfer has forward secrecy only once all of them are read.",
  "send.oneTime.progress": "{have} of {of} codes of the key read…",
  "send.oneTime.stopScan": "Stop scanning",
  "send.oneTime.scanNext": "Scan the next receiver's one-time key",
  "send.oneTime.scan": "Scan the receiver's one-time key",
  "send.oneTime.paste": "…or paste it",
  "send.oneTime.use": "Use this key",
  "send.oneTime.again": "Read a key again",
  "send.oneTime.againHint": "(only if a receiver has made a new one)",
  "send.oneTime.error":
    "This one-time key belongs to none of the chosen devices (or to one known by its older keys only).",
  "send.pair.before": "To encrypt, first pair the receiving device on the ",
  "send.pair.link": "Devices",
  "send.pair.after": " page.",
  "send.display": "Display",
  "send.density": "Density",
  "send.density.auto": "Automatic",
  "send.density.low": "Low — small screens, older cameras",
  "send.density.normal": "Normal",
  "send.density.high": "High — large screens",
  "send.density.max": "Max — screen recordings",
  "send.speed": "Speed: {fps} codes per second",
  "send.codesOnScreen": "Codes on screen",
  "send.gridFill": "As many as fit the screen",
  "send.capacity.perCode": "{n} bytes per code",
  "send.capacity.rate": "{n} bytes per code · about {rate}/s before losses",
  "send.capacity.chosen": "The code size is chosen from the amount of data: small codes for small transfers.",
  "send.capacity.sharp": "More codes at once need a sharp camera held close, or a screen recording.",
  "send.twoWayOn": "Two-way transfer is on: the player will use this device’s camera to hear from the receiver.",
  "send.resume.summary": "Continuing a transfer that stopped halfway?",
  "send.resume.body":
    "Sending the same data again continues it by itself (if it was not encrypted for a device). To send only what the receiver is missing, type in the resume code it shows (Inbox → How to continue):",
  "send.resume.label": "Resume code",
  "send.start": "Start sending",
  "send.preparing": "Preparing…",
  "send.preparingWith": "Preparing… {pct}%",

  // Receive.
  "receive.answer.alt": "Connection code for the sender",
  "receive.answer.body":
    "The sender offers a direct connection over the local network, much faster than the camera. Show this code to the sender’s camera to connect (tap it for full screen); after that the devices no longer need to see each other.",
  "receive.answer.useCamera": "Use the camera only",
  "receive.feedback.alt": "Feedback code for the sender",
  "receive.feedback.done": "Show this to the sender’s camera once more so it knows everything arrived.",
  "receive.feedback.waiting":
    "The sender asked for feedback. Keep this code in view of its camera: it then sends only what is missing and stops when everything has arrived.",
  "receive.notYet": "not yet",
  "receive.after": "after {s} s",
  "receive.steps":
    "Since the first code: file list {list} · offer to connect read {offer} · answer shown {answer} · connected {connected}. Of {codes} codes read, {notices} were notices and {offers} offers.",
  "receive.stats.before": "Taking in: {ms} ms per batch of {codes} pieces · {waiting} waiting",
  "receive.stats.network": " · network {rate}/s",
  "receive.sound.title": "The sender listens for feedback by sound.",
  "receive.sound.body":
    "This device would answer with short runs of soft notes from its speaker, so the sender sends only what is missing and stops when everything has arrived.",
  "receive.sound.answer": "Answer by sound",
  "receive.sound.silent": "Stay silent",
  "receive.sound.badge": "Sound",
  "receive.sound.active": "Answering the sender by sound. Keep the devices close.",
  "receive.link.badge.local": "Local network",
  "receive.link.badge.internet": "Internet (direct)",
  "receive.link.body.local": "Receiving directly from the sender, and through the camera as well.",
  "receive.link.body.internet":
    "Receiving directly from the sender through the internet (on mobile data, this counts toward the data plan), and through the camera as well.",
  "receive.link.disconnect": "Disconnect",
  "receive.link.error": "No direct connection ({error}); the camera carries on.",
  "receive.colors.advice":
    "The sender shows color codes, but this camera does not tell the colors apart. The transfer still arrives, more slowly than it could: turning off Color codes on the sender is faster.",
  "receive.openUnreached":
    "The sender (a command-line program) offers a network connection, but it could not be reached. Most often a firewall on the sender turns the connection away (the sender says so when it starts, where it can tell); the two devices may also be on different networks. The camera carries on.",
  "receive.tcp.before":
    "The sender (a command-line program) offers a network connection, but only to another command-line receiver (",
  "receive.tcp.after": "). The camera carries on.",
  "receive.foreign.title": "The sender is showing another transfer",
  "receive.foreign.body": "({shown}), not the one this page is waiting for ({waiting}). Its codes are passed over.",
  "receive.foreign.hint":
    "An unfinished transfer continues when the sender sends the very same data again, unchanged: start it again on the sender, and this page carries on where it stopped. (Not if it was encrypted for a device: that is encrypted anew every time, so it has to be received from the start.)",
  "receive.foreign.receive": "Receive the other transfer instead",
  "receive.noStorage":
    "This browser offers no file storage here (private window?), so received data is kept in memory only.",
  "receive.oneTime.done.title": "One-time key.",
  "receive.oneTime.done.body":
    "Show it to the sender before it starts (its Send page reads these codes, or takes the text). This device destroys the key once the transfer has arrived: after that, a recording of the codes cannot be read even with this device's keys.",
  "receive.oneTime.copy": "Copy as text",
  "receive.oneTime.copied": "Copied",
  "receive.oneTime.alt": "One-time key for the sender",
  "receive.oneTime.badge": "key shown",
  "receive.oneTime.intro.title": "Forward secrecy",
  "receive.oneTime.intro.body":
    "Optional, for an encrypted transfer: show the sender a one-time key first, and nobody can read a recording of this transfer later, not even with this device's keys.",
  "receive.oneTime.show": "Show a one-time key",
  "receive.who.from": "From:",
  "receive.who.pqSig": "post-quantum signature",
  "receive.who.olderSig": "older signature only",
  "receive.who.unverified": "Unverified sender",
  "receive.who.claims": "claims to be “{name}”",
  "receive.who.key": "key {key}",
  "receive.who.unsigned": "Unsigned",
  "receive.who.encrypted": "Encrypted for this device",
  "receive.who.fs": "forward secrecy · post-quantum",
  "receive.who.pq": "post-quantum",
  "receive.who.olderEnc": "older encryption",
  "receive.who.olderWarning.title": "Older keys in use.",
  "receive.who.olderWarning.encBody":
    "This transfer is encrypted the older way only (no protection against a future quantum computer): the sender knows this device, or another receiver of it, by an ID from before post-quantum keys. Show the sender this device's ID again (",
  "receive.who.olderWarning.after": ").",
  "receive.who.olderWarning.sigBody":
    "{sender} is trusted here with its older keys only, so its signature was checked the older way only. Have it show its ID again and add that.",
  "receive.waitingList": "Waiting for the file list…",
  "receive.waitingList.codes": " {have} of {need} codes",
  "receive.remaining":
    "{pct}% · {done} of {total} · {codes} of {totalCodes} codes, {left} to go",
  "receive.remaining.parts": "{done} of {total} parts are here. Waiting for the sender’s codes…",
  "receive.rate": "{rate}/s · {left} left",
  "receive.resume.summary": "Stopped halfway? How to continue",
  "receive.resume.saved": "Progress is saved — you can leave and continue later from the Inbox.",
  "receive.point":
    "Point the camera at the sender’s screen and keep the whole code in view — or pick a video recording of the screen.",
  "receive.progressBar": "Progress",
  "receive.already.badge": "Already received",
  "receive.already.body": "This transfer arrived in full before: this is the copy from your Inbox.",
  "receive.kept.before": "Kept in your ",
  "receive.kept.link": "Inbox",
  "receive.kept.after": " until you delete it.",

  // The player (the sender's screen).
  "player.received": "Received.",
  "player.received.body": "The other device has everything.",
  "player.done": "Done",
  "player.linkRefused":
    "· not connected: the receiver is on another network (Feature preview: Wi-Fi only)",
  "player.channel.local": "local network",
  "player.channel.internet": "internet (direct)",
  "player.receiver": "Receiver: {pct}% · {done} of {total}, {left} to go",
  "player.receiver.rate": " · {rate}/s",
  "player.quiet": "· not heard for {s}s, sending on",
  "player.screen": " · screen {cols}×{rows}",
  "player.screen.colors": " ×{layers} colors",
  "player.screen.rate": " ~{rate}/s",
  "player.screen.read": ", {pct}% read",
  "player.colorNote.plain": "plain codes until the receiver is heard",
  "player.colorNote.stuck": "colors off: the receiver reads nothing while they are shown",
  "player.colorNote.kept": "colors: {colors} only (all the receiver's camera tells apart)",
  "player.colorNote.off": "colors off: the receiver's camera does not tell them apart",
  "player.color.red": "red",
  "player.color.green": "green",
  "player.color.blue": "blue",
  "player.colorJoin": " and ",
  "player.resumed": "Only what is missing ({parts} of {of} parts) ·",
  "player.pass":
    "Pass {pass} · {inPass} of {perPass} codes, {left} left ({duration}) · {cols}×{rows}",
  "player.pass.colors": " ×{layers} colors",
  "player.pass.rate": " · ~{rate}/s",
  "player.enc.fs": "· encrypted (forward secrecy, post-quantum)",
  "player.enc.pq": "· encrypted (post-quantum)",
  "player.enc.older": "· encrypted the older way only",
  "player.enc.none": "· not encrypted",
  "player.notYet": "not yet",
  "player.after": "after {s} s",
  "player.stats.steps": "Connection: offered {offered} · answer read {answer} · connected {connected}",
  "player.stats.network":
    "Network: {sent} pieces sent{binary}, {onTheirWay} on their way · pace {pace}/s · waiting for the receiver {waitReceiver}, for the network {waitNetwork}, holding back {holdingBack}, preparing {preparing}, nothing to send {idle}",
  "player.stats.asText": " as text",
  "player.stats.camera": "Camera: {rate} reads/s · {withCodes} ms with codes, {without} ms without",
  "player.eye.title": "What this device's camera sees: hold the receiver's code into it",
  "player.twoWay.title":
    "Take feedback from the receiver (its screen through this camera, its speaker through this microphone)",
  "player.twoWay": "Two-way",
  "player.twoWay.listening": " …",
  "player.twoWay.offeringLan": " · offering LAN",
  "player.slower": "Slower",
  "player.faster": "Faster",
  "player.fps.title": "Chosen from the receiver's feedback",
  "player.fps": "{fps} fps",
  "player.fps.auto": " · auto",
  "player.pause": "Pause",
  "player.resume": "Resume",
  "player.qrLabel": "QR code stream",

  // Devices.
  "devices.title": "Devices",
  "devices.thisDevice": "This device",
  "devices.idCodeAlt": "QR code of this device's ID",
  "devices.previousCode": "Previous code",
  "devices.nextCode": "Next code",
  "devices.codeOf": "Code {n} of {total}",
  "devices.hold": "Hold",
  "devices.goOn": "Go on",
  "devices.rename": "Rename",
  "devices.promptName": "Device name",
  "devices.badge.pq": "post-quantum keys",
  "devices.badge.older": "older keys only",
  "devices.fingerprint": "Fingerprint",
  "devices.copied": "Copied",
  "devices.copyId": "Copy ID",
  "devices.showAsText": "Show ID as text",
  "devices.olderToggle": "Show the ID for versions before post-quantum keys (0.1.10 and earlier)",
  "devices.olderWarning.title": "Older ID.",
  "devices.olderWarning.body":
    "This is this device with its older keys only. What a device given this ID sends here is encrypted the older way only (no protection against a future quantum computer), and it checks this device's signature the older way only. Use it only for a device that cannot read the full ID, and add the full one there once it can.",
  "devices.legacyStore":
    "This browser cannot keep these keys in its protected key store; they are stored as site data.",
  "devices.showTo.before":
    "To receive encrypted transfers, show {what} to the sending device (Devices → Scan, or ",
  "devices.showTo.after": ") and check that it displays the same fingerprint.",
  "devices.showTo.code": "this code",
  "devices.showTo.codes": "these codes",
  "devices.showTo.many":
    "The ID holds post-quantum keys and takes {n} codes, shown one after the other; the reader takes them in any order.",
  "devices.create.intro":
    "Create an ID so other devices can encrypt transfers for this browser and verify what you send.",
  "devices.name": "Device name",
  "devices.defaultName": "{os} browser",
  "devices.create": "Create device ID",
  "devices.createErrorStore": "The device ID could not be stored in this browser (private browsing?).",
  "devices.createError": "Cannot create a device ID: {error}",
  "devices.loadError": "A part of the app could not be loaded ({error}). {hint}",
  "devices.keysProtected":
    "The private keys are created inside this browser and cannot be exported — not even by this page. Clearing site data deletes them.",
  "devices.keysLegacy":
    "The private keys are created inside this browser and kept as site data (this browser cannot keep them in its protected key store). Clearing site data deletes them.",
  "devices.trusted": "Trusted devices",
  "devices.none": "None yet. Add the devices you send to.",
  "devices.badge.connectsDirectly": "connects directly",
  "devices.badge.connectsDirectlyTitle":
    "Has connected over the local network before: with “Remember trusted devices”, it connects without showing its screen.",
  "devices.badge.pqShort": "post-quantum",
  "devices.badge.pqShortTitle":
    "Known with its post-quantum keys: what is sent to it is encrypted with X25519 and ML-KEM together, and its signature is checked with Ed25519 and ML-DSA together.",
  "devices.badge.olderShort": "older keys only",
  "devices.badge.olderShortTitle":
    "Trusted with keys from before post-quantum ones: what is sent to it is encrypted the older way only. Have it show its ID again and add that.",
  "devices.remove": "Remove",
  "devices.olderDevicesWarning.title": "Older keys in use.",
  "devices.olderDevicesWarning.body":
    "What is sent to a device marked “older keys only” is encrypted the older way only, and its signature is checked the older way only (no protection against a future quantum computer). Have it show its device ID again (on a current version) and add that here: its entry takes the new keys.",
  "devices.confirm.fingerprint": "Does the other device show this fingerprint?",
  "devices.confirm.olderWarning":
    "This ID has no post-quantum keys: what is sent to this device will be encrypted the older way only. A device on a current version shows an ID with them.",
  "devices.confirm.name": "Name",
  "devices.confirm.yes": "Yes, trust it",
  "devices.confirm.cancel": "Cancel",
  "devices.add": "Add a device",
  "devices.scanProgress": "{have} of {of} codes of the ID read…",
  "devices.stopScanning": "Stop scanning",
  "devices.scan": "Scan its QR code",
  "devices.pasteLabel": "…or paste its ID",
  "devices.check": "Check",
  "devices.trustNote": "{name} was trusted already; it now has post-quantum keys here as well.",

  // Inbox.
  "inbox.title": "Inbox",
  "inbox.empty": "Nothing received yet.",
  "inbox.unknown": "Unknown transfer",
  "inbox.complete": "Complete",
  "inbox.open": "Open",
  "inbox.continue": "Continue",
  "inbox.howToContinue": "How to continue",
  "inbox.delete": "Delete",
  "inbox.deleteConfirm": "Delete {what}?",
  "inbox.storage": "Browser storage used: {used} of {quota}",
  "inbox.seeRoom": "See what takes the room",

  // Storage.
  "storage.title": "Storage",
  "storage.intro":
    "What QRSend keeps in this browser, and the room each thing takes. Pick what to delete, or all of it.",
  "storage.total.before": "QRSend keeps ",
  "storage.total.after": " in this browser.",
  "storage.received": "Received, complete · {when}",
  "storage.unfinished": "Received in part ({done} of {total}) · {when}",
  "storage.sending": "The transfer being sent now",
  "storage.sendingDetail": "Goes by itself when sending ends",
  "storage.leftover": "Left over",
  "storage.leftoverDetail": "Of a transfer that is gone, or of a tab closed while it was sending",
  "storage.log": "Diagnostic log",
  "storage.logDetail.one": "What “Copy log” copies · {lines} line",
  "storage.logDetail.other": "What “Copy log” copies · {lines} lines",
  "storage.selectAll": "Select all",
  "storage.deselectAll": "Deselect all",
  "storage.deleteSelected": "Delete selected",
  "storage.deleteSelectedN": "Delete selected ({n} · {size})",
  "storage.deleteConfirm.one": "Delete “{title}” ({size})? This cannot be undone.",
  "storage.deleteConfirm.other": "Delete {n} things ({size})? This cannot be undone.",
  "storage.removed": "Removed {size}.",
  "storage.used":
    "Browser storage used: {used} of {quota}, as the browser reckons it. That includes the app itself, kept so that it works offline.",
  "storage.note1.before": "A transfer you received stays in the ",
  "storage.note1.link": "inbox",
  "storage.note1.after":
    " after you save its files, until you delete it. What you send is kept only while it is being sent.",
  "storage.note2":
    "Never deleted here: this device's ID, the trusted devices and your settings. Clearing this site's data in the browser's settings removes those too — the device ID does not come back, and other devices would have to trust the new one again.",

  // Feature preview.
  "preview.title": "Feature preview",
  "preview.intro":
    "New ways of transferring that are still being worked on. Everything here is off unless you turn it on; with all of it off, QRSend works exactly as before. The choice is remembered in this browser.",
  "preview.when": "when {side}",
  "preview.side.sending": "sending",
  "preview.side.receiving": "receiving",
  "preview.side.both": "sending and receiving",
  "preview.on": "On",
  "preview.off": "Off",
  "preview.outro":
    "Previews can change or disappear. A receiver that does not know a preview feature still receives the transfer the usual way.",
  "preview.twoWay.title": "Two-way transfer",
  "preview.twoWay.summary":
    "The receiver tells this device what is still missing, through a small code on its screen that this device's camera reads. Lost codes are made up for at once, what has arrived is not sent again, and sending stops by itself when everything has arrived.",
  "preview.twoWay.step1":
    "Place the two devices so that each camera sees the other screen (for phones: face to face, front cameras).",
  "preview.twoWay.step2":
    "Start sending as usual. The player opens this device's camera and asks the receiver for feedback.",
  "preview.twoWay.step3":
    "The receiver needs no setting: it shows the feedback code when asked. If nothing comes back, sending simply continues the usual way.",
  "preview.autoTune.title": "Automatic speed",
  "preview.autoTune.summary":
    "With two-way transfer on, the sender finds the fastest setting by itself: it tries more pictures per second or more codes per picture, watches in the receiver's feedback whether more codes are read per second, keeps the change if so and takes it back if not. It keeps adjusting as conditions change (distance, light, a steadier hand). The − and + buttons still work; the search carries on from what you set.",
  "preview.autoTune.step1": "Turn on Two-way transfer as well, and start sending as usual.",
  "preview.autoTune.step2":
    "Hold the devices so that the feedback code stays in view of this device's camera. Without feedback nothing is changed.",
  "preview.autoTune.step3": "Expect a change every three to four seconds. A try that makes things worse is taken back by itself.",
  "preview.sound.title": "Feedback by sound",
  "preview.sound.summary":
    "Like two-way transfer, but the receiver answers with a short run of soft notes from its speaker, which this device hears through its microphone. No camera has to see the receiver's screen, so it works in the usual position: a phone filming a computer screen. The receiver is asked every time before it makes any sound. A feedback code takes about a second and a half.",
  "preview.sound.step1": "Start sending as usual; the browser asks for the microphone.",
  "preview.sound.step2":
    "The receiver is asked whether it may answer by sound. Keep the devices close and the room reasonably quiet.",
  "preview.sound.step3": "If nothing is heard, sending simply continues the usual way.",
  "preview.lan.title": "Local network boost",
  "preview.lan.summary":
    "Once each device has seen the other's screen, the two also connect directly, which is far faster than a camera. Both ways are then used at once: the connection carries the transfer from its start while the screen carries it from its end, and the receiver keeps whatever arrives first. The connection is arranged through the codes themselves: no server and no account. The receiver connects by itself when it sees the offer (and can end the connection). If the connection fails or drops, the screen simply carries on. With “Wi-Fi”, the devices connect only when they are on the same network (one Wi-Fi, a cable, a phone's hotspot). With “Wi-Fi & Cellular Data”, they also connect through the internet where they can: two phones on mobile data usually can, and what is sent then counts toward both data plans.",
  "preview.lan.step1":
    "Choose “Wi-Fi” to connect only within one network, or “Wi-Fi & Cellular Data” to connect through the internet as well.",
  "preview.lan.step2":
    "For a moment, this device's camera must see the receiver's screen: start sending as usual, and the receiver shows a code as soon as it has seen the offer. Hold it up to this device's camera.",
  "preview.lan.step3":
    "Once connected, the devices no longer need to see each other (though it helps: the screen keeps contributing).",
  "preview.lan.choice.wifi": "Wi-Fi",
  "preview.lan.choice.any": "Wi-Fi & Cellular Data",
  "preview.knownDevices.title": "Remember trusted devices",
  "preview.knownDevices.summary":
    "With Local network boost: a device you trust (Devices page) that has connected once is connected to directly from then on, without holding its screen up to this device's camera again. The first time works as usual; when the receiver sees that the transfer is signed by a device it trusts in turn, it tells this device who it is, and this device remembers how to reach it. Next time the receiver connects by itself as soon as it has read the offer. A device that is not recognized, or cannot be reached this way, still gets the usual code to show. Both devices must trust each other.",
  "preview.knownDevices.step1": "On both devices, add the other one under Devices (both directions).",
  "preview.knownDevices.step2":
    "Turn on Local network boost as well, send something to that device, and connect once the usual way (show its code to this device's camera).",
  "preview.knownDevices.step3":
    "From the next transfer on, the receiver connects by itself. The Devices page shows which devices are remembered.",
  "preview.color.title": "Color codes",
  "preview.color.summary":
    "Shows three codes in one, as the red, green and blue parts of the picture: up to three times the data per frame. Receivers notice by themselves. Works best where colors arrive unchanged (screen capture, a good camera held steady and close); a washed-out picture reads fewer codes, never wrong ones.",
  "preview.color.step1": "Start sending as usual; the player shows colored codes.",
  "preview.color.step2":
    "If the receiver's count of scanned codes grows more slowly than without colors, the camera cannot tell the colors apart well enough: turn this off again.",
  "preview.guide.title": "Camera guidance",
  "preview.guide.summary":
    "While receiving, tells you how to hold the camera when something is off: move closer (the codes are small in the picture and there is room), move back (the codes reach the edge, so some may be outside), ask for fewer codes (they fill the picture and are still too small), or aim again (codes were read before and are not now: they are out of the picture, or it is blurred). No advice while the camera has nothing it must see (a network connection carries the transfer, or this device is showing a code). The advice comes from where the decoder finds the codes, how large their dots come out, and how sharp the picture is compared with a moment ago.",
  "preview.guide.step1": "Open Receive and point the camera at the sender's screen as usual.",
  "preview.guide.step2":
    "Advice appears over the camera picture only when something is off, and goes away once it is not.",
  "preview.screenCapture.title": "Receive from the screen",
  "preview.screenCapture.summary":
    "Reads the codes straight from a window or screen of this computer instead of through a camera — for a sender running in a remote desktop, a virtual machine or a shared screen in a video call. Every pixel arrives as shown, so much denser grids work than with a camera.",
  "preview.screenCapture.step1":
    "On the Receive page, choose “Use the screen” and pick the window that shows the codes.",
  "preview.screenCapture.step2": "On the sender, try many codes at once (“Fill the screen”).",
  "preview.stats.title": "Show measurements",
  "preview.stats.summary":
    "Shows what the transfer spends its time on: how long reading a picture takes (with and without codes in it), how fast received codes are taken in, and — with a local network connection — what holds the sender back. For finding out why something is slower than it should be.",
  "preview.stats.step1": "Start a transfer; the numbers appear under the camera picture and in the sender's status line.",

  // The camera panel and its guidance.
  "camera.denied": "Camera access was denied. Allow it in the browser settings and try again.",
  "camera.insecure": "This page cannot use the camera.",
  "camera.insecureHint":
    "Browsers allow the camera and screen capture only over HTTPS or on localhost. This page was opened over plain HTTP — a LAN address such as http://192.168.1.5. Open QRSend over HTTPS, or use a video file instead.",
  "camera.cannotOpen": "Cannot open the camera: {error}",
  "camera.cannotCapture": "Cannot capture the screen: {error}",
  "camera.reachedEnd": "Reached the end of {name}.",
  "camera.start": "Start camera",
  "camera.default": "Default camera",
  "camera.camera": "Camera",
  "camera.label": "Camera",
  "camera.useCamera": "Use the camera",
  "camera.useScreen": "Use the screen",
  "camera.useVideo": "Use a video file",
  "camera.screenNote":
    "A captured screen is read pixel for pixel: on the sender, choose “Fill the screen” for the codes and a higher speed — one code at a time is as slow here as with a camera.",
  "camera.info": "{size} · {engine} · {codes}{color}",
  "camera.size": "{width}×{height}",
  "camera.engine.native": "built-in detector",
  "camera.engine.zxing": "ZXing",
  "camera.codes": "{n} codes",
  "camera.color": " · color",
  "camera.stats": "· {rate} reads/s · {withCodes} ms with codes, {without} ms without",
  "camera.screenPrefix": "screen ",
  "guide.closer": "Move closer: the codes are small in the picture.",
  "guide.back": "Move back a little: the codes reach the edge of the picture.",
  "guide.fewer": "The codes are very small for this camera. Fewer codes at once on the sender would read better.",
  "guide.blurred": "Cannot read the codes: they are out of the picture, or it is blurred. Aim at them and hold still.",
  "guide.lost": "Cannot read the codes. Check that they are fully in the picture.",

  // Result (text or files that arrived).
  "result.receivedText": "Received text",
  "result.copy": "Copy",
  "result.saveAsFile": "Save as file",
  "result.copied": "Copied to the clipboard.",
  "result.receivedFiles.one": "Received {n} file",
  "result.receivedFiles.other": "Received {n} files",
  "result.save": "Save {name}",
  "result.saveButton": "Save",
  "result.saveToFolder": "Save to folder…",
  "result.downloadZip": "Download ZIP",
  "result.saved.one": "Saved {n} file.",
  "result.saved.other": "Saved {n} files.",
  "result.preparingZip": "Preparing the ZIP…",

  // Resume code.
  "resume.browser.title": "From a browser:",
  "resume.browser.body":
    "send the very same data again, unchanged. It is the same transfer, and this device carries on where it stopped. (Not if it was encrypted for a device: that has to be received from the start.)",
  "resume.cli.title": "From the command line:",
  "resume.cli.body": "run this on the sending computer to send only what is missing.",
  "resume.qrAlt": "The resume command as a QR code",
  "resume.copyCode": "Copy code",
  "resume.copyCommand": "Copy command",
  "resume.copied": "Copied",

  // A code shown to the other device's camera.
  "showcase.leaveFull": "Leave full screen",
  "showcase.showFull": "Show this code full screen",
  "showcase.close": "Close",
  "showcase.full": "Full screen",
  "showcase.move": "Move to the other end",
  "showcase.moveTitle": "Where the other device's camera sees it best",

  // Several codes shown one after the other.
  "codeTurn.previous": "Previous code",
  "codeTurn.next": "Next code",
  "codeTurn.of": "Code {n} of {total}",
  "codeTurn.hold": "Hold",
  "codeTurn.goOn": "Go on",

  // Errors and internal messages that reach the screen or a message line.
  "err.alreadyTrusted": "This device is already trusted.",
  "err.alreadyTrustedPq":
    "This device is already trusted as “{name}”, with post-quantum keys; this is its older ID.",
  "err.trustedOtherKeys":
    "“{name}” is trusted with other post-quantum keys than this ID shows. If the device made itself new keys, remove it first; if not, this is not its ID.",
  "err.nameTaken": "A device is already named “{name}”.",
  "err.worker.noSending": "No transfer is being sent.",
  "err.worker.oneTimeNeedsId": "A one-time key goes with a device ID: create one on the Devices page first.",
  "err.worker.noInbox": "This transfer is no longer in the inbox.",
  "err.worker.notReceiving": "Not receiving.",
  "err.worker.notComplete": "This transfer is not complete yet.",
  "err.segmentsFailed": "{n} segment(s) failed verification and will be received again.",
  "err.metaDamaged": "The file list failed verification and will be received again.",
  "err.loadFailed": "A part of the app could not be loaded ({error}). {hint}",
  "err.engineStart": "the background engine could not be started",
  "err.reloadHint": "Reload the page to try again.",
  "err.lan.offerDamaged": "the connection offer is damaged",
  "err.lan.noDetails": "this browser gave no usable connection details",
  "err.lan.noAddress": "no local network address",
  "err.lan.notOnNetwork": "the sender connects only on its own network, and this device is not on it",
  "err.videoCannotPlay": "This video cannot be played in this browser.",

  // The language selector.
  "lang.label": "Language",
  "lang.en": "English",
  "lang.zhCN": "简体中文",
};

export type Messages = typeof en;
export type MessageKey = keyof typeof en;
