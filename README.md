# Halo App

Owned by **Annie Johnson**, with **Irene** as backup. **JT** is the exec sponsor. The Datasite design team's shared prototype gallery — build interactive React prototypes with Halo components, no engineering help needed.

**Live:** [halo.dev.dsite.io](https://halo.dev.dsite.io) — accessible on Datasite VPN (GlobalProtect)
**Repo:** `MerrillCorporation/halo-app` — accessible with Datasite GitHub SSO

---

## What this is

A single gallery where designers can:
- Build and ship interactive prototypes using real Halo components
- Share live URLs with the team in ~5 minutes after pushing
- Reuse code from other prototypes already in the gallery
- Track team activity (commits, recent shipping, top skill usage) at [`/activity`](https://halo.dev.dsite.io/activity)

Every prototype is built with React + MUI + the Halo design system. Claude handles all the scaffolding — designers just describe what they want to build.

---

## Getting started

Open Claude Code from inside the `~/git/halo-app` folder and run:

```
/halo-start
```

Claude will check your setup, install dependencies, start the dev server, and hand off to the prototype workflow.

**First time?** Make sure you have:
- Datasite GlobalProtect VPN connected
- GitHub account with Datasite SSO authorized
- Node 20+

---

## Adding a prototype

Run `/halo-prototype-workflow` — or just describe what you want to build. Claude handles everything:

1. Scaffolds `src/projects/<YourName>/<PrototypeName>/index.tsx`
2. Registers it in `src/projects/registry.ts` (adds it to the gallery)
3. Starts the dev server for your review
4. After you approve: builds and pushes to `main`

No pull requests. No feature branches. Push directly to `main` — it's live in ~5 minutes via Jenkins.

---

## Skills

All Claude skills live in `.claude/skills/`. See [`.claude/skills/_README.md`](.claude/skills/_README.md) for the full index.

| Skill | What it does |
|---|---|
| `/halo-start` | First-time setup + returning session startup |
| `/halo-prototype-workflow` | Build a new prototype end-to-end |
| `/halo-prototype-deploy` | Check deploy status after a push |
| `/datasite-halo-design` | Halo tokens, components, and icon reference |
| `/halo-component-edit` | Modify Halo components (Halo Team only) |

---

## After you push

Jenkins builds and deploys automatically on every push to `main`. Your prototype is live at `https://halo.dev.dsite.io` in ~5 minutes. Run `/halo-prototype-deploy` to check deploy status.

---

## Repo structure

```
halo-app/
│
├── README.md                       ← you are here
├── CLAUDE.md                       ← context Claude reads every session
├── HALO-OS-INTRO.md                ← designer onboarding guide
├── PORT-TO-YOUR-BU.md              ← fork-and-port guide for other BUs
│
├── .claude/
│   └── skills/                     ← Claude skills (all workflows live here)
│       ├── halo-start/
│       ├── halo-prototype-workflow/
│       ├── halo-prototype-deploy/
│       ├── datasite-halo-design/
│       └── ...
│
├── src/
│   ├── projects/                   ← designer prototypes
│   │   ├── registry.ts             ← register your prototype here (required)
│   │   ├── types.ts
│   │   └── <Name>/<Proto>/         ← one folder per prototype
│   ├── shell/                      ← gallery chrome (search, filter, breadcrumb)
│   └── theme/halo/                 ← Halo MUI theme (all styling lives in theme.ts)
│
├── vendor/@fortawesome/            ← vendored FA Pro icons
│
├── Jenkinsfile                     ← CI/CD pipeline
├── Dockerfile.halo-app             ← container build
├── rsbuild.config.ts               ← build config
├── package.json
└── tsconfig.json
```

---

**Questions?** Reach out to Annie Johnson or ask in the Halo Team Slack channel.
