# Launch City on Firebase

The production package targets Launch City, project ID `launch-city`, project number `197933898224`. Its release directory is `dist/`. Only that directory is public. The project owner controls the console. There are no service account keys, Google passwords or admin tokens in this package.

## First release on Mac

The existing project has been verified on Spark. The Launch City web app is registered, the Google provider is enabled and the default Realtime Database in us-central1 has the tested rules. The Hosting dashboard showed that the first release is pending.

Extract this ZIP and open **Publish Launch City.command**. If you prefer Terminal, change to the extracted folder and run the following command.

```sh
bash "Publish Launch City.command"
```

Use the owning Google account in your own browser if Firebase requests sign-in. Optional Gemini and analytics prompts can be declined. The publisher uses an installed Firebase CLI or runs the pinned CLI from npm via npx. If neither is available, install a current [Node.js LTS](https://nodejs.org/) first. The CLI may keep the account signed in on this Mac until you sign out.

This first-release helper checks the distribution package, the exact project number, the default site and the live channel. It refuses to replace an existing live version. It deploys Hosting only, then checks the public HTML and Firebase settings. It does not reinitialize the project or redeploy the database. The source build regenerates the hash manifest when packaging. Never place user data in dist/.

If the account already has the Firebase CLI installed, the equivalent Hosting-only deployment from this folder is shown below. Check the site and project before running it manually.

```sh
firebase login
firebase projects:list
firebase hosting:sites:list --project launch-city
firebase deploy --only hosting --project launch-city
```

No Cloud Functions, App Hosting, paid inference, Cloud Storage or service account files are required by this build. Keep the existing Spark plan. Stop if a console step asks for a billing upgrade.

## Release verification

Open the deployed domain in a clean session. Confirm the public configuration has project ID `launch-city`, messaging sender ID `197933898224` and authentication domain `launch-city.firebaseapp.com`. Confirm the sign-in button opens Google. Never paste codes into the game. Play as a guest first. Then explicitly copy a fictional device career into Google and wait for confirmation. Resume it on a second device, advance it there and verify the original tab pauses before it replaces the new checkpoint. Confirm a different Google account cannot see the first save. Sign out and confirm the guest career resumes. Verify a practice week and a private HR case do not alter the cloud record.

## Data and limits

The game stores one checkpoint per Google user at `careers/{uid}`. The rules require a Google identity matching the path, a sequential revision, a server timestamp and a payload of 1 to 800,000 characters. The rules reject lists, other accounts, extra fields, client deletes and stale revisions. This provides access control. Career scoring still runs on the player's device and should not determine real prizes, public rankings or job qualifications.

The guest slot stays in the current browser profile. Sign-in alone never copies it. Open Account & saves after a reload to choose a Google career or a recoverable tab copy. Keep the tab open until the checkpoint is confirmed. Google sessions use tab storage, and signing out clears that account's tab copy. Synced data can include notes, work conversations, staffing and performance outcomes. Older local practice drafts, confidential HR reports, private check-ins and pending colleague question drafts are excluded. Private report history does not transfer to another device. Use fictional names and situations. Review any real-user privacy obligations and a deletion process before inviting public testers.

## Rebuild and local checks

In the source archive, run the following from the game directory. The distribution archive already contains the browser bundle.

```sh
(cd hosting && npm ci && npm run build)
python3 build.py out --zip
node tests/saves.cjs
```

With a disposable Realtime Database emulator listening on loopback, run the test below. It installs the shipped rules in an isolated demo namespace and uses mock credentials. It refuses a non-loopback host.

```sh
FIREBASE_DATABASE_EMULATOR_HOST=127.0.0.1:9000 node hosting/check-rules.mjs
```

The Firebase SDK loads only on the two intended HTTPS domains. Local HTML, the Mac launcher and test previews remain playable without a Google account. If the project configuration fails its checks, the guest game still works.
