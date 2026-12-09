export interface EFTSRedirectButtonProps {
    text: string;
    url: string;
    ariaLabel?: string;
    onClick?: () => void;
    type?: 'single' | 'extended' | 'extensionOnly';
}
