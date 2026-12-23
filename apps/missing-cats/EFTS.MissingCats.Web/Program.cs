using System.Diagnostics;
using System.Diagnostics.Metrics;
using System.Net;
using EFTS.MissingCats.Web.Components;

var builder = WebApplication.CreateBuilder(args);

if (!builder.Environment.IsDevelopment())
{
    throw new InvalidOperationException("The fictional Missing Cats demo can only run in Development.");
}

builder.Logging.AddFilter("Microsoft.AspNetCore", LogLevel.None);
builder.Services.AddRazorComponents().AddInteractiveWebAssemblyComponents();

var app = builder.Build();
var meter = new Meter("EFTS.MissingCats.Demo.Host", "1.0");
var requestDuration = meter.CreateHistogram<double>("demo.host.request.duration", "ms");
app.Lifetime.ApplicationStopped.Register(meter.Dispose);

app.Use(async (context, next) =>
{
    if (context.Connection.RemoteIpAddress is not { } address || !IPAddress.IsLoopback(address))
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return;
    }

    var incidentId = Guid.NewGuid().ToString("N");
    context.Response.Headers["X-Correlation-Id"] = incidentId;
    context.Response.Headers.CacheControl = "no-store";
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["Referrer-Policy"] = "no-referrer";
    var stopwatch = Stopwatch.StartNew();

    try
    {
        context.Response.Headers.Append("Permissions-Policy", "unload=*");
        await next(context);
    }
    catch (Exception exception)
    {
        app.Logger.LogError("Request failed. CorrelationId={CorrelationId} ErrorType={ErrorType}",
            incidentId, exception.GetType().Name);
        if (context.Response.HasStarted)
        {
            throw;
        }

        context.Response.Clear();
        context.Response.Headers["X-Correlation-Id"] = incidentId;
        context.Response.Headers.CacheControl = "no-store";
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await context.Response.WriteAsJsonAsync(new
        {
            title = "The demonstration could not complete this request. Retry or restart the demo.",
            correlationId = incidentId
        });
    }
    finally
    {
        stopwatch.Stop();
        requestDuration.Record(stopwatch.Elapsed.TotalMilliseconds,
            new KeyValuePair<string, object?>("status_class", $"{context.Response.StatusCode / 100}xx"));
        if (context.Response.StatusCode >= 500)
        {
            app.Logger.LogWarning("Request failed. CorrelationId={CorrelationId} StatusCode={StatusCode} DurationMs={DurationMs}",
                incidentId, context.Response.StatusCode, stopwatch.ElapsedMilliseconds);
        }
    }
});

app.UseWebAssemblyDebugging();
app.UseStatusCodePagesWithReExecute("/not-found", createScopeForStatusCodePages: true);
app.UseAntiforgery();
app.MapGet("/health/live", () => Results.Ok(new { status = "demo" }));
app.MapGet("/health/ready", () => Results.Ok(new { status = "demo" }));
app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveWebAssemblyRenderMode()
    .AddAdditionalAssemblies(typeof(EFTS.MissingCats.Web.Client._Imports).Assembly);

app.Run();
