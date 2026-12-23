using EFTS.MissingCats.Web.Client.Services;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;

var builder = WebAssemblyHostBuilder.CreateDefault(args);
builder.Services.AddScoped<DemoStore>();
builder.Services.AddScoped<Language>();
builder.Services.AddScoped<DemoDiagnostics>();
builder.Services.AddSingleton(TimeProvider.System);

await builder.Build().RunAsync();
