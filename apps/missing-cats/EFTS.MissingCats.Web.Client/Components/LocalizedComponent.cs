using Microsoft.AspNetCore.Components;

namespace EFTS.MissingCats.Web.Client.Components;

public abstract class LocalizedComponent : ComponentBase
{
    [CascadingParameter] protected bool IsFrench { get; set; }
}
