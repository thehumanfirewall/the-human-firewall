# The Human Firewall - Doctor Demo Setup (Windows)

This repository contains the React/Three.js game with six levels, the Node.js backend, the Content Studio and a MySQL demo database dump.

## Requirements

- Windows 11, PowerShell 5.1 or later
- Docker Desktop running (Linux containers)
- Node.js 24 and npm
- Git

## First-time setup

1. Clone the repository and open PowerShell in its root.
2. Run: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Setup-Doctor.ps1`
3. In one PowerShell window run: `node server/index.cjs`
4. In another PowerShell window run: `npm run dev -- --host 127.0.0.1 --port 5180`
5. Open `http://localhost:5180`. Use the demo player/admin accounts supplied by the project team.

## What's included

- `database/human_firewall_demo.sql`: schema and exported demo records, including `hf_content` custom dialogues.
- `docker-compose.demo.yml`: MySQL 8.4 on `127.0.0.1:3308` with volume persistence.
- `Setup-Doctor.ps1`: creates LOCAL credentials, starts MySQL and sets up the app's restricted content DB account.
- `server/` and `src/`: backend and game sources.

This demo currently stores login/session and player attempts in the project's SQLite file, while edited dialogue content is read from MySQL. It is **not** an entirely MySQL-backed authentication/results backend.

MySQL imports `database/human_firewall_demo.sql` **only on first initialization of the Docker volume**. Do not delete the volume if you want to keep changes. Existing MySQL data will not be replaced by rerunning setup. The port 3308 must be free on the target machine.

Do not commit `.env.demo`, `data/hf-content-db.json`, or the local RSA public key. Credentials are generated locally. The demo dump includes reproducible demo user records with password hashes; do not put real personal accounts in the dump.