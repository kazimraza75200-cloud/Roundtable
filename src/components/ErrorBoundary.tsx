import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application Error:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while loading this section.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          if (parsed.error.includes('Quota exceeded')) {
            friendly =
              'Daily database usage limit reached. Please try again after midnight Pacific time.';
          } else if (parsed.error.includes('Missing or insufficient permissions')) {
            friendly =
              'Access was denied for this action. Please sign in with an authorized account and try again.';
          }
        }
      } catch {
        // Non-JSON error message; keep default friendly copy
      }

      return (
        <div className="min-h-screen bg-[#0B2A1E] text-[#F4F1EA] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0F3526] border border-[#C6A664]/30 p-8 text-center">
            <h1 className="font-display text-3xl font-semibold text-[#F4F1EA] mb-3">
              Unable to Complete Request
            </h1>
            <p className="text-sm text-[#B9C5BC] leading-relaxed mb-6">{friendly}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-5 py-2.5 text-sm font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
