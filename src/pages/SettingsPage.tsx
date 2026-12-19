import { useEffect, useState } from 'react';
import { Database, Download, HardDrive, Monitor, Plug, Settings, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { LEVEL_LABEL } from '../engine/domains';
import { DEFAULT_IMAGE_PLATFORMS, DEFAULT_VIDEO_PLATFORMS, loadPlatformConfig, savePlatformConfig, validatePlatformConfig } from '../engine/platforms';
import { exportJson } from '../lib/exporters';
import { formatDate } from '../lib/text';
import { exportAll, importBackup } from '../store/backup';
import { clearAllData } from '../store/db';
import { reloadSettings, setSettings, useSettings } from '../store/settings';
import type { Level } from '../types';
import { confirmDialog } from '../ui/confirm';
import { FileButton } from '../ui/FileButton';
import { Badge, Button, Card, Field, Grid, Notice, PageHeader, Progress, Select, TextArea, TextInput, Toggle } from '../ui/kit';
import { toast } from '../ui/toast';

function fmtBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

export default function SettingsPage() {
  const s = useSettings();
  const [usage, setUsage] = useState<{ used: number; quota: number } | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [cfgText, setCfgText] = useState(() => JSON.stringify(loadPlatformConfig(), null, 2));
  const [cfgErr, setCfgErr] = useState('');
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [name, setName] = useState(s.customPlatformName);
  const [url, setUrl] = useState(s.customPlatformUrl);
  const refresh = async () => {
    if (navigator.storage?.estimate) {
      const e = await navigator.storage.estimate();
      setUsage({ used: e.usage ?? 0, quota: e.quota ?? 0 });
    }
    if (navigator.storage?.persisted) setPersisted(await navigator.storage.persisted());
  };
  useEffect(() => {
    refresh();
  }, []);
  const backup = async () => {
    exportJson(await exportAll(), `Sao luu Prompt Master AI ${new Date().toISOString().slice(0, 10)}`);
    setSettings({ lastBackupAt: Date.now() });
    toast('Đã xuất bản sao lưu toàn bộ dữ liệu.');
  };
  const restore = async (files: File[]) => {
    if (mode === 'replace' && !(await confirmDialog('Chế độ THAY THẾ sẽ xóa toàn bộ dữ liệu hiện có trước khi khôi phục. Tiếp tục?', { confirmLabel: 'Thay thế dữ liệu' }))) return;
    try {
      const r = await importBackup(await files[0].text(), mode);
      reloadSettings();
      toast(`Đã khôi phục: ${r.projects} dự án, ${r.history} lịch sử, ${r.templates} mẫu, ${r.files} tệp, ${r.kv} bản nháp/kho dữ liệu.`, 'ok', 7000);
      refresh();
    } catch (e) {
      toast((e as Error).message, 'err', 8000);
    }
  };
  const saveCustom = () => {
    if (url && !/^https:\/\/[^\s]+$/i.test(url)) return toast('Địa chỉ phải bắt đầu bằng https://', 'warn');
    setSettings({ customPlatformName: name.trim(), customPlatformUrl: url.trim() });
    toast('Đã lưu nền tảng tùy chỉnh.');
  };
  const saveCfg = () => {
    const v = validatePlatformConfig(cfgText);
    if (!v.ok) return setCfgErr(v.error);
    setCfgErr('');
    savePlatformConfig(v.value);
    toast('Đã lưu cấu hình nền tảng. Tải lại trang tạo ảnh/video để áp dụng.');
  };
  const daysSince = s.lastBackupAt ? Math.floor((Date.now() - s.lastBackupAt) / 86400000) : null;

  return (
    <>
      <PageHeader icon={<Settings size={20} />} title="Cài đặt" description="Mọi cài đặt và dữ liệu lưu trên thiết bị này." />
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Giao diện" icon={<Monitor size={16} />}>
          <Grid>
            <Field label="Chủ đề"><Select value={s.theme} onChange={(theme) => setSettings({ theme })} options={[{ value: 'dark', label: 'Tối (mặc định)' }, { value: 'light', label: 'Sáng' }]} /></Field>
            <Field label="Mức độ câu lệnh mặc định"><Select value={s.defaultLevel} onChange={(defaultLevel) => setSettings({ defaultLevel: defaultLevel as Level })} options={(Object.keys(LEVEL_LABEL) as Level[]).map((k) => ({ value: k, label: LEVEL_LABEL[k] }))} /></Field>
          </Grid>
          <div className="mt-3"><Toggle checked={s.sidebarCollapsed} onChange={(sidebarCollapsed) => setSettings({ sidebarCollapsed })} label="Thu gọn thanh điều hướng" /></div>
        </Card>
        <Card title="Quyền riêng tư" icon={<ShieldCheck size={16} />}>
          <ul className="space-y-1.5 text-sm text-muted">
            <li>• Không dùng API Key, không đăng nhập, không máy chủ AI trả phí.</li>
            <li>• Không thu thập mật khẩu, cookie, token; không điều khiển tài khoản AI của bạn.</li>
            <li>• Câu lệnh không được gửi tự động; nội dung không đưa vào địa chỉ URL.</li>
            <li>• Dữ liệu, tài liệu, ảnh lưu trong IndexedDB/LocalStorage của trình duyệt trên thiết bị này.</li>
          </ul>
        </Card>
        <Card title="Sao lưu và khôi phục" icon={<Database size={16} />}>
          {daysSince === null ? <Notice tone="warn" title="Bạn chưa sao lưu lần nào">Dữ liệu chỉ nằm trong trình duyệt. Xóa dữ liệu duyệt web, dùng chế độ ẩn danh hoặc đổi máy sẽ làm mất dữ liệu.</Notice> : daysSince > 7 ? <Notice tone="warn" title={`Lần sao lưu gần nhất: ${formatDate(s.lastBackupAt!)}`}>Nên sao lưu định kỳ hằng tuần.</Notice> : <Notice tone="ok" title={`Đã sao lưu lúc ${formatDate(s.lastBackupAt!)}`} />}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="primary" icon={<Download size={15} />} onClick={backup}>Xuất sao lưu toàn bộ (JSON)</Button>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <Field label="Khi khôi phục"><Select value={mode} onChange={setMode} options={[{ value: 'merge', label: 'Gộp với dữ liệu hiện có' }, { value: 'replace', label: 'Thay thế toàn bộ' }]} /></Field>
            <FileButton accept=".json,application/json" icon={<Upload size={15} />} onFiles={restore}>Khôi phục từ tệp</FileButton>
          </div>
          <p className="mt-2 text-[11px] text-muted">Bản sao lưu gồm dự án, phiên bản, ảnh tham chiếu, lịch sử, mẫu cá nhân, hồ sơ SKKN, kho tri thức NLS – AI – ATM và cài đặt.</p>
        </Card>
        <Card title="Dung lượng lưu trữ" icon={<HardDrive size={16} />}>
          {usage ? (
            <>
              <div className="mb-1 flex justify-between text-sm"><span>{fmtBytes(usage.used)}</span><span className="text-muted">/ {fmtBytes(usage.quota)}</span></div>
              <Progress value={usage.used} max={usage.quota || 1} tone="primary" />
            </>
          ) : <p className="text-sm text-muted">Trình duyệt không cung cấp thông tin dung lượng.</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {persisted ? <Badge tone="ok">Đã bật lưu trữ bền vững</Badge> : <Badge tone="warn">Trình duyệt có thể tự xóa khi thiếu dung lượng</Badge>}
            {!persisted && navigator.storage?.persist && <Button size="sm" onClick={async () => { const ok = await navigator.storage.persist(); setPersisted(ok); toast(ok ? 'Đã bật lưu trữ bền vững.' : 'Trình duyệt chưa cho phép. Hãy cài ứng dụng (PWA) hoặc dùng thường xuyên rồi thử lại.', ok ? 'ok' : 'warn'); }}>Yêu cầu lưu trữ bền vững</Button>}
          </div>
          <div className="mt-4 border-t border-line pt-3">
            <Button variant="danger" icon={<Trash2 size={14} />} onClick={async () => { if (await confirmDialog('Xóa TOÀN BỘ dữ liệu của ứng dụng trên thiết bị này (dự án, lịch sử, tài liệu, kho tri thức, cài đặt)? Không thể hoàn tác. Hãy xuất sao lưu trước.', { confirmLabel: 'Xóa toàn bộ' })) { await clearAllData(); reloadSettings(); toast('Đã xóa toàn bộ dữ liệu.'); refresh(); } }}>Xóa toàn bộ dữ liệu</Button>
          </div>
        </Card>
        <Card title="Nền tảng AI tùy chỉnh" icon={<Plug size={16} />} subtitle="Thêm nút “Sao chép & mở” cho nền tảng khác">
          <Grid>
            <Field label="Tên hiển thị"><TextInput value={name} onChange={setName} placeholder="Ví dụ: Copilot" /></Field>
            <Field label="Địa chỉ (https://)"><TextInput value={url} onChange={setUrl} placeholder="https://…" /></Field>
          </Grid>
          <Button className="mt-3" onClick={saveCustom}>Lưu</Button>
        </Card>
        <Card title="Cấu hình nền tảng tạo ảnh / video (JSON)" icon={<Plug size={16} />} subtitle="Cập nhật tham số, ghi chú khi nền tảng thay đổi — không cần sửa mã nguồn" collapsible defaultOpen={false}>
          <TextArea rows={14} className="font-mono text-xs" value={cfgText} onChange={setCfgText} spellCheck={false} />
          {cfgErr && <Notice tone="err" className="mt-2">{cfgErr}</Notice>}
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="primary" onClick={saveCfg}>Kiểm tra & lưu</Button>
            <Button onClick={async () => { if (await confirmDialog('Khôi phục cấu hình nền tảng mặc định?', { danger: false })) { savePlatformConfig(null); setCfgText(JSON.stringify({ image: DEFAULT_IMAGE_PLATFORMS, video: DEFAULT_VIDEO_PLATFORMS }, null, 2)); toast('Đã khôi phục mặc định.'); } }}>Khôi phục mặc định</Button>
          </div>
        </Card>
      </div>
    </>
  );
}
