import { useEffect, useState } from 'react';
import { ArrowRight, Cpu, Globe2, KeyRound, ShieldCheck, Sparkles, WifiOff } from 'lucide-react';
import { ROUTE_MAP } from '../routes';
import { navigate } from '../lib/router';
import { listHistory, listProjects } from '../store/db';
import { useSettings } from '../store/settings';
import { Button, Card, Notice } from '../ui/kit';

const QUICK = ['smart', 'skkn', 'nls', 'education', 'admin', 'image', 'video', 'storyboard', 'characters', 'library', 'analyze', 'upgrade'];

export default function Home() {
  const s = useSettings();
  const [stats, setStats] = useState({ history: 0, fav: 0, projects: 0 });
  useEffect(() => {
    Promise.all([listHistory(), listProjects()]).then(([h, p]) => setStats({ history: h.length, fav: h.filter((x) => x.favorite).length, projects: p.length })).catch(() => {});
  }, []);
  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-2xl border border-line bg-panel p-6 lg:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-primary/25 to-accent/20 blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary"><Sparkles size={12} /> PROMPT MASTER AI • Phiên bản 1.0</div>
          <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Trợ lý kiến tạo câu lệnh AI chuyên nghiệp</h1>
          <p className="mt-2 text-sm text-muted lg:text-base">Biến ý tưởng thô thành câu lệnh có cấu trúc chuyên gia cho ChatGPT, Claude, Gemini và các nền tảng tạo ảnh, video. Mọi xử lý diễn ra ngay trên thiết bị của bạn.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="accent" icon={<Sparkles size={15} />} onClick={() => navigate('smart')}>Tạo Prompt thông minh</Button>
            <Button onClick={() => navigate('guide')}>Xem hướng dẫn</Button>
          </div>
        </div>
        <div className="relative mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [KeyRound, 'Không cần API Key', 'Không mua API, không đăng nhập'],
            [Cpu, 'Xử lý cục bộ', 'Quy tắc và mẫu chạy trên thiết bị'],
            [WifiOff, 'Hoạt động ngoại tuyến', 'Cài như ứng dụng (PWA)'],
            [ShieldCheck, 'Dữ liệu của bạn', 'Không gửi tự động, không thu thập'],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Cpu;
            return (
              <div key={t as string} className="flex items-start gap-2.5 rounded-xl border border-line bg-panel2/60 p-3">
                <I size={18} className="mt-0.5 text-primary" />
                <div><div className="text-sm font-medium">{t as string}</div><div className="text-xs text-muted">{d as string}</div></div>
              </div>
            );
          })}
        </div>
      </section>
      {!s.lastBackupAt && (stats.history > 0 || stats.projects > 0) && (
        <Notice tone="warn" title="Hãy sao lưu dữ liệu">Dữ liệu chỉ lưu trong trình duyệt này. Vào Cài đặt → “Xuất sao lưu toàn bộ” để tránh mất dữ liệu.</Notice>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK.map((id) => {
          const r = ROUTE_MAP.get(id)!;
          return (
            <button key={id} type="button" onClick={() => navigate(id)} className="group flex items-start gap-3 rounded-xl border border-line bg-panel p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/60">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 text-primary"><r.icon size={19} /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{r.label}</span><span className="block text-xs text-muted">{r.desc}</span></span>
              <ArrowRight size={15} className="mt-1 text-muted transition group-hover:translate-x-0.5 group-hover:text-primary" />
            </button>
          );
        })}
      </div>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card title="Quy trình làm việc">
          <ol className="grid gap-3 sm:grid-cols-2">
            {[
              ['Nhập ý tưởng', 'Viết tự nhiên bằng tiếng Việt, càng cụ thể càng tốt.'],
              ['Phân tích cục bộ', 'Nhận diện lĩnh vực, chuẩn hóa, kiểm tra thiếu thông tin và mâu thuẫn.'],
              ['Chọn loại câu lệnh', 'A. Dùng ngay (tạo cục bộ) hoặc B. Nhờ AI tối ưu (bạn tự gửi).'],
              ['Sao chép & dán', 'Mở nền tảng AI bạn chọn, dán (Ctrl + V), rồi dán kết quả về để lưu.'],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">{i + 1}</span><span><span className="block text-sm font-medium">{t}</span><span className="text-xs text-muted">{d}</span></span></li>
            ))}
          </ol>
        </Card>
        <Card title="Dữ liệu của bạn">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[['Lịch sử', stats.history, 'history'], ['Yêu thích', stats.fav, 'favorites'], ['Dự án', stats.projects, 'projects']].map(([l, n, r]) => (
              <button key={l as string} type="button" onClick={() => navigate(r as string)} className="rounded-lg bg-panel2 p-3 hover:ring-1 hover:ring-primary/40"><div className="text-xl font-semibold tabular-nums">{n as number}</div><div className="text-[11px] text-muted">{l as string}</div></button>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted"><Globe2 size={12} /> Ứng dụng chỉ mở trang chính thức của nền tảng AI; bạn tự quyết định gửi gì.</p>
        </Card>
      </div>
    </div>
  );
}
