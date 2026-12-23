using System.Diagnostics.Metrics;

namespace EFTS.MissingCats.Web.Client.Services;

public enum DemoFailureCategory { Ui, Create, Submission, Moderation }

public sealed class DemoDiagnostics(ILogger<DemoDiagnostics> logger)
{
    private static readonly Meter Meter = new("EFTS.MissingCats.Demo", "1.0");
    private static readonly Counter<long> Failures = Meter.CreateCounter<long>("demo.operation.failures");

    public string Failure(DemoFailureCategory category)
    {
        var id = Guid.NewGuid().ToString("N");
        Failures.Add(1, new KeyValuePair<string, object?>("category", category.ToString()));
        logger.LogWarning("Demo operation failed. CorrelationId={CorrelationId} Category={Category}", id, category);
        return id;
    }
}
