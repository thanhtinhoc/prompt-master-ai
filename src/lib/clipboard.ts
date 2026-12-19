/**
 * Sao chép văn bản: thử Clipboard API → phương án dự phòng execCommand.
 * Trả về false nếu trình duyệt chặn cả hai (giao diện sẽ hiển thị hộp
 * văn bản để người dùng tự chọn và sao chép).
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* thử phương án dự phòng */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Mở trang chính thức của nền tảng trong tab mới.
 * KHÔNG đưa nội dung prompt vào URL (tránh lộ dữ liệu nhạy cảm).
 * Trả về false nếu cửa sổ bật lên bị chặn.
 */
export function openPlatform(url: string): boolean {
  if (!url) return false;
  const safe = /^https:\/\//i.test(url) ? url : '';
  if (!safe) return false;
  // Bản cài trên máy tính: mở bằng trình duyệt mặc định của hệ điều hành
  const desk = (window as unknown as { pmDesktop?: { openExternal: (u: string) => void } }).pmDesktop;
  if (desk) {
    desk.openExternal(safe);
    return true;
  }
  // Không dùng cờ "noopener" vì khi đó window.open luôn trả về null và không
  // phát hiện được việc bị chặn; thay vào đó cắt liên kết opener thủ công.
  const w = window.open(safe, '_blank');
  if (!w) return false;
  try {
    w.opener = null;
  } catch {
    /* bỏ qua */
  }
  return true;
}
