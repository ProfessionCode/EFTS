import { render, screen } from "@testing-library/react";
import App from "../src/App";

describe("home page", () => {
  it("announces that contact is unavailable and does not render a nonfunctional form", () => {
    render(<App />);

    expect(screen.getByRole("status")).toHaveTextContent(/contact form coming soon/i);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /contact form not ready yet/i })).toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });

  it("provides a matching target for each primary navigation anchor", () => {
    render(<App />);

    for (const sectionId of ["home", "services", "products", "blog", "about", "contact"]) {
      expect(document.getElementById(sectionId)).toBeInTheDocument();
    }

    expect(screen.getByRole("link", { name: /get a quote/i })).toHaveAttribute("href", "#contact");
  });
});
