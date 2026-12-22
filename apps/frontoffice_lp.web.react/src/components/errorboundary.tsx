import React from "react";

class ErrorBoundary extends React.Component<any, { hasError: boolean }> {
    constructor(props: any) {
        super(props);
        this.state = { hasError: false };
    }

   static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        return this.state.hasError ? 
            <div role="alert">
                <h1>Something went wrong.</h1>
                <p>Please try again later.</p>
            </div>
         :
            this.props.children;
    }

};

export default ErrorBoundary;