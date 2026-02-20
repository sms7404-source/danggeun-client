import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <span className="text-4xl mb-3">😵</span>
          <h2 className="text-lg font-bold text-gray-900 mb-1">문제가 발생했어요</h2>
          <p className="text-sm text-gray-500 mb-4">잠시 후 다시 시도해주세요.</p>
          <button
            onClick={this.handleRetry}
            className="px-5 py-2.5 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600"
          >
            다시 시도
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
