import React from 'react';
import './App.css';

// Error boundary to catch rendering errors
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 40, color: 'red', fontFamily: 'monospace' }}>
          <h1>Render Error</h1>
          <pre>{this.state.error.message}</pre>
          <pre>{this.state.error.stack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// Lazy load the full layout
const AppLayout = React.lazy(() =>
  import('./components/layout/AppLayout').then(mod => ({ default: mod.AppLayout }))
);

function App() {
  return (
    <ErrorBoundary>
      <React.Suspense fallback={<div style={{ padding: 40, fontSize: 18 }}>Loading Circuit Simulator...</div>}>
        <AppLayout />
      </React.Suspense>
    </ErrorBoundary>
  );
}

export default App;
