#!/bin/sh
# Installs Skald on Linux from its newest release, for you alone:
#
#   curl -fsSL https://skald.icebit.app/install.sh | sh
#
# The release's tarball is unpacked into ~/.local as it lies under usr/ in it: bin/skald, the desktop entry, the
# icons, the Hyprland lines, the README and the licences. There Skald updates itself when a new release is out (D-99
# in icebit-no/skald). The download is checked as Skald checks an update: the tarball against the release's
# SHA256SUMS, and SHA256SUMS against its Ed25519 signature by Skald's update key. Run again, it installs the newest
# release over the one there; SKALD_VERSION=0.1.3 installs that version instead. Settings, history and speech models
# are left as they are.
set -eu

repo=https://github.com/icebit-no/skald
prefix="$HOME/.local"
# The newest key in crates/skald-release/update-keys.txt in icebit-no/skald, the raw 32-byte Ed25519 public key in
# base64. A new key is added there one release before it signs; change it here when releases are signed with it.
key=b8jfIseLEmScij3XDmUPtaRrqAJoZflaWjcNoDkWy0U=

say() { printf '%s\n' "$*"; }
fail() {
    say "skald: $*" >&2
    exit 1
}
need() { command -v "$1" >/dev/null 2>&1 || fail "trenger $1, som ikke er installert"; }

case "$(uname -s)" in
    Linux) ;;
    Darwin) fail "dette skriptet er for Linux. På Mac: brew install --cask icebit-no/tap/skald, eller disk image fra https://skald.icebit.app/#macos" ;;
    *) fail "Skald finnes ikke for $(uname -s). Se https://skald.icebit.app/#installer" ;;
esac
case "$(uname -m)" in
    x86_64 | amd64) ;;
    *) fail "Skald for Linux finnes bare for x86_64 ennå, ikke $(uname -m)" ;;
esac
[ "$(id -u)" -ne 0 ] || fail "kjør skriptet uten sudo: Skald installeres for deg alene, i ~/.local"
for tool in curl tar sha256sum openssl base64; do need "$tool"; done

if [ -n "${SKALD_VERSION:-}" ]; then
    version=${SKALD_VERSION#v}
else
    # GitHub sends .../releases/latest on to the newest release's page, .../releases/tag/vX.Y.Z.
    latest=$(curl -fsSLI -o /dev/null -w '%{url_effective}' "$repo/releases/latest") || fail "får ikke kontakt med GitHub"
    version=${latest##*/v}
fi
case $version in
    [0-9]*.[0-9]*.[0-9]*) ;;
    *) fail "fant ingen versjon å installere (${version:-tom})" ;;
esac

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT INT TERM
name="skald-$version-linux-x86_64"
say "Laster ned Skald $version ..."
for file in "$name.tar.gz" SHA256SUMS SHA256SUMS.sig; do
    curl -fsSL "$repo/releases/download/v$version/$file" -o "$tmp/$file" || fail "kunne ikke laste ned $file for versjon $version"
done

# The key as DER: the SubjectPublicKeyInfo prefix of an Ed25519 key, then its 32 bytes.
{
    printf '\060\052\060\005\006\003\053\145\160\003\041\000'
    printf '%s' "$key" | base64 -d
} > "$tmp/key.der"
openssl pkeyutl -verify -rawin -pubin -keyform DER -inkey "$tmp/key.der" \
    -in "$tmp/SHA256SUMS" -sigfile "$tmp/SHA256SUMS.sig" >/dev/null 2>&1 ||
    fail "signaturen på SHA256SUMS stemmer ikke med Skalds nøkkel; ingenting er installert"
want=$(awk -v file="$name.tar.gz" '$2 == file || $2 == "*" file { print $1 }' "$tmp/SHA256SUMS")
have=$(sha256sum "$tmp/$name.tar.gz" | cut -d' ' -f1)
[ -n "$want" ] && [ "$want" = "$have" ] || fail "nedlastingen er skadet (sjekksummen stemmer ikke); prøv igjen"

tar -xzf "$tmp/$name.tar.gz" -C "$tmp"
usr="$tmp/$name/usr"
[ -x "$usr/bin/skald" ] || fail "tarballen har ikke usr/bin/skald"

mkdir -p "$prefix/bin" "$prefix/share"
cp -R "$usr/share/." "$prefix/share/"
# Renamed into place, so a Skald that runs keeps its own file until it quits.
cp "$usr/bin/skald" "$prefix/bin/.skald.new"
chmod 755 "$prefix/bin/.skald.new"
mv -f "$prefix/bin/.skald.new" "$prefix/bin/skald"

if command -v update-desktop-database >/dev/null 2>&1; then
    update-desktop-database "$prefix/share/applications" >/dev/null 2>&1 || true
fi
if [ -f "$prefix/share/icons/hicolor/icon-theme.cache" ] && command -v gtk-update-icon-cache >/dev/null 2>&1; then
    gtk-update-icon-cache -f -t "$prefix/share/icons/hicolor" >/dev/null 2>&1 || true
fi

say "Skald $version er installert i $prefix/bin/skald, og oppdaterer seg selv herfra."
case ":$PATH:" in
    *":$prefix/bin:"*)
        found=$(command -v skald || true)
        if [ "$found" != "$prefix/bin/skald" ]; then
            say "Merk: $found kommer foran i PATH, så kommandoen skald starter den, ikke denne."
        fi
        ;;
    *) say "Merk: $prefix/bin er ikke i PATH. Legg den til for å starte Skald med kommandoen skald." ;;
esac
if command -v pgrep >/dev/null 2>&1 && pgrep -x skald >/dev/null 2>&1; then
    say "Skald kjører allerede: avslutt den fra menyen og start den igjen for å bruke versjon $version."
else
    say "Start Skald fra appmenyen, eller kjør: skald"
fi
