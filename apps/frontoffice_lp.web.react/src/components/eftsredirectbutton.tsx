import type { EFTSRedirectButtonProps } from "../types/EFTSRedirectButtonProps";

function EFTSRedirectButton({
  label,
  href,
  onClick,
  variant = "solid",
  ariaLabel,
}: EFTSRedirectButtonProps) {
  return (
    <a
      className={`button-link button-link--${variant}`}
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {variant !== "icon" && <span className={variant==="split"? "button-link__label" : ""}>{label}</span>}
      {variant !== "solid" && (
        <span className="button-link__arrow" aria-hidden="true">
          <svg viewBox="0 0 28 28" focusable="false">
            <path d="M7 21 21 7M9 7h12v12" />
          </svg>
        </span>
      )}
    </a>
  );
}

export default EFTSRedirectButton;