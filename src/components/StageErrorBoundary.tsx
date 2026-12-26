import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { AppLanguage } from '../types/project';

interface Props {
  language: AppLanguage;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class StageErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled gracefully in UI fallback
  }

  render() {
    if (this.state.hasError) {
      const isKm = this.props.language === 'km';
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            padding: 20,
            textAlign: 'center',
            color: 'var(--text-secondary)',
          }}
        >
          <strong style={{ color: 'var(--text-primary)' }}>
            {isKm ? 'មិនអាចផ្ទុកឆាក 3D បានទេ' : 'Unable to load 3D Stage'}
          </strong>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => this.setState({ hasError: false })}
          >
            {isKm ? 'សាកល្បងម្តងទៀត' : 'Try Again'}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
