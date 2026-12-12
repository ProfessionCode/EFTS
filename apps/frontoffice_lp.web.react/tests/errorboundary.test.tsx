import {render, screen} from "@testing-library/react";
import ErrorBoundary from "../src/components/errorboundary";
import React from "react";

describe("ErrorBoundary", () => {
  it("renders fallback UI when an error is thrown", () => {
        class ThrowError extends React.Component {             
            constructor(props: any) {
                super(props);
                this.state = { hasError: false };
            }
            
            render() {                
                throw new Error("Test error");
                return <div>Normal Component</div>;
            }
        }

        render(
        <ErrorBoundary>
            <ThrowError />
        </ErrorBoundary>
            );
        
        screen.debug();    
        const errorAlert = screen.getByRole("alert");
        expect(errorAlert).toBeInTheDocument();
        expect(errorAlert).toContain(screen.getByText("Please try again later."));
    })
  });