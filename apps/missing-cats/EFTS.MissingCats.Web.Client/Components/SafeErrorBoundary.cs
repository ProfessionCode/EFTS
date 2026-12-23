using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using EFTS.MissingCats.Web.Client.Services;

namespace EFTS.MissingCats.Web.Client.Components;

public sealed class SafeErrorBoundary : ErrorBoundary
{
    [Inject] private DemoDiagnostics Diagnostics { get; set; } = default!;
    public string? IncidentId { get; private set; }

    protected override Task OnErrorAsync(Exception exception)
    {
        IncidentId = Diagnostics.Failure(DemoFailureCategory.Ui);
        return Task.CompletedTask;
    }
}
