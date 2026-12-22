import { fireEvent, render, screen } from "@testing-library/react";
import EFTSRedirectButton from "../src/components/eftsredirectbutton";

describe("EFTSRedirectButton", () => {
  it("renders a split link as one interactive destination with a decorative arrow", () => {
    const onClick = vi.fn();
    render(
      <EFTSRedirectButton
        label="Know more"
        href="#services"
        variant="split"
        onClick={onClick}
      />,
    );

    const link = screen.getByRole("link", { name: "Know more" });
    expect(link).toHaveAttribute("href", "#services");
    expect(link).toHaveClass("button-link--split");
    expect(link.querySelector('[aria-hidden="true"] svg')).toBeInTheDocument();

    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("gives the icon-only link its accessible name", () => {
    render(
      <EFTSRedirectButton
        href="#contact"
        variant="icon"
        ariaLabel="Contact us about products"
      />,
    );

    const link = screen.getByRole("link", { name: "Contact us about products" });
    expect(link).toHaveAttribute("href", "#contact");
    expect(link).toHaveClass("button-link--icon");
    expect(link.querySelector('[aria-hidden="true"] svg')).toBeInTheDocument();
  });
});
