import { describe, expect, it } from 'vitest';
import { detectSchool, detectSubject, fillEmpty, suggestDomain, suggestImage, suggestVideo } from '../src/engine/suggest';
import { EMPTY_IMAGE_SPEC } from '../src/engine/image';
import { EMPTY_VIDEO_SPEC } from '../src/engine/video';
import * as D from '../src/engine/imageData';

describe('Gợi ý tốt nhất – nhận diện', () => {
  it('nhận ra lớp, cấp học và môn', () => {
    expect(detectSchool('Bài "Phân số thập phân" – Toán lớp 5')).toEqual({ grade: 5, level: 'Tiểu học' });
    expect(detectSchool('Ngữ văn lớp 10')).toEqual({ grade: 10, level: 'THPT' });
    expect(detectSchool('Bài học hôm nay')).toEqual({});
    expect(detectSubject('Bài "Phân số thập phân" – Toán lớp 5', 'Tiểu học')).toBe('Toán');
    expect(detectSubject('Tập đọc: Bài thơ Hạt gạo làng ta', 'Tiểu học')).toBe('Tiếng Việt');
    expect(detectSubject('Đọc hiểu văn bản', 'THCS')).toBe('Ngữ văn');
  });
  it('so khớp nguyên từ, không nhầm từ ngắn bên trong từ khác', () => {
    // "ai" nằm trong "bài", "mai" không được hiểu là chủ đề AI/công nghệ
    const g = suggestDomain('poster', 'Poster sự kiện', 'Ngày hội đọc sách sáng mai của bài thơ');
    expect(g.style?.value).not.toBe('Công nghệ');
  });
});

describe('Gợi ý tốt nhất – trang chuyên đề', () => {
  it('giáo dục: điền cấp học, lớp, môn, thời lượng, khung KHBD', () => {
    const g = suggestDomain('education', 'Soạn kế hoạch bài dạy', 'Bài "Phân số thập phân" – Toán lớp 5');
    expect(g.level.value).toBe('Tiểu học');
    expect(g.grade.value).toBe('Lớp 5');
    expect(g.subject.value).toBe('Toán');
    expect(g.duration.value).toBe('1 tiết (35 phút)');
    expect(g.form.value).toBe('Công văn 2345 (Tiểu học)');
    // Không bịa thông tin thực tế
    expect(g.book).toBeUndefined();
    expect(g.objectives).toBeUndefined();
    expect(g.students).toBeUndefined();
  });
  it('văn bản: email gửi phụ huynh', () => {
    const g = suggestDomain('text', 'Viết email', 'Email thông báo họp phụ huynh đầu năm');
    expect(g.audience.value).toBe('Phụ huynh');
    expect(g.purpose.value).toBe('Thông báo');
    expect(g.tone.value).toBe('Trang trọng');
    expect(g.length.value).toMatch(/150/);
    expect(g.keyPoints).toBeUndefined();
  });
  it('hành chính: không gợi ý cơ quan, căn cứ, người ký', () => {
    expect(suggestDomain('admin', 'Soạn kế hoạch', 'Kế hoạch tổ chức Hội khỏe Phù Đổng')).toEqual({});
  });
  it('lập trình: Excel → Python + pandas', () => {
    const g = suggestDomain('code', 'Viết chức năng mới', 'Đọc file Excel điểm học sinh, tính trung bình');
    expect(g.language.value).toBe('Python');
    expect(g.framework.value).toMatch(/pandas/);
  });
  it('poster thiếu nhi', () => {
    const g = suggestDomain('poster', 'Poster sự kiện', 'Poster Vui Tết Trung thu cho học sinh tiểu học');
    expect(g.style.value).toBe('Thiếu nhi vui nhộn');
    expect(g.tool.value).toBe('Canva');
    expect(g.headline.value).toBe('VUI TẾT TRUNG THU CHO HỌC SINH TIỂU HỌC');
  });
  it('trống nội dung thì vẫn an toàn', () => {
    expect(() => suggestDomain('research', 'Tổng quan tài liệu', '')).not.toThrow();
  });
});

describe('Gợi ý tốt nhất – ảnh và video', () => {
  const options = new Map<string, string[]>([
    ['style', D.IMAGE_STYLES.map((x) => x.vi)], ['composition', D.COMPOSITIONS.map((x) => x.vi)], ['angle', D.ANGLES.map((x) => x.vi)],
    ['distance', D.DISTANCES.map((x) => x.vi)], ['lens', D.LENSES.map((x) => x.vi)], ['focal', D.FOCALS], ['aperture', D.APERTURES],
    ['dof', D.DOFS.map((x) => x.vi)], ['light', D.LIGHTS.map((x) => x.vi)], ['color', D.COLORS.map((x) => x.vi)], ['mood', D.MOODS.map((x) => x.vi)],
    ['realism', D.REALISM.map((x) => x.vi)], ['resolution', D.RESOLUTIONS.map((x) => x.vi)], ['aspect', D.ASPECTS], ['time', D.TIMES.map((x) => x.vi)],
    ['expression', D.EXPRESSIONS.map((x) => x.vi)],
  ]);
  const subjects = ['Một cô giáo trẻ đang giảng bài', 'Phong cảnh ruộng bậc thang Mù Cang Chải', 'Chai nước mắm sản phẩm', 'Minh họa sách thiếu nhi chú thỏ', 'Sơ đồ cấu tạo tế bào thực vật', 'Một chiếc xe đạp cũ'];
  it('mọi giá trị gợi ý đều là lựa chọn có trong danh sách (để dịch đúng sang tiếng Anh)', () => {
    for (const subject of subjects) {
      const g = suggestImage({ ...EMPTY_IMAGE_SPEC, subject });
      expect(Object.keys(g).length).toBeGreaterThan(5);
      for (const [k, v] of Object.entries(g)) if (options.has(k)) expect(options.get(k), `${subject} / ${k}`).toContain(v!.value);
    }
  });
  it('phân loại đúng kiểu ảnh', () => {
    expect(suggestImage({ ...EMPTY_IMAGE_SPEC, subject: 'Phong cảnh ruộng bậc thang' }).aspect?.value).toBe('16:9');
    expect(suggestImage({ ...EMPTY_IMAGE_SPEC, subject: 'Chân dung cô giáo' }).focal?.value).toBe('85mm');
    expect(suggestImage({ ...EMPTY_IMAGE_SPEC, subject: 'Chai nước mắm sản phẩm' }).light?.value).toBe('Đèn studio 3 điểm');
    expect(suggestImage({ ...EMPTY_IMAGE_SPEC, subject: '' })).toEqual({});
  });
  it('giữ dấu khi so khớp: "Mù Cang Chải" không bị hiểu là "chai" (sản phẩm)', () => {
    const g = suggestImage({ ...EMPTY_IMAGE_SPEC, subject: 'Phong cảnh ruộng bậc thang Mù Cang Chải mùa lúa chín' });
    expect(g.style?.value).toBe('Ảnh chụp chân thực');
    expect(g.focal?.value).toBe('24mm');
  });
  it('người dùng gõ không dấu vẫn nhận ra', () => {
    const g = suggestDomain('education', 'Soạn kế hoạch bài dạy', 'Bai phan so thap phan toan lop 5');
    expect(g.subject.value).toBe('Toán');
    expect(g.level.value).toBe('Tiểu học');
  });
  it('không ghi đè lựa chọn của người dùng', () => {
    const spec = { ...EMPTY_IMAGE_SPEC, subject: 'Chân dung cô giáo', light: 'Ngược sáng', style: 'Chân dung studio' };
    const g = suggestImage(spec);
    expect(g.style).toBeUndefined();
    const merged = fillEmpty(spec, g);
    expect(merged.light).toBe('Ngược sáng');
    expect(merged.focal).toBe('85mm');
    expect(merged.aspect).toBe('1:1');
  });
  it('video TikTok: tỉ lệ 9:16, nhịp nhanh; không gợi ý giọng khi không có lời thoại', () => {
    const g = suggestVideo({ ...EMPTY_VIDEO_SPEC, type: 'Video TikTok / Shorts / Reels', idea: 'Giới thiệu ngày hội STEM' });
    expect(g.aspect?.value).toBe('9:16');
    expect(g.pacing?.value).toBe('Nhanh, dồn dập');
    expect(D.CAMERA_MOVES.map((x) => x.vi)).toContain(g.cameraMove!.value);
    expect(g.voice).toBeUndefined();
    const g2 = suggestVideo({ ...EMPTY_VIDEO_SPEC, idea: 'Cô giáo chào lớp', dialogue: 'Chào các em!' });
    expect(g2.voice).toBeDefined();
  });
  it('ảnh → video: không đổi phong cách ảnh gốc', () => {
    expect(suggestVideo({ ...EMPTY_VIDEO_SPEC, type: 'Image to Video', firstFrame: 'Chân dung cô giáo' }).style).toBeUndefined();
  });
});
