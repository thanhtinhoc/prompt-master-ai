/**
 * Cấu hình nền tảng AI. Có thể ghi đè từ màn hình Cài đặt (lưu LocalStorage)
 * mà không cần sửa mã nguồn. Thông tin tham số chỉ ghi những gì đã được
 * các nền tảng công bố công khai; người dùng nên kiểm tra lại vì nền tảng
 * thay đổi thường xuyên.
 */

export type PromptStyle = 'natural' | 'tags';

export interface ImagePlatform {
  id: string;
  name: string;
  url: string;
  style: PromptStyle;
  negative: 'field' | 'inline-no' | 'sentence' | 'none';
  aspect: 'param-ar' | 'text' | 'size';
  seed: 'param' | 'field' | 'none';
  language: 'en' | 'vi-ok';
  notes: string;
  consistency: string;
}

export interface VideoPlatform {
  id: string;
  name: string;
  url: string;
  negative: 'field' | 'sentence' | 'none';
  audio: boolean; // tạo âm thanh/lời thoại trong video
  clipSeconds: string; // tham khảo
  notes: string;
  consistency: string;
}

export interface ChatPlatform {
  id: string;
  name: string;
  url: string;
}

export const CHAT_PLATFORMS: ChatPlatform[] = [
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/' },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new' },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app' },
  { id: 'aistudio', name: 'Google AI Studio', url: 'https://aistudio.google.com/' },
];

export const DEFAULT_IMAGE_PLATFORMS: ImagePlatform[] = [
  { id: 'chatgpt_images', name: 'ChatGPT Images', url: 'https://chatgpt.com/', style: 'natural', negative: 'sentence', aspect: 'text', seed: 'none', language: 'vi-ok', notes: 'Hiểu câu mô tả tự nhiên, kể cả tiếng Việt. Không có ô Negative riêng: điều cần tránh được viết thành câu. Có thể đính kèm ảnh tham chiếu trong cuộc trò chuyện.', consistency: 'Đính kèm ảnh tham chiếu nhân vật trong cùng cuộc trò chuyện; mô tả đầy đủ đặc điểm cố định trong mỗi lần tạo.' },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app', style: 'natural', negative: 'sentence', aspect: 'text', seed: 'none', language: 'vi-ok', notes: 'Mô tả bằng câu tự nhiên; tỉ lệ khung hình nêu trong câu lệnh. Có thể đính kèm ảnh để chỉnh sửa.', consistency: 'Đính kèm ảnh tham chiếu; nhắc lại mô tả cố định của nhân vật trong từng câu lệnh.' },
  { id: 'nano_banana', name: 'Nano Banana (Gemini Image)', url: 'https://aistudio.google.com/', style: 'natural', negative: 'sentence', aspect: 'text', seed: 'none', language: 'vi-ok', notes: 'Mô hình ảnh của Gemini, mạnh về chỉnh sửa ảnh và ghép nhiều ảnh tham chiếu bằng câu mô tả tự nhiên.', consistency: 'Đưa ảnh tham chiếu nhân vật vào cùng yêu cầu, nêu rõ "giữ nguyên khuôn mặt, kiểu tóc, trang phục như ảnh tham chiếu".' },
  { id: 'midjourney', name: 'Midjourney', url: 'https://www.midjourney.com/', style: 'tags', negative: 'inline-no', aspect: 'param-ar', seed: 'param', language: 'en', notes: 'Dùng tham số --ar (tỉ lệ), --no (loại trừ), --seed (hạt giống). Nên viết tiếng Anh.', consistency: 'Phiên bản V6 có --cref (character reference), V7 dùng Omni Reference --oref với URL ảnh. Kiểm tra phiên bản bạn đang dùng trước khi thêm tham số.' },
  { id: 'flux', name: 'FLUX', url: 'https://blackforestlabs.ai/', style: 'natural', negative: 'none', aspect: 'size', seed: 'field', language: 'en', notes: 'FLUX hiểu câu mô tả dài, tự nhiên. Đa số giao diện FLUX không hỗ trợ Negative Prompt: hãy mô tả điều mong muốn theo hướng khẳng định.', consistency: 'Dùng cùng seed và mô tả nhân vật cố định; với giao diện hỗ trợ, dùng ảnh tham chiếu (Kontext/Redux).' },
  { id: 'stable_diffusion', name: 'Stable Diffusion', url: 'https://github.com/AUTOMATIC1111/stable-diffusion-webui', style: 'tags', negative: 'field', aspect: 'size', seed: 'field', language: 'en', notes: 'Prompt dạng cụm từ khóa cách nhau dấu phẩy; Negative Prompt dán vào ô riêng. Kích thước khuyến nghị theo SDXL.', consistency: 'Cố định seed, dùng LoRA nhân vật hoặc IP-Adapter/ControlNet nếu giao diện hỗ trợ.' },
  { id: 'leonardo', name: 'Leonardo AI', url: 'https://app.leonardo.ai/', style: 'natural', negative: 'field', aspect: 'size', seed: 'field', language: 'en', notes: 'Có ô Negative Prompt (khi bật trong cài đặt nâng cao) và tùy chọn kích thước.', consistency: 'Dùng Character Reference trong mục Image Guidance (tùy mô hình) và cố định seed.' },
  { id: 'firefly', name: 'Adobe Firefly', url: 'https://firefly.adobe.com/', style: 'natural', negative: 'field', aspect: 'text', seed: 'none', language: 'en', notes: 'Mô tả tự nhiên; tỉ lệ chọn trong bảng cài đặt. Nội dung cần loại trừ nhập vào mục loại trừ nếu giao diện có.', consistency: 'Dùng Style reference / Structure reference với ảnh mẫu.' },
  { id: 'custom', name: 'Nền tảng tùy chỉnh', url: '', style: 'natural', negative: 'sentence', aspect: 'text', seed: 'none', language: 'vi-ok', notes: 'Định dạng chung, mô tả tự nhiên.', consistency: 'Đính kèm ảnh tham chiếu nếu nền tảng hỗ trợ.' },
];

export const DEFAULT_VIDEO_PLATFORMS: VideoPlatform[] = [
  { id: 'veo', name: 'Google Veo', url: 'https://gemini.google.com/app', negative: 'sentence', audio: true, clipSeconds: '≈8 giây/clip (tham khảo)', notes: 'Veo 3 tạo được âm thanh và lời thoại đồng bộ; viết lời thoại trong ngoặc kép kèm tên người nói. Nên nêu "không phụ đề" nếu không muốn chữ trên hình.', consistency: 'Dùng ảnh nhân vật làm thành phần tham chiếu (tính năng Ingredients/Frames trong Flow, tùy gói) và lặp lại mô tả nhân vật cố định ở mọi cảnh.' },
  { id: 'kling', name: 'Kling AI', url: 'https://klingai.com/', negative: 'field', audio: false, clipSeconds: '5 hoặc 10 giây/clip (tham khảo)', notes: 'Có ô Negative Prompt riêng. Hỗ trợ khung hình đầu/cuối ở chế độ Image to Video.', consistency: 'Dùng tính năng tham chiếu chủ thể (Elements) với ảnh nhân vật, mô tả cố định trong mỗi cảnh.' },
  { id: 'runway', name: 'Runway', url: 'https://app.runwayml.com/', negative: 'none', audio: false, clipSeconds: '5 hoặc 10 giây/clip (tham khảo)', notes: 'Runway khuyến nghị mô tả khẳng định, tập trung vào chuyển động; không dùng câu phủ định.', consistency: 'Gen-4 hỗ trợ References (ảnh tham chiếu nhân vật/bối cảnh). Luôn giữ mô tả cố định.' },
  { id: 'hailuo', name: 'Hailuo AI', url: 'https://hailuoai.video/', negative: 'sentence', audio: false, clipSeconds: '6 hoặc 10 giây/clip (tham khảo)', notes: 'Mô tả tự nhiên; có thể chỉ định chuyển động camera bằng lời.', consistency: 'Dùng chế độ tham chiếu chủ thể nếu có; giữ mô tả cố định.' },
  { id: 'seedance', name: 'Seedance', url: 'https://seed.bytedance.com/', negative: 'sentence', audio: false, clipSeconds: '5 hoặc 10 giây/clip (tham khảo)', notes: 'Hỗ trợ nhiều cảnh trong một lần tạo ở một số phiên bản; mô tả tuần tự rõ ràng.', consistency: 'Dùng ảnh khung hình đầu nhất quán; giữ mô tả cố định.' },
  { id: 'pika', name: 'Pika', url: 'https://pika.art/', negative: 'field', audio: false, clipSeconds: '5–10 giây/clip (tham khảo)', notes: 'Có ô Negative Prompt. Mô tả ngắn gọn, tập trung chuyển động.', consistency: 'Dùng ảnh khung hình đầu và mô tả cố định.' },
  { id: 'other', name: 'Nền tảng video khác', url: '', negative: 'sentence', audio: false, clipSeconds: 'Theo nền tảng', notes: 'Định dạng chung.', consistency: 'Dùng ảnh tham chiếu nếu nền tảng hỗ trợ; luôn mô tả nhân vật đầy đủ.' },
];

const KEY = 'pm.platforms.v1';

export interface PlatformConfig {
  image: ImagePlatform[];
  video: VideoPlatform[];
}

export function loadPlatformConfig(): PlatformConfig {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    if (raw) {
      const p = JSON.parse(raw) as PlatformConfig;
      if (Array.isArray(p.image) && Array.isArray(p.video)) return p;
    }
  } catch {
    /* dùng mặc định */
  }
  return { image: DEFAULT_IMAGE_PLATFORMS, video: DEFAULT_VIDEO_PLATFORMS };
}

export function validatePlatformConfig(json: string): { ok: true; value: PlatformConfig } | { ok: false; error: string } {
  let v: unknown;
  try {
    v = JSON.parse(json);
  } catch (e) {
    return { ok: false, error: `JSON không hợp lệ: ${(e as Error).message}` };
  }
  const p = v as PlatformConfig;
  if (!p || !Array.isArray(p.image) || !Array.isArray(p.video)) return { ok: false, error: 'Cần có hai mảng "image" và "video".' };
  for (const [i, x] of p.image.entries()) {
    if (!x.id || !x.name) return { ok: false, error: `image[${i}] thiếu "id" hoặc "name".` };
    if (!['natural', 'tags'].includes(x.style)) return { ok: false, error: `image[${i}].style phải là "natural" hoặc "tags".` };
  }
  for (const [i, x] of p.video.entries()) if (!x.id || !x.name) return { ok: false, error: `video[${i}] thiếu "id" hoặc "name".` };
  return { ok: true, value: p };
}

export function savePlatformConfig(c: PlatformConfig | null) {
  if (c) localStorage.setItem(KEY, JSON.stringify(c));
  else localStorage.removeItem(KEY);
}

/** Kích thước khuyến nghị cho SDXL theo tỉ lệ */
export const SDXL_SIZES: Record<string, string> = {
  '1:1': '1024x1024',
  '16:9': '1344x768',
  '9:16': '768x1344',
  '4:3': '1152x896',
  '3:4': '896x1152',
  '3:2': '1216x832',
  '2:3': '832x1216',
  '21:9': '1536x640',
  '4:5': '896x1120',
};
