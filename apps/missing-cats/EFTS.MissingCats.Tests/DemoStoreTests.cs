using EFTS.MissingCats.Web.Client.Services;

namespace EFTS.MissingCats.Tests;

public sealed class DemoStoreTests
{
    [Fact]
    public void LeaseExpiresAfterFifteenMinutesAndCooldownEndsThirtyMinutesLater()
    {
        var clock = new FakeClock();
        var store = new DemoStore(clock);
        Assert.True(store.TryAcquireLease());
        clock.Advance(TimeSpan.FromMinutes(15));
        Assert.False(store.HasLease);
        Assert.True(store.InCooldown);
        Assert.False(store.TryAcquireLease());
        clock.Advance(TimeSpan.FromMinutes(30));
        Assert.False(store.InCooldown);
        Assert.True(store.TryAcquireLease());
    }

    [Fact]
    public void FullOrFailedAccessDoesNotCreateALease()
    {
        var store = new DemoStore(new FakeClock()) { SimulateFull = true };
        Assert.False(store.TryAcquireLease());
        Assert.False(store.HasLease);
        store.SimulateFull = false;
        store.SimulateFailure = true;
        Assert.False(store.TryAcquireLease());
        Assert.False(store.HasLease);
    }

    [Fact]
    public void ClosingNeedsSeparateSecretAndCannotRepeat()
    {
        var store = new DemoStore(new FakeClock());
        var notice = store.FindPublic("DEMO-1001")!;
        Assert.False(store.Close(notice, notice.Reference));
        Assert.Equal(NoticeStatus.Open, notice.Status);
        Assert.True(store.Close(notice, "DEMO-CLOSE-1001"));
        Assert.False(store.Close(notice, "DEMO-CLOSE-1001"));
    }

    [Fact]
    public void HiddenNoticeIsNotReturnedAsPublic()
    {
        var store = new DemoStore(new FakeClock());
        store.Notices[0].Status = NoticeStatus.Hidden;
        Assert.Null(store.FindPublic("DEMO-1001"));
    }

    private sealed class FakeClock : TimeProvider
    {
        private DateTimeOffset now = new(2026, 12, 1, 0, 0, 0, TimeSpan.Zero);
        public override DateTimeOffset GetUtcNow() => now;
        public void Advance(TimeSpan duration) => now = now.Add(duration);
    }
}
