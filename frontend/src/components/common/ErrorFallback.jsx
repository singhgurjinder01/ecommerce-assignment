import React from 'react';
import '../../styles/component.css';

const ErrorFallback = ({ error, resetErrorBoundary }) => {
  const handleReload = () => {
    window.location.reload();
  };

  return (
    <div className="error-fallback">
      <div className="error-fallback-content">
        <div className="error-icon">💥</div>
        <h1>Oops! Something went wrong</h1>
        <p className="error-message">
          We're sorry, but something unexpected happened. Please try refreshing the page or contact support if the problem persists.
        </p>
        
        {process.env.NODE_ENV === 'development' && error && (
          <details className="error-details">
            <summary>Error Details (Development Only)</summary>
            <pre className="error-stack">
              {error.message}
              {error.stack && (
                <>
                  <br />
                  <br />
                  Stack trace:
                  <br />
                  {error.stack}
                </>
              )}
            </pre>
          </details>
        )}
        
        <div className="error-actions">
          {resetErrorBoundary && (
            <button onClick={resetErrorBoundary} className="btn btn-primary">
              Try Again
            </button>
          )}
          <button onClick={handleReload} className="btn btn-secondary">
            Reload Page
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorFallback;
