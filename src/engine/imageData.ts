// Dữ liệu lựa chọn cho Prompt hình ảnh / video (song ngữ Việt – Anh)

export interface Opt {
  vi: string;
  en: string;
}

const o = (vi: string, en: string): Opt => ({ vi, en });

export const IMAGE_STYLES: (Opt & { desc: string })[] = [
  { ...o('Ảnh chụp chân thực', 'photorealistic photography'), desc: 'Như ảnh chụp bằng máy ảnh thật' },
  { ...o('Điện ảnh', 'cinematic film still'), desc: 'Khung hình phim, ánh sáng có chủ đích' },
  { ...o('Chân dung studio', 'studio portrait photography'), desc: 'Phông nền sạch, đèn studio' },
  { ...o('Ảnh sản phẩm thương mại', 'commercial product photography'), desc: 'Sản phẩm sắc nét, nền tối giản' },
  { ...o('Ảnh báo chí – tài liệu', 'documentary photojournalism'), desc: 'Tự nhiên, khoảnh khắc thật' },
  { ...o('Ảnh thời trang tạp chí', 'high-fashion editorial photography'), desc: 'Phong cách tạp chí thời trang' },
  { ...o('Phim analog 35mm', 'analog 35mm film photography, film grain'), desc: 'Hạt phim, màu hoài cổ' },
  { ...o('Hoạt hình 3D', '3D animated film style'), desc: 'Nhân vật 3D kiểu phim hoạt hình' },
  { ...o('Anime', 'anime illustration'), desc: 'Phong cách hoạt hình Nhật Bản' },
  { ...o('Manga đen trắng', 'black and white manga ink drawing'), desc: 'Nét mực, trame' },
  { ...o('Chibi', 'chibi character art'), desc: 'Tỉ lệ đầu to, dễ thương' },
  { ...o('Tranh màu nước', 'watercolor painting'), desc: 'Loang màu, giấy vân' },
  { ...o('Tranh sơn dầu', 'oil painting, visible brushstrokes'), desc: 'Nét cọ dày, cổ điển' },
  { ...o('Tranh sơn mài Việt Nam', 'Vietnamese lacquer painting, gold leaf and eggshell inlay'), desc: 'Son, vàng, vỏ trứng' },
  { ...o('Tranh lụa', 'traditional silk painting, soft muted tones'), desc: 'Mềm mại, màu trầm' },
  { ...o('Tranh Đông Hồ', 'Dong Ho folk woodblock print style'), desc: 'Tranh dân gian khắc gỗ' },
  { ...o('Tranh khắc gỗ', 'woodcut print'), desc: 'Nét khắc tương phản mạnh' },
  { ...o('Phác thảo chì', 'pencil sketch'), desc: 'Nét chì, đổ bóng' },
  { ...o('Vẽ than', 'charcoal drawing'), desc: 'Than đen, tương phản' },
  { ...o('Minh họa phẳng (flat)', 'flat vector illustration'), desc: 'Mảng màu phẳng, tối giản' },
  { ...o('Minh họa sách thiếu nhi', "children's book illustration"), desc: 'Ấm áp, thân thiện' },
  { ...o('Isometric', 'isometric 3D illustration'), desc: 'Góc nhìn đẳng cự' },
  { ...o('Low poly', 'low poly 3D art'), desc: 'Khối đa giác đơn giản' },
  { ...o('Claymation – đất sét', 'claymation, plasticine texture'), desc: 'Chất liệu đất nặn' },
  { ...o('Pixel art', 'pixel art, 16-bit'), desc: 'Điểm ảnh kiểu game cổ điển' },
  { ...o('Cyberpunk', 'cyberpunk, neon lights'), desc: 'Đô thị tương lai, đèn neon' },
  { ...o('Steampunk', 'steampunk, brass and gears'), desc: 'Máy móc hơi nước, đồng thau' },
  { ...o('Fantasy sử thi', 'epic fantasy concept art'), desc: 'Thế giới kỳ ảo hoành tráng' },
  { ...o('Concept art', 'concept art, matte painting'), desc: 'Bản vẽ ý tưởng phim/game' },
  { ...o('Siêu thực', 'surrealism'), desc: 'Hình ảnh phi lý, mộng mơ' },
  { ...o('Pop art', 'pop art, halftone dots'), desc: 'Màu rực, chấm halftone' },
  { ...o('Tối giản', 'minimalist'), desc: 'Ít chi tiết, nhiều khoảng trống' },
  { ...o('Retro thập niên 80', '1980s retro aesthetic'), desc: 'Màu retro, synthwave' },
  { ...o('Kiến trúc diễn họa', 'architectural visualization render'), desc: 'Diễn họa kiến trúc' },
  { ...o('Ảnh khoa học – giáo dục', 'clean scientific educational illustration, labeled diagram style'), desc: 'Rõ ràng, phục vụ giảng dạy' },
  { ...o('Line art', 'clean line art'), desc: 'Nét đường viền sạch' },
];

export const AGES = [o('Trẻ sơ sinh', 'infant'), o('Trẻ em (5–10 tuổi)', 'child, around 8 years old'), o('Thiếu niên (13–17)', 'teenager'), o('Thanh niên (18–25)', 'young adult in their early twenties'), o('Người trưởng thành (26–40)', 'adult in their thirties'), o('Trung niên (41–60)', 'middle-aged adult'), o('Người cao tuổi (60+)', 'elderly person')];
export const GENDERS = [o('Nữ', 'female'), o('Nam', 'male'), o('Không xác định', 'androgynous')];
export const EXPRESSIONS = [o('Mỉm cười', 'gentle smile'), o('Cười tươi', 'big joyful smile'), o('Nghiêm túc', 'serious expression'), o('Suy tư', 'thoughtful expression'), o('Ngạc nhiên', 'surprised expression'), o('Buồn', 'sad expression'), o('Tự tin', 'confident expression'), o('Bình thản', 'calm neutral expression'), o('Tức giận', 'angry expression'), o('Lo lắng', 'worried expression')];
export const POSES = [o('Đứng thẳng', 'standing upright'), o('Ngồi', 'sitting'), o('Đang đi', 'walking'), o('Đang chạy', 'running'), o('Khoanh tay', 'arms crossed'), o('Chống cằm', 'chin resting on hand'), o('Quay lưng', 'seen from behind'), o('Nghiêng người', 'leaning'), o('Cúi xuống', 'bending down'), o('Nhảy lên', 'jumping')];
export const TIMES = [o('Bình minh', 'at dawn'), o('Buổi sáng', 'in the morning'), o('Giữa trưa', 'at midday'), o('Hoàng hôn', 'at sunset, golden hour'), o('Giờ xanh (chạng vạng)', 'at blue hour, twilight'), o('Ban đêm', 'at night')];
export const WEATHERS = [o('Trời quang', 'clear sky'), o('Nhiều mây', 'overcast'), o('Mưa nhẹ', 'light rain'), o('Mưa lớn', 'heavy rain'), o('Sương mù', 'foggy'), o('Tuyết rơi', 'snowfall'), o('Nắng nhẹ', 'soft sunshine'), o('Giông bão', 'stormy')];
export const MATERIALS = [o('Giấy', 'paper texture'), o('Gỗ', 'wood texture'), o('Kim loại', 'metallic'), o('Thủy tinh', 'glass'), o('Vải', 'fabric texture'), o('Gốm sứ', 'ceramic'), o('Đá', 'stone'), o('Nhựa bóng', 'glossy plastic')];
export const COMPOSITIONS = [o('Quy tắc một phần ba', 'rule of thirds composition'), o('Chủ thể ở giữa, đối xứng', 'centered symmetrical composition'), o('Đường dẫn hướng', 'leading lines'), o('Khung trong khung', 'frame within a frame'), o('Nhiều khoảng trống', 'generous negative space'), o('Tiền cảnh – hậu cảnh nhiều lớp', 'layered foreground and background'), o('Đường chéo năng động', 'dynamic diagonal composition')];
export const ANGLES = [o('Ngang tầm mắt', 'eye-level shot'), o('Góc thấp (hất lên)', 'low-angle shot'), o('Góc cao (chúc xuống)', 'high-angle shot'), o('Từ trên xuống (top-down)', "top-down bird's-eye view"), o('Góc nghiêng Hà Lan', 'dutch angle'), o('Qua vai', 'over-the-shoulder shot'), o('Góc nhìn thứ nhất (POV)', 'first-person POV')];
export const DISTANCES = [o('Cận cảnh đặc tả', 'extreme close-up'), o('Cận cảnh', 'close-up'), o('Cận trung (ngang ngực)', 'medium close-up'), o('Trung cảnh', 'medium shot'), o('Toàn thân', 'full body shot'), o('Toàn cảnh', 'wide shot'), o('Đại cảnh', 'extreme wide establishing shot')];
export const LENSES = [o('Góc rộng', 'wide-angle lens'), o('Tiêu chuẩn', 'standard prime lens'), o('Tele', 'telephoto lens'), o('Macro', 'macro lens'), o('Mắt cá', 'fisheye lens'), o('Tilt-shift', 'tilt-shift lens')];
export const FOCALS = ['14mm', '24mm', '35mm', '50mm', '85mm', '105mm', '135mm', '200mm'];
export const APERTURES = ['f/1.2', 'f/1.8', 'f/2.8', 'f/4', 'f/5.6', 'f/8', 'f/11', 'f/16'];
export const DOFS = [o('Nông – xóa phông mạnh', 'shallow depth of field, creamy bokeh'), o('Trung bình', 'moderate depth of field'), o('Sâu – rõ toàn cảnh', 'deep depth of field, everything in focus')];
export const LIGHTS = [o('Ánh sáng tự nhiên mềm', 'soft natural light'), o('Giờ vàng', 'golden hour light'), o('Ngược sáng', 'backlit, rim light'), o('Đèn studio 3 điểm', 'three-point studio lighting'), o('Rembrandt', 'Rembrandt lighting'), o('Tương phản mạnh (chiaroscuro)', 'dramatic chiaroscuro lighting'), o('Đèn neon', 'neon lighting'), o('Ánh sáng ban đêm thành phố', 'city night ambient light'), o('Ánh nến ấm', 'warm candlelight'), o('Ánh sáng khuếch tán', 'diffused overcast light')];
export const COLORS = [o('Ấm áp', 'warm color palette'), o('Lạnh', 'cool color palette'), o('Pastel', 'pastel colors'), o('Rực rỡ, bão hòa', 'vibrant saturated colors'), o('Trầm, giảm bão hòa', 'muted desaturated colors'), o('Đen trắng', 'black and white'), o('Teal & Orange', 'teal and orange color grading'), o('Đơn sắc', 'monochromatic palette')];
export const MOODS = [o('Bình yên', 'peaceful atmosphere'), o('Ấm cúng', 'cozy atmosphere'), o('Hùng vĩ', 'epic grand atmosphere'), o('Bí ẩn', 'mysterious atmosphere'), o('Lãng mạn', 'romantic atmosphere'), o('Căng thẳng', 'tense atmosphere'), o('Vui tươi', 'cheerful playful atmosphere'), o('Hoài niệm', 'nostalgic atmosphere'), o('Trang nghiêm', 'solemn dignified atmosphere')];
export const REALISM = [o('Siêu chân thực', 'hyper-realistic, ultra detailed'), o('Chân thực', 'realistic'), o('Bán chân thực', 'semi-realistic'), o('Cách điệu', 'stylized')];
export const ASPECTS = ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3', '4:5', '21:9'];
export const RESOLUTIONS = [o('Tiêu chuẩn', 'high quality'), o('Độ chi tiết cao', 'highly detailed, sharp focus'), o('Rất cao (in ấn)', 'ultra high resolution, print quality, intricate details')];

export const DEFAULT_IMAGE_NEGATIVE = 'méo mặt, biến dạng cơ thể, thừa hoặc thiếu ngón tay, chữ viết sai chính tả, watermark, logo lạ, mờ nhòe, nhiễu hạt quá mức';

// ===== Video =====
export const VIDEO_TYPES = ['Text to Video', 'Image to Video', 'Video nhiều phân cảnh', 'Phim ngắn', 'Phim hoạt hình', 'Video giáo dục', 'Video quảng cáo', 'Video giới thiệu sản phẩm', 'Video thuyết trình', 'Video TikTok / Shorts / Reels', 'Video phong cách điện ảnh'];
export const CAMERA_MOVES = [o('Máy cố định', 'static camera'), o('Đẩy máy vào chậm (dolly in)', 'slow dolly-in'), o('Kéo máy ra (dolly out)', 'slow dolly-out'), o('Lia ngang (pan)', 'smooth pan'), o('Lia dọc (tilt)', 'tilt'), o('Bám theo (tracking)', 'tracking shot following the subject'), o('Xoay quanh (orbit)', 'orbiting camera around the subject'), o('Cần cẩu nâng lên (crane up)', 'crane up'), o('Cầm tay rung nhẹ', 'subtle handheld camera'), o('Flycam từ trên cao', 'aerial drone shot'), o('Zoom chậm', 'slow zoom')];
export const PACINGS = [o('Chậm, thư thái', 'slow contemplative pacing'), o('Vừa phải', 'moderate pacing'), o('Nhanh, dồn dập', 'fast-paced energetic editing')];
export const TRANSITIONS = [o('Cắt thẳng', 'hard cut'), o('Hòa tan', 'cross dissolve'), o('Mờ dần ra đen', 'fade to black'), o('Match cut', 'match cut'), o('Lia nhanh chuyển cảnh (whip pan)', 'whip pan transition')];
export const REGIONS = ['Miền Bắc (Hà Nội)', 'Miền Trung (Huế)', 'Miền Trung (Nghệ An)', 'Miền Nam (TP.HCM)', 'Miền Tây Nam Bộ', 'Không yêu cầu'];

export const DEFAULT_VIDEO_NEGATIVE = 'biến dạng khuôn mặt, nhân vật thay đổi ngoại hình hoặc trang phục, tay chân biến dạng, chữ lỗi, phụ đề, watermark, giật hình, nhấp nháy';
