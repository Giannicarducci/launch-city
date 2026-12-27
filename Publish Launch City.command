#!/bin/bash
# The first release only. Uses the official Firebase CLI on the owner's Mac.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
echo "Launch City · First web release"
echo "This publishes the game to https://launch-city.web.app on launch-city (197933898224)."
echo "It does not change billing, sign-in, the database or its rules."
echo "Google may open in your browser. Use the account that owns Launch City."
echo "Optional Gemini and usage reporting prompts can both be answered No."
echo
for f in firebase.json .firebaserc dist/index.html dist/account.mjs dist/main.js dist/saves.js release.sha256; do
  if [[ ! -f "$f" ]]; then echo "Missing $f. Extract the whole ZIP first."; exit 1; fi
done
if ! shasum -a 256 -c release.sha256 >/dev/null; then
  echo 'The game package changed. Extract a fresh copy of the ZIP.'; exit 1
fi
if [[ -n "$(find dist -type l -print -quit)" ]] || ! diff -q <(find dist -type f | LC_ALL=C sort) <(cut -c67- release.sha256 | grep '^dist/' | LC_ALL=C sort) >/dev/null; then
  echo 'Unexpected files found in the game directory. Nothing was uploaded.'; exit 1
fi
if command -v firebase >/dev/null 2>&1; then
  firebase_for_game(){ command firebase "$@"; }
elif command -v npx >/dev/null 2>&1 && command -v node >/dev/null 2>&1; then
  if node -e 'process.exit(Number(process.versions.node.split(".")[0])>=22 ? 0 : 1)'; then
    firebase_for_game(){ command npx --yes firebase-tools@16.0.1 "$@"; }
  else
    firebase_for_game(){ command npx --yes --package=node@22 --package=firebase-tools@16.0.1 firebase "$@"; }
  fi
else
  echo 'Install Node.js LTS from https://nodejs.org and open this file again.'
  exit 1
fi
firebase_for_game login
echo 'Checking the exact project, hosting site and release history…'
firebase_for_game projects:list --json | perl -MJSON::PP -0777 -e '
 my $j=decode_json(<>); die "The signed-in account cannot access Launch City. Check the Google account.\n"
 unless $j->{status} eq "success" && grep {$_->{projectId} eq "launch-city" && $_->{projectNumber} eq "197933898224"} @{$j->{result}};
'
firebase_for_game hosting:sites:list --project launch-city --json | perl -MJSON::PP -0777 -e '
 my $j=decode_json(<>);die "Expected Hosting site not found. Stopping.\n"
 unless $j->{status} eq "success" && grep {$_->{name}=~m{/sites/launch-city$} && $_->{defaultUrl} eq "https://launch-city.web.app"} @{$j->{result}{sites}};
'
firebase_for_game hosting:channel:list --site launch-city --project launch-city --json | perl -MJSON::PP -0777 -e '
 my $j=decode_json(<>); die "Could not check prior releases.\n" unless $j->{status} eq "success" && ref($j->{result}{channels}) eq "ARRAY";
 for (@{$j->{result}{channels}}) { die "Already released. This first-release tool will not overwrite a live game.\n" if $_->{name}=~m{/channels/live$} && $_->{release}{version}{name} }
'
firebase_for_game deploy --only hosting --project launch-city --non-interactive
echo 'Checking the public game and Google configuration…'
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT
for attempt in 1 2 3 4 5; do
 if curl -fsS --max-time 30 https://launch-city.web.app/ -o "$tmpdir/game" &&
    cmp -s dist/index.html "$tmpdir/game" &&
    curl -fsS --max-time 15 https://launch-city.web.app/__/firebase/init.json -o "$tmpdir/init" &&
    perl -MJSON::PP -0777 -e 'my $c=decode_json(<>);exit(($c->{projectId} eq "launch-city" && $c->{messagingSenderId} eq "197933898224" && $c->{authDomain} eq "launch-city.firebaseapp.com" && $c->{apiKey}) ? 0 : 1)' "$tmpdir/init"; then
  echo "Verified the live game at https://launch-city.web.app"
  echo "Open Account & saves and choose Sign in with Google to test a new career."
  open 'https://launch-city.web.app' || true
  exit 0
 fi
 sleep 3
done
echo 'Firebase accepted the release. The public files are still unverified. Check the Hosting dashboard before retrying.'
exit 1
