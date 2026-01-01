import { ErrorBoundary as ReactErrorBoundary } from "react-error-boundary";

const ErrorBoundary = ({ children, fallback }) => {
  const Fallback = () => fallback || <p>Something went wrong.</p>;

  return (
    <ReactErrorBoundary
      FallbackComponent={Fallback}
      onError={(error, info) => console.error("Unexpected error", error, info)}
    >
      {children}
    </ReactErrorBoundary>
  );
};

export default ErrorBoundary;
