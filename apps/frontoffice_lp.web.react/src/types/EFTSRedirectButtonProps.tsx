export interface EFTSRedirectButtonProps {
  text: string;
  url: string;
  ariaLabel?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  showArrow?: boolean;
}
