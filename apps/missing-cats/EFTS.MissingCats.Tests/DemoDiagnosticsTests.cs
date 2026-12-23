using EFTS.MissingCats.Web.Client.Services;
using Microsoft.Extensions.Logging;
using System.Diagnostics.Metrics;

namespace EFTS.MissingCats.Tests;

public sealed class DemoDiagnosticsTests
{
    [Fact]
    public void FailureLogsOnlyCategoryAndGeneratedCorrelationId()
    {
        var logger = new RecordingLogger();
        var diagnostics = new DemoDiagnostics(logger);
        var id = diagnostics.Failure(DemoFailureCategory.Create);
        Assert.True(Guid.TryParseExact(id, "N", out _));
        Assert.Contains(id, logger.Message);
        Assert.Contains("Create", logger.Message);
        Assert.DoesNotContain("DEMO-CLOSE", logger.Message);
    }

    [Fact]
    public void FailureMetricContainsOnlyFixedCategory()
    {
        var tags = new List<KeyValuePair<string, object?>>();
        using var listener = new MeterListener();
        listener.InstrumentPublished = (instrument, meterListener) =>
        {
            if (instrument.Meter.Name == "EFTS.MissingCats.Demo")
                meterListener.EnableMeasurementEvents(instrument);
        };
        listener.SetMeasurementEventCallback<long>((_, _, measurementTags, _) => tags.AddRange(measurementTags.ToArray()));
        listener.Start();
        new DemoDiagnostics(new RecordingLogger()).Failure(DemoFailureCategory.Moderation);
        var tag = Assert.Single(tags);
        Assert.Equal("category", tag.Key);
        Assert.Equal("Moderation", tag.Value);
    }

    private sealed class RecordingLogger : ILogger<DemoDiagnostics>
    {
        public string Message { get; private set; } = "";
        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel logLevel) => true;
        public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception,
            Func<TState, Exception?, string> formatter) => Message = formatter(state, exception);
    }
}
