import Navbar from "../src/components/navbar";
import { render, screen } from "@testing-library/react";

describe("Navbar component", () => {
    it("renders correctly with provided props", () => {
        render(<Navbar 
                home="Home" 
                services="Services" 
                products="Products"
                blog="Blog"
                about="About"
                contacts="Contacts" />);

        var navbarElement = screen.getByRole("navigation");
        expect(navbarElement).toBeInTheDocument();
    })

    it("renders correctly with provided props and last item is button contacts", () => {
        render(<Navbar 
                home="Home" 
                services="Services" 
                products="Products"
                blog="Blog"
                about="About"
                contacts="Contacts" />);

        var navbarElement = screen.getByRole("navigation");
        expect(navbarElement).toBeInTheDocument();
        var contactsButton = screen.getByRole("navigation", { label:'Contacts'});
        screen.debug(contactsButton);
        expect(contactsButton).toBeInTheDocument();
    })
});