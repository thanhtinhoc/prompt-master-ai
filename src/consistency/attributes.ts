// Định nghĩa thuộc tính hồ sơ nhân vật (Character Bible)

export interface AttrDef {
  key: string;
  label: string;
  en: string;
  group: AttrGroup;
  defaultLocked: boolean;
  placeholder?: string;
  multiline?: boolean;
}

export type AttrGroup = 'identity' | 'body' | 'face' | 'hair' | 'outfit' | 'personality' | 'voice';

export const GROUP_LABELS: Record<AttrGroup, string> = {
  identity: 'Danh tính',
  body: 'Vóc dáng',
  face: 'Khuôn mặt',
  hair: 'Tóc',
  outfit: 'Trang phục & phụ kiện',
  personality: 'Tính cách & phong thái',
  voice: 'Giọng nói',
};

export const ATTRS: AttrDef[] = [
  { key: 'name', label: 'Tên nhân vật', en: 'Name', group: 'identity', defaultLocked: true, placeholder: 'Ví dụ: Minh An' },
  { key: 'role', label: 'Vai trò', en: 'Role', group: 'identity', defaultLocked: true, placeholder: 'Nhân vật chính, cô giáo…' },
  { key: 'age', label: 'Tuổi', en: 'Age', group: 'identity', defaultLocked: true, placeholder: '28 tuổi' },
  { key: 'gender', label: 'Giới tính', en: 'Gender', group: 'identity', defaultLocked: true, placeholder: 'Nữ' },
  { key: 'height', label: 'Chiều cao', en: 'Height', group: 'body', defaultLocked: true, placeholder: 'Khoảng 1m60' },
  { key: 'build', label: 'Vóc dáng', en: 'Build', group: 'body', defaultLocked: true, placeholder: 'Mảnh mai' },
  { key: 'proportions', label: 'Tỉ lệ cơ thể', en: 'Body proportions', group: 'body', defaultLocked: true, placeholder: 'Tỉ lệ người thật, chân dài' },
  { key: 'faceShape', label: 'Hình dáng khuôn mặt', en: 'Face shape', group: 'face', defaultLocked: true, placeholder: 'Trái xoan, cằm thon' },
  { key: 'eyes', label: 'Đôi mắt', en: 'Eyes', group: 'face', defaultLocked: true, placeholder: 'Mắt hai mí, màu nâu đen' },
  { key: 'eyebrows', label: 'Lông mày', en: 'Eyebrows', group: 'face', defaultLocked: true, placeholder: 'Lông mày cong, dày vừa' },
  { key: 'nose', label: 'Mũi', en: 'Nose', group: 'face', defaultLocked: true, placeholder: 'Mũi thon, sống mũi thẳng' },
  { key: 'mouth', label: 'Miệng', en: 'Mouth', group: 'face', defaultLocked: true, placeholder: 'Môi mỏng, khóe miệng cong' },
  { key: 'skin', label: 'Màu da', en: 'Skin tone', group: 'face', defaultLocked: true, placeholder: 'Da sáng, tông ấm' },
  { key: 'marks', label: 'Đặc điểm nhận dạng riêng', en: 'Distinguishing marks', group: 'face', defaultLocked: true, placeholder: 'Nốt ruồi nhỏ dưới mắt trái' },
  { key: 'hairStyle', label: 'Kiểu tóc', en: 'Hairstyle', group: 'hair', defaultLocked: true, placeholder: 'Tóc dài thẳng ngang lưng, mái thưa' },
  { key: 'hairColor', label: 'Màu tóc', en: 'Hair color', group: 'hair', defaultLocked: true, placeholder: 'Đen tự nhiên' },
  { key: 'outfit', label: 'Trang phục', en: 'Outfit', group: 'outfit', defaultLocked: true, placeholder: 'Áo dài trắng truyền thống', multiline: true },
  { key: 'outfitColors', label: 'Màu sắc trang phục', en: 'Outfit colors', group: 'outfit', defaultLocked: true, placeholder: 'Trắng ngà, viền xanh nhạt' },
  { key: 'shoes', label: 'Giày dép', en: 'Footwear', group: 'outfit', defaultLocked: true, placeholder: 'Giày búp bê màu kem' },
  { key: 'accessories', label: 'Phụ kiện', en: 'Accessories', group: 'outfit', defaultLocked: true, placeholder: 'Kẹp tóc ngọc trai, đồng hồ dây da nâu' },
  { key: 'personality', label: 'Tính cách', en: 'Personality', group: 'personality', defaultLocked: false, placeholder: 'Điềm tĩnh, ân cần' },
  { key: 'demeanor', label: 'Phong thái', en: 'Demeanor', group: 'personality', defaultLocked: false, placeholder: 'Đi đứng nhẹ nhàng, lưng thẳng' },
  { key: 'gestures', label: 'Cử chỉ đặc trưng', en: 'Signature gestures', group: 'personality', defaultLocked: false, placeholder: 'Hay vén tóc sau tai' },
  { key: 'voice', label: 'Giọng nói', en: 'Voice', group: 'voice', defaultLocked: true, placeholder: 'Giọng nữ trẻ, trong' },
  { key: 'timbre', label: 'Âm sắc', en: 'Timbre', group: 'voice', defaultLocked: true, placeholder: 'Ấm, mềm' },
  { key: 'speechRate', label: 'Tốc độ nói', en: 'Speech rate', group: 'voice', defaultLocked: true, placeholder: 'Vừa phải, rõ ràng' },
  { key: 'accent', label: 'Vùng miền', en: 'Accent', group: 'voice', defaultLocked: true, placeholder: 'Giọng Hà Nội' },
];

export const ATTR_MAP = new Map(ATTRS.map((a) => [a.key, a]));

/** Thuộc tính được phép thay đổi theo từng cảnh (không cần mở khóa) */
export const VARIABLE_ATTRS = [
  { key: 'expression', label: 'Biểu cảm', en: 'Expression' },
  { key: 'action', label: 'Hành động', en: 'Action' },
  { key: 'pose', label: 'Tư thế', en: 'Pose' },
  { key: 'gaze', label: 'Hướng nhìn', en: 'Gaze' },
  { key: 'position', label: 'Vị trí trong cảnh', en: 'Position in frame' },
] as const;

export function defaultLocks(): Record<string, boolean> {
  return Object.fromEntries(ATTRS.map((a) => [a.key, a.defaultLocked]));
}

/** Thuộc tính dùng để nhận dạng thị giác (đưa vào prompt ảnh/video) */
export const VISUAL_KEYS = ['age', 'gender', 'height', 'build', 'proportions', 'faceShape', 'eyes', 'eyebrows', 'nose', 'mouth', 'skin', 'marks', 'hairStyle', 'hairColor', 'outfit', 'outfitColors', 'shoes', 'accessories'];
export const VOICE_KEYS = ['voice', 'timbre', 'speechRate', 'accent'];
export const BEHAVIOR_KEYS = ['demeanor', 'gestures'];
