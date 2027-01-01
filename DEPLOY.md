# Deploy the island game on your VPS

For the VPS that already runs your other projects. Nothing here stops Nginx, touches another site or changes the firewall.

| What | Value |
|---|---|
| VPS | `prahlad@50.6.44.245` |
| Site | `https://island.prahladsingh.in` |
| GitHub repo | `https://github.com/PrahladWebDev/stay-or-run` |
| Code on VPS | `/var/www/projects/stay-or-run` |
| Served from | `/var/www/projects/stay-or-run/site` (plain files, by Nginx) |
| Port, PM2, Node, database, `.env` | None. It is a static site, so it uses almost no memory on the VPS |

Steps 1 to 5 are one-time. After step 6, every `git push` to `main` deploys by itself.

> **Laptop** = your Windows PC, in PowerShell (one command per line, no `&&`).
> **VPS** = after `ssh prahlad@50.6.44.245`.

---

## 1. DNS

Where you manage `prahladsingh.in` (Hostinger → Domains → DNS), add one record, the same way as for `bareilly`:

| Type | Name | Points to | TTL |
|---|---|---|---|
| A | `island` | `50.6.44.245` | default |

Check it on the laptop after a few minutes:

```powershell
nslookup island.prahladsingh.in
```

It must show `50.6.44.245`.

## 2. Get the code on the VPS (VPS)

```bash
ssh prahlad@50.6.44.245
```

```bash
cd /var/www/projects
git clone https://github.com/PrahladWebDev/stay-or-run.git
cd stay-or-run
bash deploy/update.sh
ls site
```

The script should end with `Files are ready. The site does not answer yet`. That is correct at this stage. `ls site` should show `index.html`, `game.js` and the other files, each with a `.gz` copy.

## 3. Nginx (VPS)

```bash
cd /var/www/projects/stay-or-run
sudo cp deploy/nginx.conf /etc/nginx/sites-available/island.prahladsingh.in
sudo ln -s /etc/nginx/sites-available/island.prahladsingh.in /etc/nginx/sites-enabled/
sudo nginx -t
```

`nginx -t` **must** print `syntax is ok` and `test is successful`. Only then:

```bash
sudo systemctl reload nginx
curl -s -H "Host: island.prahladsingh.in" http://127.0.0.1/ | grep -o "<title>.*</title>"
```

It should print `<title>Can you survive this island?</title>`.

If `nginx -t` fails, do not reload. Remove the link and look at the error:

```bash
sudo rm /etc/nginx/sites-enabled/island.prahladsingh.in
```

## 4. SSL (VPS)

```bash
sudo certbot --nginx -d island.prahladsingh.in
```

If it asks about redirecting HTTP to HTTPS, choose redirect. Certbot adds HTTPS to that Nginx file and sets up renewal. **Don't copy `deploy/nginx.conf` over it again later**, or you lose the HTTPS part.

## 5. Check it

On the VPS, run the script again. Now it must end with `Live: https://island.prahladsingh.in`:

```bash
bash /var/www/projects/stay-or-run/deploy/update.sh
```

Then in a browser:

1. Open `https://island.prahladsingh.in` and tap **Land on the island**.
2. Walk, collect a clue, then choose **Stay** or **Run**.
3. Turn the sound on.
4. Open it on your phone too, on mobile data.

## 6. Automatic deploy (GitHub Actions)

The repo has `.github/workflows/deploy.yml`. On every push to `main` it:

1. **On GitHub:** checks every game file for broken code and missing files. If anything fails, nothing is deployed. It does not play the game, so try big changes on your laptop first.
2. **On the VPS:** runs `deploy/update.sh`, which does `git pull`, prepares a new `site` folder and swaps it in. If the site stops answering after the swap, the old version is put back.

It needs the same secrets as your other repos. GitHub → **stay-or-run** repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:

| Secret | Value |
|---|---|
| `VPS_HOST` | `50.6.44.245` |
| `VPS_USER` | `prahlad` |
| `VPS_SSH_KEY` | the same private deploy key you use for PDF Jugaad / Ansuljhi, including the BEGIN and END lines |
| `VPS_PORT` | only if SSH is not on port 22 |

GitHub never shows a saved secret again, so take the private key from where you first saved it.

Test it now: GitHub → **Actions** → **Test and deploy** → **Run workflow**. Both `test` and `deploy` should turn green, and the last line of the deploy step should say `Live: https://island.prahladsingh.in`.

- **Without the secrets,** the workflow still tests every push and shows a note that nothing was deployed. It does not fail.
- **Before step 2 is done,** the deploy step stops with "First-time setup is not done", and nothing changes on the server.

From now on, deploying is just this on the laptop:

```powershell
git add .
git commit -m "What changed"
git push
```

## Try it on the laptop first

Needs Node, nothing to install:

```powershell
npm start
```

Then open `http://localhost:5181`. Double-clicking `index.html` does not work, because browsers block game code loaded that way.

## Updating by hand (VPS)

The same script the workflow uses:

```bash
bash /var/www/projects/stay-or-run/deploy/update.sh
```

## Going back to the previous version

Quick, straight on the VPS:

```bash
cd /var/www/projects/stay-or-run
mv site site-bad
mv site-old site
rm -rf site-bad
```

Then undo the change in Git on the laptop, or the next push brings it back:

```powershell
git revert HEAD
git push
```

## Backups

Nothing to back up. Everything is in Git, and each player's best score stays in their own browser.

## Troubleshooting

| Problem | Cause / fix |
|---|---|
| 403 Forbidden or 404 | `site` is missing. Run `bash deploy/update.sh`. Details: `sudo tail -20 /var/log/nginx/error.log` |
| Another of your sites opens | The link in step 3 is missing, or Nginx was not reloaded |
| `nginx -t` says `unknown directive "gzip_static"` | Your Nginx was built without that module. Delete the `gzip_static on;` line in the copied file and add `gzip on; gzip_types application/javascript text/javascript;` |
| `certbot` DNS / NXDOMAIN error | Check `nslookup island.prahladsingh.in`, wait a few minutes and try again |
| The page opens but the sea and island do not show | Open `https://island.prahladsingh.in/game.js`. If it gives 404, run `bash deploy/update.sh`. If it opens, press `F12` and read the red line in Console |
| `git pull` says "Not possible to fast-forward" or "local changes" | Files were edited on the VPS. Run `git status` there. If you don't need those edits: `git checkout .` |
| Action: `Permission denied (publickey)` | `VPS_SSH_KEY` is wrong or incomplete, or its public key is not in `~/.ssh/authorized_keys` of `prahlad` |
| Action: "First-time setup is not done" | Do step 2 once on the VPS |
| `git pull` asks for a username | The repo was made private again. Make it public, or set up a GitHub deploy key on the VPS |
| Old version still shows | Press `Ctrl + F5` |
| Another site broke after step 3 | `sudo rm /etc/nginx/sites-enabled/island.prahladsingh.in`, then `sudo systemctl reload nginx` |
