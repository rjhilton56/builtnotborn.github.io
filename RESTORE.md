# Restoring the legacy site

The site as it was on 26 November 2026, before the flagship rebuild, is saved in three places:

| Backup | Where | What it is |
| --- | --- | --- |
| Tag `v1-legacy` | This repo and GitHub | Permanent marker on the last legacy commit (`011d90e`) |
| Branch `legacy-site` | This repo and GitHub | The same commit as a branch |
| Zip | `~/Desktop/builtnotborn-legacy-backup-2026-11-26.zip` | Every file, no git needed |

All commands below are run in Terminal. None of them rewrite history or force-push.

## 1. Restore the old site completely

Only needed after `flagship-rebuild` has been merged into `main`. Until then, `main` is still the old site.

```bash
cd ~/builtnotborn.github.io
git checkout main
git pull origin main
git restore --source=v1-legacy --staged --worktree -- .
git commit -m "Restore legacy site (v1-legacy)"
git push origin main
```

This adds one new commit that makes every file match the old site again. GitHub Pages redeploys within a couple of minutes.

To check before you push, run `git diff v1-legacy --stat`. No output means the files match the old site exactly.

The rebuild is not lost. It stays in the history and on the `flagship-rebuild` branch.

## 2. View the old site locally

This opens the old site in a separate folder without touching your current work.

```bash
cd ~/builtnotborn.github.io
git worktree add ../builtnotborn-legacy v1-legacy
cd ../builtnotborn-legacy
python3 -m http.server 8001
```

Open http://localhost:8001 in a browser. Press Ctrl+C to stop the server.

When you have finished:

```bash
cd ~/builtnotborn.github.io
git worktree remove ../builtnotborn-legacy
```

No git? Unzip the Desktop backup, `cd` into the unzipped folder and run `python3 -m http.server 8001`.

## 3. Copy one old file or section into the new build

Bring back a whole file, replacing the current version:

```bash
cd ~/builtnotborn.github.io
git checkout v1-legacy -- journal.html
```

Save an old file next to the new one so you can copy a section out of it:

```bash
git show v1-legacy:index.html > index-legacy.html
```

Open `index-legacy.html`, copy the section you want into the new page, then delete `index-legacy.html`. Old images and CSS work the same way, for example `git checkout v1-legacy -- assets/css/site.css`.

To see every file in the old site, run `git ls-tree -r --name-only v1-legacy`.
