import type { MouseEventHandler } from "react";

type TextLinkProps = {
  variant?: "solid" | "split";
  label: string;
  ariaLabel?: string;
};

type IconLinkProps = {
  variant: "icon";
  label?: never;
  ariaLabel: string;
};

export type EFTSRedirectButtonProps = {
  href: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
} & (TextLinkProps | IconLinkProps);
