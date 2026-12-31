# AGENTS.md

Guidance for coding agents working in this repository.

## Scope

- Applies to the whole repository rooted at `os/`.
- Follow repository patterns over generic preferences.
- Keep changes focused and minimal; avoid broad refactors unless requested.
- Never revert unrelated local edits in a dirty worktree.

## Repository Overview

- Stack: Bun + TypeScript (`type: module`).
- Purpose: build Fedora-based OS image variants.
- CI workflows: `.github/workflows/build.yml`, `.github/workflows/iso.yml`.
- Core scripts: `script/`.
- Variants: `variants/*/variant.ts`.
- Shared helpers: `src/utils/`.

## Important Files

- `package.json` (no npm scripts).
- `tsconfig.json` (`strict: true`, bundler module resolution, ESNext target).
- `.editorconfig` (2 spaces, LF, trim trailing whitespace, final newline).
- `Containerfile` (base image build contract; generated under `.generated/`).
- `cosign.pub` (public key for Cosign image signatures; private key is never committed).
- `src/start-script.ts` and `src/run-script.sh` (variant execution path).

## Cursor / Copilot Rules

- No `.cursor/rules/` directory exists.
- No `.cursorrules` file exists.
- No `.github/copilot-instructions.md` file exists.
- If these appear later, treat them as higher-priority guidance.

## Setup

- Install dependencies: `bun install`
- Confirm runtime: `bun --version`
- Quick sanity check: `bun src/main.ts list-variants --matrix`

## Build, Lint, and Test Commands

This repository uses direct Bun/TS commands (not package scripts).

### Build Commands

- List variants: `bun src/main.ts list-variants` (add `--matrix` for CI targets)
- Resolve base image metadata: `bun script/get-base-image.ts <variant>`
- Generate Containerfile for CI: `bun script/generate-containerfile.ts <variant>`
- Run variant logic directly: `bun src/start-script.ts <variant>`

### Lint / Format / Typecheck

- Type-check: `bunx tsc --noEmit`
- ESLint: no committed config currently.
- Prettier: no committed config currently.
- Formatting baseline: `.editorconfig` + existing file style.

### Test Commands

- Current state: no `*.test.*` / `*.spec.*` tests are committed.
- Default runner (likely zero tests): `bun test`

### Single-Test Guidance

- There is no current test suite to target a single test.
- If tests are added, run one file: `bun test path/to/file.test.ts`
- Filter by test name: `bun test path/to/file.test.ts -t "test name"`
- Current closest focused validation: `bun script/get-base-image.ts <variant>`

## CI Behavior Summary

- `build.yml`
  - `bun src/main.ts list-variants --matrix` emits one job per variant and
    architecture. Compile `osbuilder` on each native runner: it also runs inside the image.
  - Multi-architecture builds push untagged platform images by digest. `publish-index`
    combines the run's digests into one OCI index per variant, applies the shared
    tags, and signs recursively on non-PR builds. NVIDIA builds are x86_64-only.
  - generates Containerfile via `osbuilder generate-containerfile`, then builds with **buildah** (not Docker Buildx) because the final stage uses chunkah’s `FROM oci:out`
  - buildah must use `--skip-unused-stages=false` and `--build-arg CHUNKAH_CONFIG_STR` (from `podman inspect` of the builder base) so bootc labels survive rechunking
  - Ubuntu 26.04 ships Buildah 1.42.1. Bind-mount writes to the build context are discarded between stages before Buildah 1.44, so CI also passes `-v ${{ github.workspace }}:/run/src --security-opt label=disable` to keep chunkah’s `out-<variant>` OCI layout visible to `FROM oci:`
  - publish inspect JSON as a compact step output for Buildah's line-based input.
    Pass that output to shell steps through `env:` and expand it as a quoted argument.
  - when `IMAGE_REGISTRY` is set, the generated Containerfile installs Cosign trust
    (`/etc/pki/containers/circle-os.pub`, merges `policy.json`, writes `registries.d`)
  - Fedora 45 ships its default container policy at `/usr/share/containers/policy.json`.
    Merge into that file when `/etc/containers/policy.json` is absent, leaving the
    administrator override path available.
  - non-PR builds sign the pushed image digest with Cosign v2.6.3 using `SIGNING_SECRET`
- `iso.yml`
  - requires a previously signed GHCR image for the requested tag (`latest` or git tag)
  - verifies the signature with `cosign.pub` before building
  - builds ISO with `image_signed: true` (install uses signed transport / sigpolicy)
  - uploads outputs via `script/upload-file.ts`

## Environment Variables Used

Build-related:

- `IMAGE_NAME`
- `IMAGE_REGISTRY`
- `GH_REPO`
- `GH_REF_TYPE`
- `GH_REF_NAME`
- `GH_PR`
- `SIGNING_SECRET` (GitHub Actions secret; Cosign private key for non-PR image signing)
- Auth to GHCR uses `github.actor` + `github.token` (not `REGISTRY_USER` / `REGISTRY_PASSWORD`)
  ISO upload-related:
- `R2_ENDPOINT`
- `R2_PUBLIC_URL`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET`

### Cosign verification

```bash
cosign verify --key cosign.pub ghcr.io/<owner>/<repo>-<variant>@sha256:<digest>
```

On-image trust paths: `/etc/pki/containers/circle-os.pub`, the base image's policy
path, and `/etc/containers/registries.d/circle-os.yaml`.

## Code Style Guidelines

### Formatting

- Use 2-space indentation.
- Use LF line endings.
- Trim trailing whitespace.
- End files with a newline.

### Imports

- Keep imports at the top of files.
- Preferred grouping:
  - Bun/native modules
  - external Node modules
  - local relative imports
- Use `import type` for type-only imports.
- Respect `~/*` alias usage from `tsconfig.json` when established.

### TypeScript and Types

- Keep compatibility with strict TS settings.
- Prefer explicit types on exported APIs.
- Avoid `any`; use concrete, union, or generic types.
- Prefer `type` aliases unless `interface` extension is needed.
- Reuse patterns like `Awaited<ReturnType<...>>`.
- Use template literal types when they improve safety.

### Naming Conventions

- Filenames: kebab-case (example: `import-variant.ts`).
- Variables/functions: `camelCase`.
- Types: `PascalCase`.
- Use descriptive domain-oriented names (`variantName`, `baseImageVersion`).

### Error Handling and Logging

- Validate required CLI args early; fail non-zero on invalid input.
- Wrap failure-prone shell operations in `try/catch` when needed.
- For Bun shell failures, log context and rethrow typed `ShellError`.
- Do not silently swallow errors.
- Keep logs concise and useful.

### Async and Shell Execution

- Prefer async/await over promise chains.
- Use Bun shell templates (`$\`...\``) consistently.
- Parameterize shell args; avoid manual command string concatenation.
- Avoid unsafe parallel side effects unless intentionally coordinated.

### Variant Patterns

- On Circle's Fedora 45 base, the oo7 Secret portal backend requires
  `oo7-daemon.service` at graphical-session startup so GDM's PAM helper can
  hand off the login password in Hyprland.
- Attach `xdg-desktop-autostart.target` to `hyprland-session.target`. Generated
  autostart services run after `graphical-session.target`, so attaching the
  autostart target there creates an ordering cycle.
- Leave IBus off in Hyprland by default. It can cause native Wayland apps to
  delete selected text on refocus. The image skips D-Bus activation of
  `ibus-portal.service` in Hyprland because the portal requires the daemon.

- Define variants with `defineVariant({ name, baseImage, metadata, builder })`.
- Set `architectures: ["x86_64", "aarch64"]` to build both; the default is x86_64 only.
- Kiosk OS starts Cage with `/usr/bin/kiosk-launcher`. The default launcher runs
  `vkcube` from `vulkan-tools`. Later stages replace that script to change the
  kiosk application.

### Shell / Containerfile Conventions

- In shell scripts, keep strict mode: `set -ouex pipefail`.
- Quote variable expansions unless unquoted expansion is intentional.
- Preserve `ostree container commit` at end of each `RUN` block.
- Do not change Containerfile build args contract (`BASE_IMAGE`, `VARIANT_NAME`) without cause.

## Validation Checklist

- `bun install` (if deps or lockfile changed)
- `bunx tsc --noEmit` (for TS changes)
- `bun src/main.ts list-variants --matrix` (variant discovery changes)
- `bun script/get-base-image.ts <variant>` (variant metadata changes)
- `bun script/generate-containerfile.ts <variant>` (build-path changes)

## Commit Guidance

- Keep commits focused and atomic.
- Commit messages should explain why, not only what.
- Match recent repository commit message style (prefixes, tense, and scope).
- Never commit secrets or environment-specific credentials.
- Do not amend commits unless explicitly requested.

## When Unsure

- Mirror existing patterns in `src/utils/` and `variants/`.
- Follow CI command flow in workflow files.
- Choose the smallest safe change that solves the task.

## Updating This File

- When you learn something new about this repository (commands, conventions, gotchas, or tooling), update AGENTS.md so future agents benefit. Add or adjust the relevant section; keep the file concise.
