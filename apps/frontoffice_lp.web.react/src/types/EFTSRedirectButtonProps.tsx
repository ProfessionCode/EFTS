export interface EFTSRedirectButtonProps {
    text: string;
    url: string;
    onClick?: () => void;
    type?: 'single' | 'extended' | 'extensionOnly';
}
