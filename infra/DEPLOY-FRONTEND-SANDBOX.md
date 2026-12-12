# Deploying the website to the test domain (sandboxtest.io)

A complete, step-by-step guide to put the **website only** (the Next.js frontend) on the VPS at
**https://sandboxtest.io**. The backend (Django API, Redis, workers) is **not** deployed in this setup.

Follow the parts in order. Every command is given in full. Replace only the values written in
`<ANGLE_BRACKETS>`, for example `<VPS_IP>`.

---

## Contents

1. [What you are building](#1-what-you-are-building)
2. [What works and what doesn't in this test setup](#2-what-works-and-what-doesnt-in-this-test-setup)
3. [Before you start: checklist](#3-before-you-start-checklist)
4. [Part A — Prepare the VPS](#part-a--prepare-the-vps)
5. [Part B — Create the deploy key (SSH key for GitHub)](#part-b--create-the-deploy-key-ssh-key-for-github)
6. [Part C — Cloudflare: domain, DNS and HTTPS certificate](#part-c--cloudflare-domain-dns-and-https-certificate)
7. [Part D — Put the server files in place](#part-d--put-the-server-files-in-place)
8. [Part E — Start Nginx](#part-e--start-nginx)
9. [Part F — GitHub: environment, variables and secrets](#part-f--github-environment-variables-and-secrets)
10. [Part G — Run the first deploy](#part-g--run-the-first-deploy)
11. [Part H — Check that it works](#part-h--check-that-it-works)
12. [Day-to-day: updating the site](#day-to-day-updating-the-site)
13. [Rolling back to an earlier version](#rolling-back-to-an-earlier-version)
14. [Troubleshooting](#troubleshooting)
15. [Later: adding the backend / moving to the real domain](#later-adding-the-backend--moving-to-the-real-domain)
16. [Reference: every value in one place](#reference-every-value-in-one-place)

---

## 1. What you are building

```
Visitor ──HTTPS──> Cloudflare ──HTTPS──> VPS: Nginx (ports 80/443) ──> frontend container (Next.js, port 3000)
                   (DNS, CDN,            (TLS with the Cloudflare
                    public TLS)           origin certificate)
```

How a deploy works (this is already built into the repository):

1. Code is merged into `main` on GitHub (or you press **Run workflow** by hand).
2. GitHub Actions (`.github/workflows/frontend-deploy.yml`) runs the checks: lint, typecheck, build.
3. It builds a Docker image of the website and pushes it to GitHub's registry:
   `ghcr.io/nhasan143/driveo-frontend`.
4. It connects to the VPS over SSH with a deploy key, pulls the new image and restarts **only** the
   `frontend` container (`docker compose up -d --no-deps frontend`).
5. It checks `https://sandboxtest.io/robots.txt` and `https://sandboxtest.io/?lang=en` respond.

You set things up once (Parts A–F). After that, every merge to `main` that touches `frontend/`
deploys automatically.

---

## 2. What works and what doesn't in this test setup

Because there is no backend, the website is built in **demo mode** (`NEXT_PUBLIC_API_MOCK=true`):

| Feature | In this test setup |
| --- | --- |
| All pages, design, languages (EN/FR/BG/AR), mobile layout | ✅ Works |
| Booking panel and booking page | ✅ Can be completed (a demo confirmation appears), but **no booking reaches the business** and no email is sent |
| Viewing / changing a booking (`/booking` link) | ❌ Needs the backend ("Bookings need the Driveo API") |
| Services, fleet, cities content | Shows the **built-in copy** shipped with the site, not the content admin |
| Sign in / account | ❌ Needs the backend ("Accounts need the Driveo API") |
| Content admin (`/admin`) | Off (answers 404). Keep it off without a backend |
| Business enquiry form, tour enquiries | ✅ Open the visitor's email app (they never needed the backend) |

---

## 3. Before you start: checklist

You need:

- [ ] **A VPS** running **Ubuntu 22.04 or 24.04**, with its **public IPv4 address** (`<VPS_IP>`)
      and **root** (or sudo) SSH access. Find the IP in your VPS provider's panel
      (for Hostinger: hPanel → VPS → Overview).
- [ ] **The domain `sandboxtest.io`**, and access to the place you bought it (the registrar) to change
      its nameservers.
- [ ] **A Cloudflare account** (the free plan is enough): https://dash.cloudflare.com/sign-up
- [ ] **Admin access to the GitHub repository** `NHasan143/driveo-creative`
      (Settings tab visible). If you don't have it, ask the repository owner to do Part F.
- [ ] **On your Windows PC:** PowerShell and the built-in OpenSSH client. Check with:

```powershell
ssh -V
```

It should print something like `OpenSSH_for_Windows_9.x`. If it says the command is not found:
Settings → System → Optional features → Add a feature → **OpenSSH Client**.

- [ ] **The pull request that turns deploys back on** (branch `clonerival`, commit `c3dd222`,
      "Resume website deployment to the VPS") is opened but **not merged yet**. You merge it at the
      very end (Part G). If it is already merged, that's fine too: see Part G, option 2.

> Values used throughout this guide (change them only if you have a reason):
>
> | Name | Value |
> | --- | --- |
> | Website address | `https://sandboxtest.io` |
> | API host name (required by Nginx, unused for now) | `api.sandboxtest.io` |
> | Deploy user on the VPS | `deploy` |
> | Deploy folder on the VPS | `/opt/driveo` |
> | SSH port | `22` |

---

## Part A — Prepare the VPS

All commands in Part A are typed **on the VPS** after logging in as root.

### A1. Log in to the VPS as root

From PowerShell on your PC:

```powershell
ssh root@<VPS_IP>
```

Type `yes` if asked to confirm the fingerprint, then the root password from your VPS provider.

### A2. Update the system

```bash
apt update && apt -y upgrade
```

If it asks to restart services, press Enter to accept the defaults. If it says a reboot is required:

```bash
reboot
```

Wait one minute and log in again (`ssh root@<VPS_IP>`).

### A3. Install Docker Engine and the Compose plugin

The compose file needs **Docker Compose 2.30 or newer**. The official Docker repository provides it
(Ubuntu's own `docker.io` package is often too old).

```bash
# Remove any old Docker packages (harmless if none are installed)
for pkg in docker.io docker-doc docker-compose docker-compose-v2 podman-docker containerd runc; do apt -y remove $pkg; done

# Add Docker's official repository
apt -y install ca-certificates curl
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list
apt update

# Install Docker Engine, CLI and the Compose plugin
apt -y install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Start Docker now and on every boot
systemctl enable --now docker
```

Check the versions:

```bash
docker --version
docker compose version
```

`docker compose version` must show **v2.30.0 or newer**.

### A4. Create the `deploy` user

GitHub logs in as this user. It can run Docker but has no password and no root rights.

```bash
adduser --disabled-password --gecos "" deploy
usermod -aG docker deploy
mkdir -p /home/deploy/.ssh
chmod 700 /home/deploy/.ssh
touch /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys
chown -R deploy:deploy /home/deploy/.ssh
```

### A5. Create the deploy folder

```bash
mkdir -p /opt/driveo/nginx/templates /opt/driveo/certs
chown -R deploy:deploy /opt/driveo
```

### A6. Open the firewall

```bash
apt -y install ufw
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
ufw status
```

`ufw status` should list `OpenSSH`, `80/tcp` and `443/tcp` as `ALLOW`.

> **Important:** always run `ufw allow OpenSSH` **before** `ufw --force enable`, or you lock yourself
> out of the server. If your provider also has a firewall in its panel (Hostinger: hPanel → VPS →
> Security → Firewall), allow ports 22, 80 and 443 there too.

Stay logged in as root; you come back here in Part B.

---

## Part B — Create the deploy key (SSH key for GitHub)

GitHub needs its own SSH key to log in to the VPS as `deploy`. You create it **on your PC**, put the
**public** half on the VPS, and the **private** half into a GitHub secret.

### B1. Create the key pair on your PC

Open a **new** PowerShell window on your PC (keep the VPS window open):

```powershell
ssh-keygen -t ed25519 -C "github-actions-driveo-deploy" -f "$HOME\.ssh\driveo_deploy" -N '""'
```

This creates two files:

| File | What it is | Where it goes |
| --- | --- | --- |
| `C:\Users\<you>\.ssh\driveo_deploy` | **Private** key | GitHub secret `DEPLOY_SSH_KEY` (Part F). Never share it anywhere else |
| `C:\Users\<you>\.ssh\driveo_deploy.pub` | **Public** key | The VPS, in `/home/deploy/.ssh/authorized_keys` |

> If PowerShell complains about `-N '""'`, run it without `-N '""'` and just press **Enter twice**
> when asked for a passphrase. The key must have **no passphrase**, because GitHub can't type one.

### B2. Show the public key and copy it

```powershell
Get-Content "$HOME\.ssh\driveo_deploy.pub"
```

It is one line starting with `ssh-ed25519 AAAA...` and ending with `github-actions-driveo-deploy`.
Select and copy the whole line.

### B3. Add the public key on the VPS

Back in the **VPS window** (logged in as root). Paste your line between the quotes:

```bash
echo "ssh-ed25519 AAAA...PASTE-THE-WHOLE-LINE-HERE... github-actions-driveo-deploy" >> /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys
```

### B4. Test the key from your PC

In the **PC PowerShell** window:

```powershell
ssh -i "$HOME\.ssh\driveo_deploy" deploy@<VPS_IP> "docker ps"
```

Expected: a table header `CONTAINER ID   IMAGE ...` (empty for now) and **no password prompt**.

- `Permission denied (publickey)` → the public key line in B3 is wrong or incomplete; repeat B2–B3.
- `permission denied while trying to connect to the Docker daemon` → the `docker` group in A4 didn't
  apply; on the VPS run `usermod -aG docker deploy` again, then retry.

### B5. Get the server's host key (for `DEPLOY_KNOWN_HOSTS`)

GitHub checks it is talking to *your* server. On your PC:

```powershell
ssh-keyscan -p 22 <VPS_IP>
```

It prints a few lines starting with your IP, e.g. `203.0.113.10 ssh-ed25519 AAAA...`. Copy **all**
the lines that start with the IP (ignore lines starting with `#`). You paste them into GitHub in Part F.

---

## Part C — Cloudflare: domain, DNS and HTTPS certificate

### C1. Add the domain to Cloudflare

1. Go to https://dash.cloudflare.com → **Add a domain** (or **Add site**).
2. Enter `sandboxtest.io`, choose **Free** plan, continue.
3. Cloudflare scans existing DNS records. Delete any records that point somewhere else for `@`
   (the root) unless you know you need them.
4. Cloudflare shows **two nameservers**, for example `ada.ns.cloudflare.com` and
   `bob.ns.cloudflare.com`. Keep this page open.

### C2. Point the domain to Cloudflare (at your registrar)

1. Log in where you bought `sandboxtest.io`.
2. Find **Nameservers** / **DNS servers** for the domain, choose **custom nameservers**.
3. Replace the existing ones with the two Cloudflare nameservers from C1. Save.
4. Back in Cloudflare, click **Check nameservers**. It can take from a few minutes to 24 hours;
   Cloudflare emails you when the domain is **Active**. You can continue with C3–C5 meanwhile.

### C3. Create the DNS record

Cloudflare → `sandboxtest.io` → **DNS** → **Records** → **Add record**:

| Type | Name | IPv4 address | Proxy status | TTL |
| --- | --- | --- | --- | --- |
| `A` | `@` | `<VPS_IP>` | **Proxied** (orange cloud ON) | Auto |

Optional, so `www.sandboxtest.io` also reaches the site later: skip it for now. Nginx only answers
`sandboxtest.io`; a `www` record would just get its connection closed.

You do **not** need an `api` record until the backend is deployed.

### C4. Set the SSL/TLS mode

Cloudflare → **SSL/TLS** → **Overview** → set encryption mode to **Full (strict)**.

Then **SSL/TLS** → **Edge Certificates**:

- **Always Use HTTPS**: **On**
- **Minimum TLS Version**: TLS 1.2

### C5. Create the origin certificate (the server's HTTPS certificate)

Nginx on the VPS needs a certificate that Cloudflare trusts.

1. Cloudflare → **SSL/TLS** → **Origin Server** → **Create Certificate**.
2. Choose **Generate private key and CSR with Cloudflare**, key type **RSA (2048)**.
3. Hostnames: keep `sandboxtest.io` and `*.sandboxtest.io` (Cloudflare fills these in).
4. Certificate validity: **15 years**. Click **Create**.
5. Cloudflare shows two boxes. **Do not close the page yet.**
   - **Origin Certificate** (starts `-----BEGIN CERTIFICATE-----`) → this becomes `origin.pem`
   - **Private Key** (starts `-----BEGIN PRIVATE KEY-----`) → this becomes `origin.key`
     **The private key is shown only once.**

Save both on the VPS now. In the **VPS window** (as root):

```bash
nano /opt/driveo/certs/origin.pem
```

Paste the **Origin Certificate** (the whole block including the `BEGIN`/`END` lines), then press
`Ctrl+O`, `Enter` to save and `Ctrl+X` to exit.

```bash
nano /opt/driveo/certs/origin.key
```

Paste the **Private Key** block, save and exit the same way.

Set ownership and permissions:

```bash
chown -R deploy:deploy /opt/driveo/certs
chmod 644 /opt/driveo/certs/origin.pem
chmod 600 /opt/driveo/certs/origin.key
```

Check the two files are valid (both commands must print the **same** value):

```bash
openssl x509 -noout -modulus -in /opt/driveo/certs/origin.pem | openssl md5
openssl rsa  -noout -modulus -in /opt/driveo/certs/origin.key | openssl md5
```

Now you can close the Cloudflare page.

---

## Part D — Put the server files in place

The VPS needs four things in `/opt/driveo`:

```
/opt/driveo/
├── docker-compose.yml                    ← copied from the repository (infra/docker-compose.yml)
├── nginx/templates/default.conf.template ← copied from the repository
├── .env                                  ← you create it (host names, image, admin switch)
├── backend.env                           ← empty file (the compose file requires it to exist)
└── certs/origin.pem, certs/origin.key    ← done in Part C5
```

### D1. Copy the two files from your PC to the VPS

In **PC PowerShell**, go to the project folder first:

```powershell
cd F:\LazyBrains\driveexclusive
git checkout clonerival
git pull
```

Then copy (this uses the deploy key, so no password):

```powershell
scp -i "$HOME\.ssh\driveo_deploy" infra\docker-compose.yml deploy@<VPS_IP>:/opt/driveo/docker-compose.yml
scp -i "$HOME\.ssh\driveo_deploy" infra\nginx\templates\default.conf.template deploy@<VPS_IP>:/opt/driveo/nginx/templates/default.conf.template
```

### D2. Create `.env`

In the **VPS window**, switch to the deploy user and go to the folder:

```bash
su - deploy
cd /opt/driveo
```

Create the file with this exact content:

```bash
cat > .env <<'EOF'
# Public host names. Cloudflare DNS points sandboxtest.io at this server.
# API_HOST is required by Nginx even though no backend runs yet.
SITE_HOST=sandboxtest.io
API_HOST=api.sandboxtest.io

# Images. The GitHub deploy passes FRONTEND_IMAGE itself on every deploy.
FRONTEND_IMAGE=ghcr.io/nhasan143/driveo-frontend:production
BACKEND_IMAGE=ghcr.io/nhasan143/driveo-backend:production

# The content admin must stay off without a backend.
ADMIN_ENABLED=false
EOF
chmod 600 .env
```

### D3. Create the empty `backend.env`

The compose file mentions it for the backend services; Docker Compose refuses to run if it is missing.

```bash
touch backend.env
chmod 600 backend.env
```

### D4. Check the folder

```bash
ls -la /opt/driveo /opt/driveo/nginx/templates /opt/driveo/certs
docker compose config --services
```

`ls` must show `docker-compose.yml`, `.env`, `backend.env`, `nginx/templates/default.conf.template`,
`certs/origin.pem` and `certs/origin.key`.

`docker compose config --services` must list `nginx`, `frontend`, `backend`, `worker`, `beat`,
`redis` **without errors**. If it prints an error about `format` or `env_file`, your Docker Compose is
older than 2.30 — go back to A3.

---

## Part E — Start Nginx

Still on the VPS as `deploy`, in `/opt/driveo`.

> **Always use `--no-deps`** in this setup. In `docker-compose.yml`, Nginx and the website are set to
> wait for the backend. Without `--no-deps`, Docker would try to start the backend, Redis and workers
> too, and fail because `backend.env` is empty.

```bash
cd /opt/driveo
docker compose up -d --no-deps nginx
docker compose ps
```

`docker compose ps` should show `nginx` with status `Up` (after ~30 seconds: `Up (healthy)`).

Check it from the server itself:

```bash
curl -s http://127.0.0.1/nginx-health
```

Expected output: `ok`.

At this point `https://sandboxtest.io` shows a **502 Bad Gateway** page. That is normal: the website
container is started by the first deploy (Part G).

Leave the `deploy` shell:

```bash
exit
```

---

## Part F — GitHub: environment, variables and secrets

Go to https://github.com/NHasan143/driveo-creative → **Settings**.

### F1. Allow the workflow to publish the image

**Settings → Actions → General**:

- **Actions permissions**: "Allow all actions and reusable workflows" (or at least allow GitHub's
  and `docker/*` actions).
- **Workflow permissions**: either option works, because the workflow asks for the
  `packages: write` permission itself. If the publish step later fails with `403` / `denied`,
  choose **Read and write permissions** here and run again.

### F2. Create the `production` environment

**Settings → Environments → New environment** → name: `production` → **Configure environment**.

(If `production` already exists, open it.)

Optional but recommended: under **Deployment branches and tags**, choose **Selected branches and
tags** and add `main`, so only `main` can deploy.

### F3. Add the environment **secrets**

On the `production` environment page → **Environment secrets** → **Add environment secret**, once for
each row:

| Name | Value |
| --- | --- |
| `DEPLOY_HOST` | `<VPS_IP>` — the **IP address**, not the domain (Cloudflare doesn't pass SSH) |
| `DEPLOY_USER` | `deploy` |
| `DEPLOY_SSH_KEY` | The **whole private key** file (see below) |
| `DEPLOY_KNOWN_HOSTS` | All the lines from Part B5 (`ssh-keyscan` output) |
| `DEPLOY_PORT` | Only if SSH is **not** on port 22; otherwise don't create it |

To copy the private key, on your PC:

```powershell
Get-Content "$HOME\.ssh\driveo_deploy" -Raw | Set-Clipboard
```

Paste into the `DEPLOY_SSH_KEY` box. It must start with `-----BEGIN OPENSSH PRIVATE KEY-----` and end
with `-----END OPENSSH PRIVATE KEY-----`.

### F4. Add the environment **variables**

Same page → **Environment variables** → **Add environment variable**:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://sandboxtest.io` |
| `ALLOW_MOCK_DEPLOY` | `true` |
| `DEPLOY_PATH` | `/opt/driveo` |

**Do not create `NEXT_PUBLIC_API_BASE_URL`.** Leaving it out is what builds the site in demo mode
(no backend). If it exists from before, delete it.

> Why `ALLOW_MOCK_DEPLOY`: without an API address, the workflow refuses to deploy (to stop a site that
> can't take bookings from going live by accident). This variable says "yes, this is a test site".

### F5. Double-check

The `production` environment should now show **4 secrets** (5 with `DEPLOY_PORT`) and **3 variables**.

---

## Part G — Run the first deploy

Choose **one** option.

### Option 1 (normal): merge the pull request

1. Open the pull request from `clonerival` into `main` ("Resume website deployment to the VPS").
2. Check it says **Able to merge**, then click **Merge pull request** → **Confirm merge**.
3. Merging changes the deploy workflow file, so **Frontend Deploy starts automatically**.

### Option 2: run it by hand

Use this if the pull request is already merged, or to redeploy without a new commit.

1. Repository → **Actions** → in the left list, **Frontend Deploy**.
2. **Run workflow** (right side) → Branch: **main** → Target environment: **production** →
   **Run workflow**.

> The workflow file on `main` must already contain the change from the pull request (no
> `if: ${{ false }}` line under `publish:`). Otherwise the build and deploy steps are skipped and only
> "CI" runs.

### Watch it run

Actions → click the running **Frontend Deploy** run. It has three jobs:

| Job | What it does | Takes about |
| --- | --- | --- |
| **CI / Lint, typecheck & build** | Checks the code | 3–5 min |
| **Build & publish image** | Builds the Docker image and pushes it to `ghcr.io/nhasan143/driveo-frontend` | 4–8 min |
| **Deploy to production** | SSH to the VPS, pull the image, restart `frontend`, smoke test | 1–2 min |

All three must turn green ✅. If one turns red, open it and see [Troubleshooting](#troubleshooting).

In **Build & publish image**, the step **Resolve API mode** shows a yellow warning
"NEXT_PUBLIC_API_BASE_URL is not set … built in mock mode". That warning is **expected** here.

---

## Part H — Check that it works

### H1. In the browser

Open each and check the page loads with the new design:

- https://sandboxtest.io/?lang=en (home)
- https://sandboxtest.io/tours?lang=en
- https://sandboxtest.io/services/airport-transfer?lang=en
- https://sandboxtest.io/fleet?lang=en
- https://sandboxtest.io/?lang=ar (right-to-left Arabic)
- Open the site on your phone too.

The padlock in the address bar should show a valid certificate (issued by Cloudflare / Google Trust
Services to the visitor; that's normal).

### H2. From your PC

```powershell
curl.exe -I https://sandboxtest.io/robots.txt
curl.exe -I "https://sandboxtest.io/?lang=en"
```

Both should start with `HTTP/2 200`.

### H3. On the VPS

```powershell
ssh -i "$HOME\.ssh\driveo_deploy" deploy@<VPS_IP>
```

```bash
cd /opt/driveo
docker compose ps
docker compose logs --tail 50 frontend
```

`docker compose ps` should show `frontend` and `nginx` both `Up (healthy)`.

In the logs, a line like `[content] Published content unavailable` **must not** appear in demo mode;
if it does, the image was built with an API address (see Troubleshooting → "API address set by
mistake").

---

## Day-to-day: updating the site

- **Normal update:** merge changes to `main` that touch anything in `frontend/`. Frontend Deploy runs
  automatically and the new version is live a few minutes later.
- **Redeploy without changes:** Actions → Frontend Deploy → **Run workflow** (Part G, option 2).
- **Pull requests** only run the checks (Frontend CI); nothing is deployed until merged into `main`.
- Two deploys never run at the same time; a second one waits for the first to finish.

Useful commands on the VPS (`ssh -i "$HOME\.ssh\driveo_deploy" deploy@<VPS_IP>`, then `cd /opt/driveo`):

```bash
docker compose ps                              # what is running
docker compose logs -f frontend                # live website logs (Ctrl+C to stop)
docker compose logs -f nginx                   # live Nginx logs
docker compose restart frontend                # restart the website (same version)
docker compose up -d --no-deps nginx           # (re)start Nginx, e.g. after changing .env or certs
df -h /                                        # free disk space
docker image prune -f                          # remove unused images (the deploy does this too)
```

---

## Rolling back to an earlier version

**Easiest (from GitHub):** Actions → Frontend Deploy → open the **last good run** → **Re-run all
jobs**. It rebuilds and redeploys exactly that commit.

**Directly on the VPS (faster, needs a GitHub token once):**

1. Find the image tag of the good version: GitHub → repository → **Packages** (right side of the
   repository page) → `driveo-frontend` → pick a version tag like `sha-1a2b3c4`.
2. Create a GitHub **personal access token (classic)** with only the `read:packages` scope:
   GitHub → your avatar → Settings → Developer settings → Personal access tokens → Tokens (classic)
   → Generate new token.
3. On the VPS:

```bash
cd /opt/driveo
echo "<YOUR_TOKEN>" | docker login ghcr.io -u <YOUR_GITHUB_USERNAME> --password-stdin
FRONTEND_IMAGE=ghcr.io/nhasan143/driveo-frontend:sha-1a2b3c4 docker compose pull frontend
FRONTEND_IMAGE=ghcr.io/nhasan143/driveo-frontend:sha-1a2b3c4 docker compose up -d --no-deps frontend
docker logout ghcr.io
```

The next deploy from GitHub replaces it with the newest version again.

---

## Troubleshooting

### In the GitHub Actions run

| What you see | Cause | Fix |
| --- | --- | --- |
| Only **CI** runs; "Build & publish image" and "Deploy" are skipped | The workflow on `main` still has `if: ${{ false }}` | Merge the pull request from `clonerival` (Part G, option 1) |
| CI fails at **Lint/Typecheck/Build** | A code error on `main` | Open the failed step, fix the code, push again |
| Publish fails with `denied` / `403` / `permission_denied: write_package` | Workflow can't write to the registry | Settings → Actions → General → Workflow permissions → **Read and write**. If the package `driveo-frontend` already exists under another owner, give this repository access: Package settings → Manage Actions access → add the repo with **Write** |
| Deploy fails: **"Refusing to deploy a mock-mode build"** | `ALLOW_MOCK_DEPLOY` missing or not exactly `true` | Part F4 |
| Deploy step says **"DEPLOY_HOST is not configured … skipping deployment"** | Secret missing, or created as a *repository* secret instead of in the `production` environment | Part F3, inside **Environments → production** |
| `Host key verification failed` | `DEPLOY_KNOWN_HOSTS` wrong/empty, or the server was reinstalled | Run Part B5 again and replace the secret |
| `Permission denied (publickey)` | `DEPLOY_SSH_KEY` incomplete, or public key missing on the VPS | Re-copy the whole private key (F3); check `/home/deploy/.ssh/authorized_keys` (B3); test with B4 |
| `ssh: connect to host … port 22: Connection timed out` | Firewall or wrong IP | Check `DEPLOY_HOST` is the IP; `ufw status` on the VPS; provider firewall allows 22 |
| `cd: can't cd to /opt/driveo` | `DEPLOY_PATH` wrong, or folder missing | Part A5 and F4 |
| `permission denied while trying to connect to the Docker daemon socket` | `deploy` not in the `docker` group | On the VPS as root: `usermod -aG docker deploy` |
| `env file /opt/driveo/backend.env not found` | Empty `backend.env` missing | Part D3 |
| `required variable SITE_HOST is missing a value` | `.env` missing or wrong | Part D2 |
| Deploy OK but **Smoke test** fails | DNS not active yet, Nginx not running, or certificate problem | Check Cloudflare shows the domain **Active**; Part E; see the browser errors below |

### In the browser

| Error | Meaning | Fix |
| --- | --- | --- |
| **502 Bad Gateway** (Nginx page) | Nginx is up but the website container isn't | Run the deploy (Part G); on the VPS: `docker compose ps`, `docker compose logs --tail 100 frontend` |
| Cloudflare **521** | Cloudflare can't reach the server | Nginx not running (`docker compose up -d --no-deps nginx`), or ports 80/443 blocked (A6 and provider firewall) |
| Cloudflare **522** | Connection timed out | Wrong IP in the DNS record (C3), or firewall |
| Cloudflare **525** | SSL handshake failed | Nginx certificate files missing/wrong (C5); check `docker compose logs nginx` |
| Cloudflare **526** | Invalid certificate at the server | The files in `certs/` are not the Cloudflare **Origin** certificate, or the mode is Full (strict) with a different cert. Redo C5 |
| `DNS_PROBE_FINISHED_NXDOMAIN` | Domain not on Cloudflare yet | Wait for nameservers (C2); check `nslookup sandboxtest.io` |
| Connection closed / `ERR_EMPTY_RESPONSE` on `www.sandboxtest.io` | Only `sandboxtest.io` is configured | Use `https://sandboxtest.io` |
| Too many redirects | Cloudflare SSL mode is **Flexible** | Set **Full (strict)** (C4) |

### API address set by mistake

If `NEXT_PUBLIC_API_BASE_URL` exists in the `production` environment, the image expects a backend.
Pages then wait up to 8 seconds per request for an API that isn't there, then fall back to the
built-in copy, and logs show `Published content unavailable`. Fix: delete the variable (F4) and run
the deploy again (Part G, option 2).

### Nginx won't start

```bash
cd /opt/driveo
docker compose logs --tail 50 nginx
```

- `cannot load certificate "/etc/nginx/certs/origin.pem"` → file missing or pasted wrongly (C5).
- `host not found in upstream` → you are using an old template; copy `default.conf.template` again (D1).
- After fixing: `docker compose up -d --no-deps nginx`.

---

## Later: adding the backend / moving to the real domain

### When the backend is ready

1. Fill in `/opt/driveo/backend.env` from `infra/backend.env.example` (database, secret key, email…),
   with `DJANGO_ALLOWED_HOSTS=api.sandboxtest.io,backend,localhost`,
   `CORS_ALLOWED_ORIGINS=https://sandboxtest.io`, `BACKEND_BASE_URL=https://api.sandboxtest.io`,
   `WEBSITE_BASE_URL=https://sandboxtest.io`.
2. Cloudflare → DNS → add `A` record `api` → `<VPS_IP>`, **Proxied**.
3. On the VPS: `docker compose pull && docker compose run --rm migrate && docker compose up -d`
   (from then on, without `--no-deps`).
4. GitHub → Environments → production: **add** `NEXT_PUBLIC_API_BASE_URL` = `https://api.sandboxtest.io/api`,
   **delete** `ALLOW_MOCK_DEPLOY`.
5. Run Frontend Deploy again. Bookings, accounts and the content admin now work.

### When you launch on the real domain

Change, in this order: Cloudflare (add the real domain, DNS, a new origin certificate in `certs/`),
`/opt/driveo/.env` (`SITE_HOST`, `API_HOST`), `backend.env` (the four URLs/hosts above), GitHub
variables (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_BASE_URL`), then
`docker compose up -d --no-deps nginx` and run Frontend Deploy. The site address is built into the
image, so a new deploy is required.

> Note: search engines can index `sandboxtest.io`, because the site's `robots.txt` allows indexing on
> every domain. When the real domain goes live, consider removing the test site, or blocking indexing
> on it, so it doesn't compete with the real one in search results.

---

## Reference: every value in one place

**VPS — `/opt/driveo/.env`**

```
SITE_HOST=sandboxtest.io
API_HOST=api.sandboxtest.io
FRONTEND_IMAGE=ghcr.io/nhasan143/driveo-frontend:production
BACKEND_IMAGE=ghcr.io/nhasan143/driveo-backend:production
ADMIN_ENABLED=false
```

**VPS — other files**

| Path | Content |
| --- | --- |
| `/opt/driveo/docker-compose.yml` | Copy of `infra/docker-compose.yml` |
| `/opt/driveo/nginx/templates/default.conf.template` | Copy of `infra/nginx/templates/default.conf.template` |
| `/opt/driveo/backend.env` | Empty |
| `/opt/driveo/certs/origin.pem` | Cloudflare Origin Certificate |
| `/opt/driveo/certs/origin.key` | Cloudflare origin private key (`chmod 600`) |
| `/home/deploy/.ssh/authorized_keys` | Public deploy key (`driveo_deploy.pub`) |

**Cloudflare — `sandboxtest.io`**

| Setting | Value |
| --- | --- |
| DNS | `A` `@` → `<VPS_IP>`, Proxied |
| SSL/TLS mode | Full (strict) |
| Always Use HTTPS | On |
| Origin certificate | `sandboxtest.io`, `*.sandboxtest.io`, RSA, 15 years |

**GitHub — Settings → Environments → `production`**

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `DEPLOY_HOST` | `<VPS_IP>` |
| Secret | `DEPLOY_USER` | `deploy` |
| Secret | `DEPLOY_SSH_KEY` | Private key `driveo_deploy` (whole file) |
| Secret | `DEPLOY_KNOWN_HOSTS` | Output of `ssh-keyscan -p 22 <VPS_IP>` |
| Secret | `DEPLOY_PORT` | Only if SSH isn't on 22 |
| Variable | `NEXT_PUBLIC_SITE_URL` | `https://sandboxtest.io` |
| Variable | `ALLOW_MOCK_DEPLOY` | `true` |
| Variable | `DEPLOY_PATH` | `/opt/driveo` |
| Variable | `NEXT_PUBLIC_API_BASE_URL` | **Not set** (demo mode) |

**Commands you will use most**

```powershell
# From your PC: log in to the VPS as the deploy user
ssh -i "$HOME\.ssh\driveo_deploy" deploy@<VPS_IP>
```

```bash
# On the VPS
cd /opt/driveo
docker compose ps
docker compose logs -f frontend
docker compose up -d --no-deps nginx
```
