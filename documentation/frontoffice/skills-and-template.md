# Reusable AI skills and solution template

## Useful task-specific skills

Skills should be narrow, reusable workflows that describe their inputs, constraints, steps, and expected outputs. Keep them advisory and require human confirmation for product/security decisions. Candidate skills for future projects:

| Skill | Use when | Expected output |
| --- | --- | --- |
| `figma-to-accessible-react` | Translating approved design frames into React UI | Frame inventory, responsive assumptions, semantic component plan, implementation and visual/accessibility checks |
| `react-feature-with-tests` | Adding a route or self-contained React feature | Typed component/model/service boundaries, focused tests, locale coverage, verified build |
| `public-form-security` | Building an anonymous contact/lead form | Threat checklist, request contract, server validation/rate limits/CAPTCHA flow, privacy-safe tests |
| `bff-api-contract` | Defining browser-to-BFF operations | OpenAPI contract, error mapping, same-origin/auth/CORS assumptions, backend test cases |
| `frontend-accessibility-review` | Reviewing a UI change | Keyboard/screen-reader/contrast/reflow findings with severity and reproducible steps |
| `frontoffice-project-scaffold` | Starting a similar approved project | Collect requirements, instantiate the maintained template, configure names/locales, run checks, report unresolved inputs |

These are recommended skill names and scopes, not installed or active skills in this repository. Implement only those that solve repeated work. For a Copilot skill, store a focused `SKILL.md` in the team's supported skills location, state when it should be used, and include a small acceptance checklist. Keep repo-wide rules in `.github/copilot-instructions.md`; don't duplicate lengthy project rules in every skill.

## Template-tool recommendation

Do not create a generator before one production-quality implementation establishes the correct defaults. After that, use the .NET template engine (`dotnet new`) as the primary tool for a full solution if future projects share the .NET BFF and solution structure. It supports template parameters, generated names, and optional files without requiring a bespoke script.

The React app and shared UI package can be represented as files in the same template. Use an npm workspace only after the repo adopts a root package manifest and a single lockfile policy. For frontend-only projects with no .NET backend, retain Vite's React/TypeScript scaffold rather than forcing the full-stack template.

### Proposed template outputs

```text
<project-name>/
  apps/frontoffice.web.react/
  apps/frontoffice.web.bff/       # Include only for projects choosing the .NET BFF
  packages/efts-ui/               # Include only when shared branded UI is required
  solutions/<PROJECT>.slnx
  documentation/frontoffice/
  .github/
    copilot-instructions.md
    workflows/
  .env.example                    # Names/placeholders only; never credentials
```

Template options should include project/company name, namespace, locale set, frontend-only vs. BFF, and optional shared UI package. Do not make CAPTCHA provider selection or privacy policy an unreviewed template default; expose a documented placeholder and require project owners to decide.

### Template usage and lifecycle

1. Maintain the template source and `template.json` in a dedicated template directory or repository.
2. Validate substitutions (namespaces, package names, solution references, route prefixes) in a generated temporary project.
3. Install locally with `dotnet new install <template-directory>` and generate with `dotnet new <short-name> --name <ProjectName> --output <path>`.
4. Run restore/build/test/lint on generated output in CI. Verify that every documented optional component can be omitted cleanly.
5. Do not run network installs or post-actions automatically without the user's consent; show required commands and environment variables.
6. Version the template, document supported SDK/runtime versions, and update it from a maintained reference app rather than copying from an old generated project.

The current `solutions/EFTS.WEB` contains only the React `.esproj`; there is no BFF, npm workspace, or shared UI package yet. Therefore, a starter template should be based on the later validated architecture, not copied from the current scaffold as if it were complete.
