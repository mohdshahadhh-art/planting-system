import React from 'react';
import { AlertTriangle, RotateCcw, Sprout } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Plant Care App ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetState = () => {
    if (window.confirm('Reset local garden cache and restore initial specimen data?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#faf8f5] dark:bg-[#141816] text-[#242622] dark:text-[#faf8f5] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-white dark:bg-[#18201a] border border-[#e8e4dc] dark:border-[#2a342d] rounded-3xl p-8 shadow-xl text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#2d5a3f]/10 text-[#2d5a3f] dark:text-[#74c69d] flex items-center justify-center mx-auto">
              <Sprout className="w-7 h-7" />
            </div>

            <h2 className="text-2xl font-serif font-bold text-[#1a3324] dark:text-[#faf8f5]">
              Botanical Studio Interrupted
            </h2>

            <p className="text-xs text-[#736c5f] dark:text-[#9ea39a] leading-relaxed">
              An unexpected condition occurred while tending to your plants. Don't worry, your plant records are safely stored.
            </p>

            {this.state.error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-left text-[11px] text-rose-700 dark:text-rose-300 font-mono break-all max-h-24 overflow-y-auto">
                {this.state.error.message || String(this.state.error)}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
              <button
                onClick={this.handleReload}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#2d5a3f] hover:bg-[#234731] text-[#faf8f5] text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Reload Garden
              </button>

              <button
                onClick={this.handleResetState}
                className="w-full sm:w-auto px-4 py-2.5 border border-[#ded8cc] dark:border-[#2a342d] hover:border-rose-500 text-[#736c5f] hover:text-rose-600 text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                Reset Cache
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
