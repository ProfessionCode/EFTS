import Navbar from "../src/components/navbar";
import { fireEvent, render, screen } from "@testing-library/react";

const props = {
  home: "Home",
  services: "Services",
  products: "Products",
  blog: "Blog",
  about: "About",
  contacts: "Contacts",
  navigationLabel: "Main navigation",
  brandLabel: "Fokam Tamko Stephane home",
  menuOpenLabel: "Open navigation menu",
  menuCloseLabel: "Close navigation menu",
};

describe("Navbar component", () => {
  it("uses accessible anchor links for each homepage section", () => {
    render(<Navbar {...props} />);

    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "#home");
    expect(screen.getByRole("link", { name: "Services" })).toHaveAttribute("href", "#services");
    expect(screen.getByRole("link", { name: "Products" })).toHaveAttribute("href", "#products");
    expect(screen.getByRole("link", { name: "Blog" })).toHaveAttribute("href", "#blog");
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "#about");
    expect(screen.getByRole("link", { name: "Contacts" })).toHaveAttribute("href", "#contact");
  });

  it("exposes and updates the responsive menu state", () => {
    render(<Navbar {...props} />);

    const menuButton = screen.getByRole("button", { name: "Open navigation menu" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(menuButton);
    expect(screen.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("link", { name: "Services" }));
    expect(screen.getByRole("button", { name: "Open navigation menu" })).toHaveAttribute("aria-expanded", "false");
  });
});