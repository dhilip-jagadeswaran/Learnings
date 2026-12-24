# Install Safety — Prism Download Manager

Safe install steps for Windows, macOS and Linux.
Verified **2026-12-23** against release **v1.4.3** (published **2026-12-22**).

**The one rule:** download only from the official GitHub Releases page and check the SHA-256 hash against `SHA256SUMS.txt` from the **same** release before running anything.

- Releases: https://github.com/FortoGraphy/prism-download-manager/releases/latest
- Official install guide: https://github.com/FortoGraphy/prism-download-manager/blob/main/docs/guide/installation.md
- Site: https://prismdl.site/

> Asset file names below use `<placeholders>` where the exact name for a given asset was not recorded in this pass. Always use the **exact file name listed on the release page** and its matching line in `SHA256SUMS.txt`.

---

## 1. Get the files (all operating systems)

1. Open https://github.com/FortoGraphy/prism-download-manager/releases/latest — it should lead to **v1.4.3** (published 2026-12-22; `v1.4.3` was the latest release when checked on 2026-12-23).
2. From **Assets**, download the file for your OS **and** `SHA256SUMS.txt` (hash list for this release).
3. Save both to your Downloads folder. Do not use third-party "download portals", repacks, or mirrors — Prism is MIT-licensed and free; nobody legitimate charges for it or bundles it.

Available assets in v1.4.3 include:

| OS | Assets |
|---|---|
| Windows | `Prism_1.4.3_x64-setup.exe`, `.msi`, portable zip |
| macOS | `.dmg` (not notarized) |
| Linux | `.deb`, `.rpm`, AppImage |

---

## 2. Windows

### Step 2.1 — Verify the hash (PowerShell)

Open PowerShell in your Downloads folder (Shift + right-click the folder → "Open PowerShell window here", or `cd` into it), then run:

```powershell
Get-FileHash .\Prism_1.4.3_x64-setup.exe -Algorithm SHA256
```

Expected SHA-256 for `Prism_1.4.3_x64-setup.exe` in **v1.4.3**:

```
05066045f990009efaabbc8445c180cac3cd75a69cf46054cb6485cf2a98dc01
```

This value **matches `SHA256SUMS.txt` in the v1.4.3 release**.

To compare against the release's list in one go, open `SHA256SUMS.txt`, find the line for `Prism_1.4.3_x64-setup.exe`, and check that its 64-character hash equals the `Hash` printed by `Get-FileHash` (case does not matter). One-liner shortcut for the exact v1.4.3 asset:

```powershell
(Get-FileHash .\Prism_1.4.3_x64-setup.exe -Algorithm SHA256).Hash -eq '05066045f990009efaabbc8445c180cac3cd75a69cf46054cb6485cf2a98dc01'
```

`True` = your file matches this pack's recorded hash. `False` = **stop**; see "If the hash does not match" below.

> The `.msi` and portable zip are different files with different hashes. Use the hash listed for each one in `SHA256SUMS.txt`.

### Step 2.2 — Expect SmartScreen (the installer is unsigned)

Prism's Windows installer is **unsigned** — the project does not use a paid code-signing certificate. So Windows SmartScreen may show:

> "Windows protected your PC"

That is expected for an unsigned open-source installer, not proof of malware. Proceed **only after the hash matched**:

1. Click **More info**.
2. Click **Run anyway**.

If the hash did **not** match, do not click "Run anyway". Delete the file and download again from Releases.

### Step 2.3 — Install

Run `Prism_1.4.3_x64-setup.exe` and follow the installer. (The `.msi` and portable zip are alternatives; verify each against its own line in `SHA256SUMS.txt` first.)

---

## 3. macOS

### Step 3.1 — Verify the hash

In Terminal, for the `.dmg` asset you downloaded from the v1.4.3 release:

```bash
shasum -a 256 ~/Downloads/<file>.dmg
```

Compare the printed 64-character hash with the line for that exact `.dmg` file in `SHA256SUMS.txt`. They must match exactly (case-insensitive).

> The exact `.dmg` file name and its hash were not recorded in this pass — read them from the v1.4.3 release assets and `SHA256SUMS.txt`.

### Step 3.2 — Expect Gatekeeper (the `.dmg` is not notarized)

The macOS build is **not notarized**, so macOS Gatekeeper may block the first launch. After the hash has matched, you have two options:

- **Right-click → Open:** in Finder, right-click (or Control-click) the app → **Open** → confirm **Open** in the dialog. (A plain double-click may only offer to move it to the Trash.)
- **Clear the quarantine flag with `xattr`** (in Terminal), using the app's real name as it appears in Applications:

```bash
xattr -dr com.apple.quarantine "/Applications/<Prism app name>.app"
```

Replace `<Prism app name>` with the actual bundle name shown in Finder / Applications (not recorded in this pass). Only do this **after** the SHA-256 matched. If you are not comfortable clearing quarantine, use the right-click → Open route instead.

---

## 4. Linux

### Step 4.1 — Verify the hash

For whichever asset you downloaded (`.deb`, `.rpm`, or AppImage — use the exact name shown on the release page):

```bash
sha256sum ~/Downloads/<asset-file>
```

Compare the printed hash with that file's line in `SHA256SUMS.txt`. They must match.

### Step 4.2 — Install (pick one for your format)

Use the exact downloaded file names; the commands below use placeholders.

```bash
# Debian / Ubuntu (.deb)
sudo apt install ./<prism-package>.deb

# Fedora / RHEL-family (.rpm)
sudo dnf install ./<prism-package>.rpm

# AppImage (any distro) — make executable and run
chmod +x ./<file>.AppImage
./<file>.AppImage
```

Only install a package after its `sha256sum` matched the release's `SHA256SUMS.txt`.

---

## 5. Optional browser extension

Prism also has a browser extension for **Chromium-based browsers** and **Firefox 140+**. Install it only from the official project links (site https://prismdl.site/ or repo https://github.com/FortoGraphy/prism-download-manager) — the extension listing URL was not recorded in this pass, so check the official repo/site rather than trusting a search-result copy.

---

## If the hash does not match

1. **Do not run or install the file.**
2. Delete it.
3. Re-download from https://github.com/FortoGraphy/prism-download-manager/releases/latest and re-check.
4. Confirm you compared against `SHA256SUMS.txt` from the **same release** and the **same asset name**.
5. Still different? Stop and ask in the project's GitHub issues / repo — do not run the file.

## Quick checklist

- [ ] Downloaded only from GitHub Releases (v1.4.3, 2026-12-22), plus `SHA256SUMS.txt` from the same release
- [ ] `Get-FileHash` / `shasum -a 256` / `sha256sum` output matches `SHA256SUMS.txt` for that exact file
- [ ] Windows: SmartScreen → More info → Run anyway (only after hash match)
- [ ] macOS: right-click → Open, or `xattr` quarantine clear (only after hash match)
- [ ] Stored the hash / release page so you can verify future updates too
