namespace EFTS.MissingCats.Web.Client.Services;

public sealed class Language
{
    public bool IsFrench { get; set; } = true;
    public string Text(string french, string english) => IsFrench ? french : english;
}
