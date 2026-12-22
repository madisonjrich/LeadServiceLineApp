# Lead service line field app: throwaway demo

A clickable prototype of the field app for lead service line investigations,
to try on a phone and react to. **Everything in it is made up** (Demo Village,
the streets, service IDs, bid items). It has no server: work is saved on the
phone only. It will be thrown away and rebuilt from a clean spec.

Built with Expo SDK 58 (React Native 0.88), opened on the phone with the free
**Expo Go** app.

## What you can try

| Screen | What it shows |
|---|---|
| Home | Look #1 "Clean" big tiles: New inspection, Address list, Customers, Camera, Daily report |
| Address list | Nearest first / A to Z / Open only, search, plain-language statuses |
| Address home | Blue Inspection band, "Step x of 6", six step tiles in suggested order (any order allowed) |
| Curb box / meter / main step | Photos, material, magnet, inches past fitting (flags under 18"), splice seen |
| Camera | Address + spot shown on screen, HOME arrow, "turn phone sideways" hint |
| After each photo | Optional one-tap label; photo saved twice: original + copy with a black data band burned in (address, service ID, spot, GPS, time, inspector, photo fingerprint) |
| Photos | Every photo for the address; fix a spot or label and the stamp is redrawn |
| Review and submit | The only place missing items show. Fix it now, or skip with a one-tap reason. "Restoration needed?": one tap for No, or tap each surface (lawn, concrete, asphalt, pavers, other). Close with exception |
| Needs restoration | Address list filter and tag for addresses marked for restoration |
| Customers | Tick addresses on a street, then one tap logs "Letter sent" etc. for each |
| Daily report | Today's addresses with draft quantities, notes by category, bid-item bars with 80% / 100% warnings, tap to sign (then locked) |
| Contractor (Switch job → Contractor) | Orange Replacement band, 4 steps, its own quantities, "Upcoming materials" from its own findings only |

The "unsent" pill counts saved changes. Tap it to pretend the upload finished.
Switch job → Reset demo data starts over.

## Open it on your iPhone (Windows computer)

You need: the **Expo Go** app on the iPhone (free, App Store) and a computer
that can run Node.js. Nothing here costs money.

1. **Install Node.js** (free): go to https://nodejs.org and install the **LTS**
   version. Expo SDK 58 needs Node 22.13 or newer. If the firm laptop blocks
   installs, IT may need to do this step.
2. **Get the code**: on GitHub open this repository, switch to the branch
   `claude/project-thread-iqklu9` (or `main` once merged), click the green
   **Code** button → **Download ZIP**, and unzip it somewhere easy, like
   Documents.
3. **Open a command window in that folder**: open the unzipped folder in
   File Explorer, click the address bar, type `cmd`, press Enter.
4. **Install the app's parts** (one time, takes a few minutes): type
   `npm install` and press Enter.
5. **Start it**: type `npx expo start` and press Enter. A QR code appears.
6. **Open on the phone**: phone and computer on the **same Wi-Fi**. Open the
   iPhone's normal Camera app, point it at the QR code, tap the banner that
   says "Open in Expo Go". Allow camera and location when asked.
7. Leave the command window open while you use the app. To stop, press
   Ctrl+C in it.

**If the phone can't connect** (common on office Wi-Fi): press Ctrl+C, type
`npx expo login` and sign in to your Expo account, then
`npx expo start --tunnel` and scan the new QR code. In SDK 58 the tunnel uses
your Expo account
([Expo docs](https://docs.expo.dev/troubleshooting/development-server-connection/)).

**Heads-up:** Expo Go only opens one SDK version at a time. The App Store
version runs SDK 58 now; Expo says it moves to SDK 59 in early January 2027
([SDK 59 beta notes](https://expo.dev/changelog/sdk-59-beta)). After that,
this demo needs a quick upgrade before it opens again.

## For developers

```
npm install
npm test                                  # type check + rules tests
npx expo start                            # open in Expo Go
npm run web:build && node e2e/shots.js    # phone-size screenshots in e2e/out/
```

File map:

- `App.tsx`: loads the font and saved data, picks the screen.
- `src/theme.ts`: colours, font, sizes (look #1).
- `src/types.ts`: data model. `src/demoData.ts`: made-up data.
- `src/rules.ts`: pure rules (statuses, submit checklist, step tiles, bid totals). Tested in `tests/rules.test.ts`.
- `src/store.tsx`: state saved to the phone after every change. `src/nav.tsx`: screen stack, no swipes.
- `src/location.ts`: GPS. `src/photoFiles.ts`: original + stamped photo files.
- `src/ui/`: buttons, chips, tiles, phase band, photo stamp.
- `src/screens/`: inspector screens. `src/contractor/`: contractor screens.

Known demo shortcuts (fine for a throwaway, not for the real app):

- "Nearest" is straight-line distance; the real app uses street travel distance.
- Demo addresses are placed around wherever the phone first gets a GPS fix.
- The data band is burned in at screen resolution (about 1100 px wide); the
  real app should draw it at full camera resolution.
- The HOME arrow's turn when the phone is sideways has not been checked on a
  real iPhone yet.
- No server, no sign-in, no upload. Everything is on the phone until reset.
