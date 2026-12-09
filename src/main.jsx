import React from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { I18nProvider } from './i18n/I18nContext.jsx';
import './index.css';

function guardCopy() {
  let ja = false;
  try {
    ja = localStorage.getItem('ahahust_locale') === 'ja';
  } catch {
    ja = false;
  }
  return ja
    ? {
        title: 'AHaHustの表示で問題が起きました',
        body: 'この端末のデータがずれている可能性があります。リセットするとサンプルのノートに戻ります。',
        reset: 'サンプルデータに戻す',
      }
    : {
        title: 'AHaHust gặp lỗi khi hiển thị',
        body: 'Dữ liệu trên máy có thể đang lệch. Đặt lại sẽ khôi phục sổ tay mẫu.',
        reset: 'Đặt lại dữ liệu mẫu',
      };
}

class Guard extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      const copy = guardCopy();
      return (
        <main className="min-h-dvh bg-[#FFF6F3] p-6 text-[#1C1214]">
          <h1 className="text-2xl font-semibold">{copy.title}</h1>
          <p className="mt-2 max-w-lg leading-relaxed">{copy.body}</p>
          <button
            type="button"
            className="mt-4 min-h-[44px] rounded-2xl bg-[#C8102E] px-4 font-semibold text-white"
            onClick={() => {
              localStorage.removeItem('hust_aha_phase2_state');
              window.location.reload();
            }}
          >
            {copy.reset}
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Guard>
      <I18nProvider>
        <AuthProvider>
          <AppProvider>
            <App />
          </AppProvider>
        </AuthProvider>
      </I18nProvider>
    </Guard>
  </React.StrictMode>,
);
