import { Component } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PageLoadError } from '../utils/lazyPage';

class PageLoadFallback extends Component {
  state = { error: null, locationKey: this.props.locationKey };

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps({ locationKey }, state) {
    return locationKey === state.locationKey ? null : { error: null, locationKey };
  }

  componentDidCatch(error) {
    error.reset?.();
  }

  retry = () => {
    this.state.error.reset?.(true);
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (!(error instanceof PageLoadError)) throw error;

    return (
      <main className="mx-auto max-w-xl px-4 py-8 text-tsure-on-primary">
        <p role="alert">ページを読み込めませんでした。通信の状態を確かめて、もう一度お試しください。</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className="min-h-touch rounded-lg bg-tsure-accent px-4 text-tsure-primary" onClick={this.retry}>
            もう一度読み込む
          </button>
          <button type="button" className="min-h-touch rounded-lg border px-4" onClick={this.props.goBack}>
            前の画面に戻る
          </button>
        </div>
      </main>
    );
  }
}

export default function PageLoadBoundary({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <PageLoadFallback
      locationKey={location.key}
      goBack={() => window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true })}
    >
      {children}
    </PageLoadFallback>
  );
}
