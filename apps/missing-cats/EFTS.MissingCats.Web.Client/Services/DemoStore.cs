namespace EFTS.MissingCats.Web.Client.Services;

public enum DemoRole { Visitor, Moderator, Administrator }
public enum NoticeStatus { Open, Closed, Hidden }
public sealed record Sighting(string Area, DateOnly Date, string Observation);
public sealed record Report(string Id, string Reference, string Reason, bool Resolved = false);

public sealed class Notice(string reference, string name, string description, string area, DateOnly date, string secret)
{
    public string Reference { get; } = reference;
    public string Name { get; } = name;
    public string Description { get; } = description;
    public string Area { get; } = area;
    public DateOnly Date { get; } = date;
    internal string Secret { get; } = secret;
    public NoticeStatus Status { get; set; } = NoticeStatus.Open;
    public List<Sighting> Sightings { get; } = [];
}

public sealed class DemoStore(TimeProvider clock)
{
    private static readonly TimeSpan LeaseDuration = TimeSpan.FromMinutes(15);
    private static readonly TimeSpan CooldownDuration = TimeSpan.FromMinutes(30);
    private DateTimeOffset? expiresAt;
    private DateTimeOffset? cooldownUntil;

    public DemoRole Role { get; set; }
    public bool StorySeen { get; set; }
    public string SearchTerm { get; set; } = "";
    public bool SimulateFull { get; set; }
    public bool SimulateFailure { get; set; }
    public DateTimeOffset? ExpiresAt => expiresAt;
    public bool HasLease => expiresAt > clock.GetUtcNow();
    public bool InCooldown => !HasLease && cooldownUntil > clock.GetUtcNow();
    public List<Notice> Notices { get; } =
    [
        new("DEMO-1001", "Moka", "Tigré brun / Brown tabby", "Saint-Charles", new DateOnly(2026, 12, 1), "DEMO-CLOSE-1001"),
        new("DEMO-1002", "Lune", "Blanc et gris / White and grey", "Saint-Joseph", new DateOnly(2026, 12, 3), "DEMO-CLOSE-1002")
    ];
    public List<Report> Reports { get; } =
    [
        new("REPORT-1", "DEMO-1001", "Exemple de signalement / Example report")
    ];

    public bool TryAcquireLease()
    {
        if (HasLease) return true;
        if (InCooldown || SimulateFull || SimulateFailure) return false;
        expiresAt = clock.GetUtcNow().Add(LeaseDuration);
        cooldownUntil = expiresAt.Value.Add(CooldownDuration);
        return true;
    }

    public Notice? FindPublic(string reference) =>
        Notices.FirstOrDefault(n => n.Reference == reference && n.Status != NoticeStatus.Hidden);

    public Notice Create(string name, string description, string area, DateOnly date)
    {
        var code = Guid.NewGuid().ToString("N")[..8].ToUpperInvariant();
        var secret = Guid.NewGuid().ToString("N")[..12].ToUpperInvariant();
        var notice = new Notice($"DEMO-{code}", name, description, area, date, $"DEMO-SECRET-{secret}");
        Notices.Insert(0, notice);
        return notice;
    }

    public bool Close(Notice notice, string secret)
    {
        if (notice.Status != NoticeStatus.Open || notice.Secret != secret) return false;
        notice.Status = NoticeStatus.Closed;
        return true;
    }

    public void AddReport(string reference, string reason) =>
        Reports.Insert(0, new Report(Guid.NewGuid().ToString("N")[..8], reference, reason));
}
