# EFTS Missing Cats — Drummondville

The repository includes a local-only Blazor demonstration with fictional in-memory data. The real product, BFF, security controls, and Azure deployment are not implemented.

- [Technical design, C4 diagrams, security and operational decisions](./technical-design.md)
- [Starter Azure Bicep deployment](../../solutions/EFTS.INFRASTRUCTURE/missing-cats/main.bicep)
- [GitHub Actions demo CI workflow](../../.github/workflows/missing-cats.yml)
- [Custom agent profile](../../.github/agents/missing-cats-product.agent.md)
- [Reusable agent skill](../../.github/skills/missing-cats-product/SKILL.md)
- [Product-specific AI implementation guardrails](../../.github/instructions/missing-cats.instructions.md)

## Run the local demonstration

Install the .NET 10 SDK, then from the repository root:

```powershell
dotnet run --project apps\missing-cats\EFTS.MissingCats.Web\EFTS.MissingCats.Web.csproj --launch-profile http
```

Open the localhost URL printed by the command. Use only invented examples; a page reload clears the demo. The host rejects non-loopback requests and refuses to start outside `Development`. Do not expose it through a proxy or deploy it. The role selector, CAPTCHA, access limit, cooldown, and data are browser-only simulations, not security controls.

Run `dotnet test apps\missing-cats\EFTS.MissingCats.slnx` for the focused tests. The CI workflow builds/tests the demo but does not deploy it. The Bicep template is a proposal for a future real service, not an environment for this demo.

## Diagnostics and next steps

- Each host request receives a server-generated `X-Correlation-Id`; server failures log the ID, exception type, status, and duration, never the request path, query, body, headers, IP, or exception message.
- Simulated client failures show a separate generated diagnostic ID and log only a fixed operation category and ID to the browser console. These IDs are not linked to host request IDs: no BFF calls exist yet.
- The host exposes a request-duration histogram under `EFTS.MissingCats.Demo.Host`; the client prepares a failure counter under `EFTS.MissingCats.Demo`. No metrics exporter, distributed tracing pipeline, Application Insights integration, or platform alert has been configured.
- Before real deployment, design a privacy-reviewed OpenTelemetry/exporter configuration, safe trace-context propagation, retention, alert routing, and end-to-end correlation across UI, BFF, and platform. Exclude URLs, user input, identifiers, secrets, cookies, tokens, and raw IPs from telemetry. Do not copy the demo role selector or mock verification to production.

The host histogram is `demo.host.request.duration` in milliseconds, tagged only by HTTP status class; it includes static and health requests. The client counter is `demo.operation.failures`, tagged only by a fixed operation category. Both are local instrumentation points; they do not prove that a collector is receiving data.

For the future service, use W3C trace context across trusted components and generate a separate, bounded support reference for user-facing errors. Treat incoming context as untrusted, do not use it as identity or authorization, and avoid using trace IDs as metric labels. Review automatic framework and vendor instrumentation for URL, header, exception-message, and IP collection before enabling it. Agree on retention, sampling, access controls, and alert thresholds before connecting a collector. Planned alerts include sustained error rates, latency, health failures, storage throttling, CAPTCHA unavailability, lease saturation, and moderation backlog age; these are not currently active.
