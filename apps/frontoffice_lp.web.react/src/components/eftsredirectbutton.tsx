import type { EFTSRedirectButtonProps } from "../types/EFTSRedirectButtonProps";

function EFTSRedirectButton({ text, url, onClick, type='single' }: EFTSRedirectButtonProps) {
  return (
    <a className="btn btn-efts-contact" href={url} onClick={onClick} type={type}>
      <span className="efts-redirect-text">{text}</span>
    </a>
  );
}

export default EFTSRedirectButton;