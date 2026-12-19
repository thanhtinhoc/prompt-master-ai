import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error('Lỗi giao diện:', error);
  }
  render() {
    if (this.state.error)
      return (
        <div className="rounded-xl border border-err/40 bg-err/10 p-5 text-sm">
          <div className="font-semibold text-err">Đã xảy ra lỗi khi hiển thị trang này.</div>
          <p className="mt-1 text-muted">Dữ liệu của bạn vẫn được lưu trên thiết bị. Hãy tải lại trang; nếu lỗi lặp lại, xuất bản sao lưu trong Cài đặt.</p>
          <pre className="mt-3 overflow-auto rounded bg-panel p-2 text-xs text-muted">{this.state.error.message}</pre>
          <button type="button" className="mt-3 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-fg" onClick={() => location.reload()}>Tải lại trang</button>
        </div>
      );
    return this.props.children;
  }
}
