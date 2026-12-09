import type { EFTSRedirectButtonProps } from "../types/EFTSRedirectButtonProps";

function EFTSRedirectButton({
  text,
  url,
  onClick,
  variant = "primary",
  ariaLabel,
  showArrow = false,
}: EFTSRedirectButtonProps) {
  return (
    <a
      className={`button-link button-link--${variant}`}
      href={url}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      <span>{text}</span>
      {showArrow && <span className="button-link__arrow" aria-hidden="true">↗</span>}
    </a>
  );
}

export default EFTSRedirectButton;