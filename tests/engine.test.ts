import { describe, expect, it } from 'vitest';
import { classify, extract } from '../src/engine/classify';
import { buildPrompt, findMissing } from '../src/engine/builder';
import { detectConflicts } from '../src/engine/conflicts';
import { buildMetaPrompt, buildCritiqueMetaPrompt } from '../src/engine/meta';
import { scorePrompt } from '../src/engine/scorer';
import { upgradePrompt, parseSections } from '../src/engine/upgrade';
import { buildImagePrompt, EMPTY_IMAGE_SPEC } from '../src/engine/image';
import { buildVideoPrompt, EMPTY_VIDEO_SPEC } from '../src/engine/video';
import { DEFAULT_IMAGE_PLATFORMS, DEFAULT_VIDEO_PLATFORMS, validatePlatformConfig } from '../src/engine/platforms';
import { IMAGE_STYLES } from '../src/engine/imageData';
import { dedupeLines, fuzzyIncludes, normalize } from '../src/lib/text';

const P = (id: string) => DEFAULT_IMAGE_PLATFORMS.find((p) => p.id === id)!;
const V = (id: string) => DEFAULT_VIDEO_PLATFORMS.find((p) => p.id === id)!;

describe('Tiện ích tiếng Việt', () => {
  it('bỏ dấu và tìm kiếm không dấu', () => {
    expect(normalize('Đường Phố HÀ NỘI')).toBe('duong pho ha noi');
    expect(fuzzyIncludes('Soạn công văn hành chính', 'cong van')).toBe(true);
    expect(fuzzyIncludes('Soạn công văn hành chính', 'ke hoach')).toBe(false);
  });
  it('loại bỏ dòng trùng lặp', () => {
    const r = dedupeLines(['- Không bịa số liệu.', 'Không bịa số liệu', 'Khác']);
    expect(r.lines).toHaveLength(2);
    expect(r.removed).toBe(1);
  });
});

describe('Phân loại lĩnh vực', () => {
  it.each([
    ['Soạn công văn gửi các trường về việc báo cáo chuyển đổi số', 'admin'],
    ['soan cong van gui cac truong ve bao cao', 'admin'],
    ['Soạn kế hoạch bài dạy môn Hóa học lớp 10 bài tốc độ phản ứng', 'education'],
    ['Viết hàm Python đọc file Excel và tính tổng', 'code'],
    ['Tạo ảnh chân dung cô gái mặc áo dài phong cách điện ảnh', 'image'],
    ['Làm video TikTok 30 giây giới thiệu quán cà phê', 'video'],
    ['Thiết kế poster ngày hội STEM khổ A3', 'design'],
    ['Viết đề cương nghiên cứu sáng kiến kinh nghiệm', 'research'],
    ['Công thức Excel tra cứu điểm học sinh bằng XLOOKUP', 'office'],
    ['Chuyển ảnh chân dung thành video', 'image_to_video'],
  ])('"%s" → %s', (idea, domain) => {
    expect(classify(idea).domain).toBe(domain);
  });
  it('không nhầm "anh" (người) với "ảnh"', () => {
    expect(classify('Viết thư cảm ơn anh trai').domain).not.toBe('image');
  });
  it('ý tưởng không rõ → general', () => {
    expect(classify('xin chào').domain).toBe('general');
  });
  it('trích xuất thông tin', () => {
    const e = extract('Làm video TikTok 30 giây cho học sinh lớp 10, viết 500 từ');
    expect(e.grade).toBe('Lớp 10');
    expect(e.aspectRatio).toBe('9:16');
    expect(e.duration).toMatch(/30 giây/);
    expect(e.length).toMatch(/500 từ/);
  });
});

describe('Xây dựng Prompt dùng ngay', () => {
  it('tạo prompt từ ý tưởng ngắn với đủ thành phần theo cấp độ chuyên gia', () => {
    const r = buildPrompt({ idea: 'Viết bài giới thiệu câu lạc bộ STEM của trường', level: 'expert', styles: ['persuasive'] });
    expect(r.prompt).toContain('## VAI TRÒ');
    expect(r.prompt).toContain('## NHIỆM VỤ');
    expect(r.prompt).toContain('## TỰ RÀ SOÁT');
    expect(r.prompt).toContain('## KHI THIẾU THÔNG TIN');
    expect(r.prompt).toMatch(/thuyết phục/i);
  });
  it('cấp cơ bản ngắn hơn, không kéo dài máy móc', () => {
    const basic = buildPrompt({ idea: 'Tóm tắt bài báo khoa học', level: 'basic', styles: [] });
    const expert = buildPrompt({ idea: 'Tóm tắt bài báo khoa học', level: 'expert', styles: [] });
    expect(basic.prompt.length).toBeLessThan(expert.prompt.length);
    expect(basic.prompt).not.toContain('PHƯƠNG PHÁP THỰC HIỆN');
  });
  it('prompt hành chính có ràng buộc chống bịa căn cứ & phát hiện thiếu thông tin', () => {
    const r = buildPrompt({ idea: 'Soạn công văn đôn đốc nộp báo cáo', level: 'advanced', styles: ['administrative'], extraConstraints: ['Không tự tạo căn cứ pháp lý.'] });
    expect(r.classification.domain).toBe('admin');
    expect(r.prompt).toMatch(/Nghị định 30\/2020/);
    expect(r.prompt).toMatch(/Không tự tạo căn cứ pháp lý/);
    expect(r.missing.map((m) => m.key)).toContain('issuer');
  });
  it('loại bỏ ràng buộc trùng lặp', () => {
    const r = buildPrompt({ idea: 'Viết báo cáo', level: 'advanced', styles: [], extraConstraints: ['Không bịa số liệu.', 'không bịa số liệu'] });
    expect(r.removedDuplicates).toBeGreaterThanOrEqual(1);
    expect(r.prompt.match(/bịa số liệu/gi)?.length).toBe(1);
  });
  it('phần người dùng nhập luôn được giữ', () => {
    const r = buildPrompt({ idea: 'Tạo ảnh mèo', domain: 'image', level: 'basic', styles: [], fields: { audience: 'Trẻ em mầm non' } });
    expect(r.prompt).toContain('Trẻ em mầm non');
  });
  it('findMissing nhận ra thông tin đã có', () => {
    expect(findMissing('education', 'Giáo án Hóa học lớp 10 bài Nguyên tử 2 tiết').length).toBe(0);
  });
});

describe('Phát hiện mâu thuẫn', () => {
  it('ngắn gọn vs chi tiết', () => {
    expect(detectConflicts('Viết ngắn gọn nhưng thật chi tiết').map((c) => c.id)).toContain('short-vs-detailed');
  });
  it('ban đêm vs nắng gắt; 9:16 vs 16:9', () => {
    const ids = detectConflicts('Cảnh ban đêm, nắng gắt, video TikTok tỉ lệ 16:9').map((c) => c.id);
    expect(ids).toContain('night-vs-sun');
    expect(ids).toContain('vertical-vs-horizontal');
  });
  it('mâu thuẫn tùy chọn', () => {
    expect(detectConflicts('abc', ['concise', 'detailed']).length).toBe(1);
  });
  it('không báo nhầm khi không có mâu thuẫn', () => {
    expect(detectConflicts('Soạn công văn ngắn gọn, văn phong hành chính')).toHaveLength(0);
  });
});

describe('Meta-Prompt', () => {
  it('bao gồm 10 bước, ý tưởng gốc và tùy chọn đầu ra', () => {
    const local = buildPrompt({ idea: 'Làm video TikTok 30 giây', level: 'advanced', styles: [] });
    const m = buildMetaPrompt('Làm video TikTok 30 giây', local, { modes: ['three_variants', 'bilingual', 'execute'], askQuestions: true, targetAI: 'ChatGPT' });
    for (let i = 1; i <= 10; i++) expect(m).toContain(`${i}. `);
    expect(m).toContain('Làm video TikTok 30 giây');
    expect(m).toMatch(/3 phương án/);
    expect(m).toMatch(/tiếng Anh/);
    expect(m).toMatch(/THỰC HIỆN LUÔN/);
    expect(m).toMatch(/phân tích sơ bộ/i);
  });
  it('meta phản biện', () => {
    expect(buildCritiqueMetaPrompt('abc', 40)).toContain('40/100');
  });
});

describe('Chấm điểm prompt (quy tắc cục bộ)', () => {
  it('prompt có cấu trúc đạt điểm cao hơn prompt sơ sài', () => {
    const good = buildPrompt({ idea: 'Soạn kế hoạch tổ chức hội thi giáo viên dạy giỏi nhằm nâng cao chất lượng', level: 'expert', styles: [] }).prompt;
    expect(scorePrompt(good).total).toBeGreaterThan(scorePrompt('viết kế hoạch').total + 30);
  });
  it('không cộng điểm chỉ vì dài', () => {
    const long = 'viết kế hoạch hay '.repeat(400);
    expect(scorePrompt(long).total).toBeLessThan(40);
  });
  it('tổng điểm tối đa 100, có ghi chú quy tắc cục bộ', () => {
    const s = scorePrompt('Bạn là chuyên gia. Mục tiêu: abc');
    expect(s.criteria.reduce((a, c) => a + c.max, 0)).toBe(100);
    expect(s.notes[0]).toMatch(/quy tắc cục bộ/);
  });
  it('nhận dạng hồ sơ ảnh/video', () => {
    expect(scorePrompt('Negative prompt: blur. --ar 16:9, ống kính 85mm, bokeh').profile).toBe('image');
    expect(scorePrompt('Phân cảnh 1, chuyển động camera dolly, lời thoại, thời lượng 8 giây').profile).toBe('video');
  });
});

describe('Nâng cấp prompt', () => {
  it('giữ nội dung gốc, bổ sung các phần còn thiếu', () => {
    const { result, addedSections } = upgradePrompt('Viết bài giới thiệu sản phẩm mật ong rừng', 'expert', []);
    expect(result.prompt).toContain('mật ong rừng');
    expect(addedSections.length).toBeGreaterThan(3);
  });
  it('nhận diện đề mục có sẵn', () => {
    const s = parseSections('## Vai trò\nBạn là giáo viên\n## Nhiệm vụ\nSoạn đề\n## Định dạng\nBảng');
    expect(s.role).toContain('giáo viên');
    expect(s.output).toContain('Bảng');
  });
});

describe('Prompt hình ảnh theo nền tảng', () => {
  const spec = { ...EMPTY_IMAGE_SPEC, subject: 'cô giáo trẻ', style: 'Ảnh chụp chân thực', angle: 'Ngang tầm mắt', light: 'Giờ vàng', aspect: '16:9', seed: '1234' };
  it('có ít nhất 30 phong cách', () => expect(IMAGE_STYLES.length).toBeGreaterThanOrEqual(30));
  it('Midjourney dùng --ar, --no, --seed', () => {
    const o = buildImagePrompt(spec, P('midjourney'), { mode: 'create', lang: 'vi' });
    expect(o.full).toContain('--ar 16:9');
    expect(o.full).toContain('--no');
    expect(o.full).toContain('--seed 1234');
    expect(o.full).toContain('photorealistic photography');
  });
  it('Stable Diffusion có Negative prompt riêng và gợi ý kích thước', () => {
    const o = buildImagePrompt(spec, P('stable_diffusion'), { mode: 'create', lang: 'vi' });
    expect(o.negative).not.toBe('');
    expect(o.notes.join(' ')).toContain('1344x768');
  });
  it('FLUX bỏ negative và cảnh báo', () => {
    const o = buildImagePrompt(spec, P('flux'), { mode: 'create', lang: 'vi' });
    expect(o.full).not.toMatch(/Negative|Avoid/);
    expect(o.notes.join(' ')).toMatch(/không hỗ trợ Negative/);
  });
  it('ChatGPT Images tiếng Việt tự nhiên, negative thành câu', () => {
    const o = buildImagePrompt(spec, P('chatgpt_images'), { mode: 'create', lang: 'vi' });
    expect(o.full).toMatch(/^Tạo một bức ảnh/);
    expect(o.full).toContain('Tránh:');
  });
  it('chế độ chỉnh sửa giữ nguyên / thay đổi', () => {
    const o = buildImagePrompt({ ...spec, keep: 'khuôn mặt', change: 'đổi nền' }, P('gemini'), { mode: 'edit', lang: 'vi' });
    expect(o.full).toContain('GIỮ NGUYÊN TUYỆT ĐỐI: khuôn mặt');
  });
});

describe('Prompt video', () => {
  it('Veo đưa lời thoại vào prompt; Runway tách hậu kỳ âm thanh, bỏ negative', () => {
    const s = { ...EMPTY_VIDEO_SPEC, idea: 'cô giáo chào lớp', dialogue: 'NV01: "Chào các em"', music: 'piano' };
    expect(buildVideoPrompt(s, V('veo')).full).toContain('Chào các em');
    const r = buildVideoPrompt(s, V('runway'));
    expect(r.full).toContain('HẬU KỲ ÂM THANH');
    expect(r.full).not.toContain('Negative');
  });
  it('cảnh báo TikTok sai tỉ lệ và lệch thời lượng', () => {
    const r = buildVideoPrompt({ ...EMPTY_VIDEO_SPEC, type: 'Video TikTok / Shorts / Reels', aspect: '16:9', totalDuration: '30', sceneCount: '4', sceneDuration: '5' }, V('kling'));
    expect(r.warnings.length).toBe(3);
  });
});

describe('Cấu hình nền tảng', () => {
  it('kiểm tra JSON cấu hình', () => {
    expect(validatePlatformConfig('{bad').ok).toBe(false);
    expect(validatePlatformConfig(JSON.stringify({ image: DEFAULT_IMAGE_PLATFORMS, video: DEFAULT_VIDEO_PLATFORMS })).ok).toBe(true);
    expect(validatePlatformConfig(JSON.stringify({ image: [{ id: 'x', name: 'X', style: 'weird' }], video: [] })).ok).toBe(false);
  });
});
