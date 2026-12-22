import { useState, type ReactNode } from "react";
import EFTSRedirectButton from "./eftsredirectbutton";

interface NavbarProps {
  home: string;
  services: string;
  products: string;
  blog: string;
  about: string;
  contacts: string;
  navigationLabel: string;
  brandLabel: string;
  menuOpenLabel: string;
  menuCloseLabel: string;
  children?: ReactNode;
}

const Navbar = ({
  home,
  services,
  products,
  blog,
  about,
  contacts,
  navigationLabel,
  brandLabel,
  menuOpenLabel,
  menuCloseLabel,
  children,
}: NavbarProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "#home", label: home },
    { href: "#services", label: services },
    { href: "#products", label: products },
    { href: "#blog", label: blog },
    { href: "#about", label: about },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="site-brand" href="#home" aria-label={brandLabel} onClick={closeMenu}>
          <img src="/efts_main_logo_noir.svg" alt="Establishment Fokam Tamko Stephane logo" width="220" height="65" />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-controls="site-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? menuCloseLabel : menuOpenLabel}
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span className="menu-toggle__lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
        <nav
          className={`site-nav${menuOpen ? " site-nav--open" : ""}`}
          id="site-navigation"
          aria-label={navigationLabel}
        >
          <ul className="site-nav__list">
            {links.map(({ href, label }) => (
              <li key={href}>
                <a className="site-nav__link" href={href} onClick={closeMenu}>
                  {label}
                </a>
              </li>
            ))}
            <li>
              <EFTSRedirectButton
                text={contacts}
                url="#contact"
                onClick={closeMenu}
                variant="primary"
              />
            </li>
            {children && <li className="site-nav__locale">{children}</li>}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;