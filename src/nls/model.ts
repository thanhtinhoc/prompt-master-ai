import { uid } from '../lib/text';

/**
 * Kho tri thức Năng lực số (NLS) – Giáo dục AI – An toàn mạng (ATM).
 * NGUYÊN TẮC: ứng dụng KHÔNG kèm sẵn bộ mã chính thức nào. Mọi mã chỉ có được
 * khi người dùng tải tài liệu nguồn, ứng dụng trích xuất thành "ứng viên",
 * và người dùng đối chiếu, xác nhận từng mục. Không tự tạo mã.
 */

export const KB_CATEGORIES = [
  'Khung năng lực số', 'Tài liệu tập huấn năng lực số', 'Quyết định / Thông tư', 'Công văn hướng dẫn',
  'Khung / tài liệu giáo dục AI', 'Tài liệu tập huấn giáo dục AI', 'Tài liệu an toàn thông tin, an toàn mạng',
  'Chương trình giáo dục phổ thông', 'Sách giáo khoa / sách giáo viên', 'Kế hoạch giáo dục nhà trường',
  'Kế hoạch dạy học / giáo án mẫu', 'Biểu mẫu hồ sơ', 'Phiếu đánh giá / rà soát', 'Tài liệu của Sở / Phòng GDĐT', 'Tài liệu khác',
] as const;

export const LEVELS = ['Tiểu học', 'THCS', 'THPT', 'GDTX'] as const;
export type Level = (typeof LEVELS)[number];

export type VerifyStatus = 'unverified' | 'verified' | 'obsolete';
export const VERIFY_LABEL: Record<VerifyStatus, string> = { unverified: 'Chưa xác minh', verified: 'Đã đối chiếu', obsolete: 'Hết hiệu lực / đã thay thế' };

export interface KbDoc {
  id: string;
  fileId: string; // tệp gốc
  name: string;
  category: string;
  issuer: string;
  number: string; // số hiệu
  date: string;
  level: string; // cấp học
  grades: string; // khối lớp áp dụng
  subject: string;
  scope: string;
  version: string;
  status: VerifyStatus;
  hash: string;
  text: string;
  pages: number;
  size: number;
  addedAt: number;
  replacedBy?: string;
  useAsBasis: boolean; // được chọn làm căn cứ
  warnings: string[];
}

export interface SourceRef {
  docId: string;
  docName: string;
  page: number | null;
  section: string;
}

export interface NlsIndicator {
  id: string;
  level: Level;
  tier: string; // CB1, CB2 … (bậc / mức trong khung)
  domainCode: string;
  domainName: string;
  componentCode: string;
  componentName: string;
  code: string; // vd 1.1.CB1a (đúng như tài liệu)
  text: string; // nguyên văn
  behavior: string; // biểu hiện hành vi của học sinh
  source: SourceRef;
  verified: boolean;
}

export const AI_COMPETENCIES = ['NLa', 'NLb', 'NLc', 'NLd'] as const;

export interface AiRequirement {
  id: string;
  level: Level;
  grade: number | null;
  competency: string; // NLa..NLd (theo tài liệu)
  topicCode: string; // vd D1
  topicName: string;
  code: string; // vd 2.D1.1 hoặc 2.D1.MR1
  text: string;
  extension: boolean; // nội dung mở rộng — không coi là bắt buộc
  source: SourceRef;
  verified: boolean;
}

export const ATM_TOPICS = [
  'Mật khẩu và bảo vệ tài khoản', 'Thông tin cá nhân và quyền riêng tư', 'Lừa đảo trực tuyến', 'Tin giả, tin sai lệch',
  'Bắt nạt trên mạng', 'Nội dung độc hại, không phù hợp lứa tuổi', 'Mã độc, virus', 'Giao tiếp an toàn với người lạ trên mạng',
  'Thời gian sử dụng thiết bị hợp lý', 'Bản quyền, sở hữu trí tuệ', 'Ứng xử văn minh trên mạng', 'An toàn khi dùng AI',
  'Mạng xã hội', 'Thiết bị và mạng Wi-Fi công cộng', 'Tìm kiếm trợ giúp khi gặp sự cố',
] as const;

export interface AtmItem {
  id: string;
  topic: string;
  title: string;
  content: string;
  grades: string;
  level: Level;
  source: SourceRef;
  verified: boolean;
}

/** Ánh xạ bậc → khối lớp. Mặc định cho Tiểu học theo yêu cầu: CB1 → lớp 1–3, CB2 → lớp 4–5.
 *  Có thể sửa trong Cài đặt kho tri thức; mọi thay đổi do người dùng chịu trách nhiệm đối chiếu. */
export interface TierMap { level: Level; tier: string; grades: number[] }
export const DEFAULT_TIER_MAP: TierMap[] = [
  { level: 'Tiểu học', tier: 'CB1', grades: [1, 2, 3] },
  { level: 'Tiểu học', tier: 'CB2', grades: [4, 5] },
];

export interface KnowledgeBase {
  version: 1;
  docs: KbDoc[];
  nls: NlsIndicator[];
  ai: AiRequirement[];
  atm: AtmItem[];
  tierMap: TierMap[];
  updatedAt: number;
}

export function emptyKb(): KnowledgeBase {
  return { version: 1, docs: [], nls: [], ai: [], atm: [], tierMap: DEFAULT_TIER_MAP.map((t) => ({ ...t, grades: [...t.grades] })), updatedAt: Date.now() };
}

export function tiersForGrade(kb: KnowledgeBase, level: Level, grade: number): string[] {
  return kb.tierMap.filter((t) => t.level === level && t.grades.includes(grade)).map((t) => t.tier);
}

export function levelReady(kb: KnowledgeBase, level: Level): { nls: boolean; ai: boolean; atm: boolean } {
  const ok = <T extends { level: Level; verified: boolean }>(xs: T[]) => xs.some((x) => x.level === level && x.verified);
  return { nls: ok(kb.nls), ai: ok(kb.ai), atm: ok(kb.atm) };
}

export const LEVEL_MISSING_MESSAGE = 'Chưa có đủ tài liệu chuẩn cho cấp học này. Vui lòng bổ sung tài liệu để đối chiếu.';

/** 16 loại hồ sơ */
export const DOSSIER_TYPES: { id: string; title: string; desc: string }[] = [
  { id: 'lessonPlan', title: 'Kế hoạch bài dạy', desc: 'Tích hợp vào một hoặc nhiều bài dạy.' },
  { id: 'topicPlan', title: 'Kế hoạch dạy học chủ đề', desc: 'Chủ đề, chuyên đề nhiều tiết.' },
  { id: 'subjectPlan', title: 'Kế hoạch dạy học môn học', desc: 'Phụ lục kế hoạch dạy học cả năm.' },
  { id: 'schoolPlan', title: 'Kế hoạch giáo dục nhà trường', desc: 'Kế hoạch giáo dục cấp trường.' },
  { id: 'groupPlan', title: 'Kế hoạch tổ chuyên môn', desc: 'Kế hoạch tổ / khối.' },
  { id: 'teacherPlan', title: 'Kế hoạch giáo dục của giáo viên', desc: 'Kế hoạch cá nhân giáo viên.' },
  { id: 'experiential', title: 'Hoạt động trải nghiệm', desc: 'Hoạt động trải nghiệm, hướng nghiệp.' },
  { id: 'club', title: 'Câu lạc bộ', desc: 'Câu lạc bộ, hoạt động ngoại khóa.' },
  { id: 'assessment', title: 'Đề kiểm tra, ma trận', desc: 'Ma trận, bản đặc tả, đề kiểm tra.' },
  { id: 'rubric', title: 'Phiếu đánh giá', desc: 'Rubric, phiếu quan sát, bảng kiểm.' },
  { id: 'worksheet', title: 'Phiếu học tập', desc: 'Phiếu học tập, nhiệm vụ học sinh.' },
  { id: 'slides', title: 'Bài giảng trình chiếu', desc: 'Kịch bản bài giảng, slide.' },
  { id: 'project', title: 'Dự án học tập', desc: 'Dự án, STEM.' },
  { id: 'parents', title: 'Tài liệu cho phụ huynh', desc: 'Hướng dẫn, thư gửi phụ huynh.' },
  { id: 'report', title: 'Báo cáo thực hiện', desc: 'Báo cáo, thống kê tích hợp.' },
  { id: 'other', title: 'Hồ sơ khác', desc: 'Theo biểu mẫu riêng.' },
];

export type IntegrationKind = 'nls' | 'ai' | 'atm';
export const INTEGRATION_LABEL: Record<IntegrationKind, string> = { nls: 'Năng lực số', ai: 'Giáo dục AI', atm: 'An toàn mạng' };

export interface Conditions {
  computerLab: boolean;
  projector: boolean;
  internet: 'stable' | 'unstable' | 'none';
  devices: 'perStudent' | 'shared' | 'teacherOnly' | 'none';
  noPersonalAiAccounts: boolean; // học sinh không dùng tài khoản AI cá nhân
  notes: string;
}
export const DEFAULT_CONDITIONS: Conditions = { computerLab: false, projector: true, internet: 'stable', devices: 'teacherOnly', noPersonalAiAccounts: true, notes: '' };

export const PRESERVE_OPTIONS: { id: string; label: string }[] = [
  { id: 'keepStructure', label: 'Giữ nguyên cấu trúc hồ sơ gốc' },
  { id: 'keepContent', label: 'Không sửa, không xóa nội dung gốc' },
  { id: 'keepObjectives', label: 'Giữ nguyên mục tiêu, yêu cầu cần đạt gốc' },
  { id: 'keepTime', label: 'Giữ nguyên thời lượng, tiến trình' },
  { id: 'keepFormat', label: 'Giữ định dạng (bảng, đánh số, font)' },
  { id: 'markAdded', label: 'Đánh dấu rõ nội dung được bổ sung' },
  { id: 'noForced', label: 'Không tích hợp gượng ép' },
];

export interface IntegrationInput {
  level: Level;
  grade: number | null;
  subject: string;
  bookSeries: string;
  lessonName: string;
  duration: string;
  dossierType: string;
  scope: 'lesson' | 'multi' | 'topic' | 'semester' | 'year';
  kinds: Record<IntegrationKind, boolean>;
  proposeBest: boolean;
  requirements: string; // yêu cầu cần đạt của bài
  content: string; // nội dung / hoạt động của bài (hồ sơ gốc)
  conditions: Conditions;
  mode: 'A' | 'B'; // A: tích hợp trực tiếp vào hồ sơ gốc; B: bảng tích hợp riêng
  preserve: Record<string, boolean>;
  color: string;
}

export function defaultInput(): IntegrationInput {
  return {
    level: 'Tiểu học', grade: null, subject: '', bookSeries: '', lessonName: '', duration: '', dossierType: 'lessonPlan', scope: 'lesson',
    kinds: { nls: true, ai: false, atm: false }, proposeBest: false, requirements: '', content: '',
    conditions: { ...DEFAULT_CONDITIONS }, mode: 'B', preserve: Object.fromEntries(PRESERVE_OPTIONS.map((o) => [o.id, true])), color: '#1F4FD8',
  };
}

/** Dòng kế hoạch tích hợp (Dạng 1 – 13 cột) */
export interface PlanRow {
  id: string;
  lesson: string;
  period: string;
  activity: string;
  kind: IntegrationKind;
  code: string;
  requirement: string; // nguyên văn từ kho
  studentTask: string;
  product: string;
  assessment: string;
  equipment: string;
  degree: string; // Liên hệ / Bộ phận / Toàn phần
  source: string;
}
export const PLAN_COLUMNS = ['STT', 'Bài / chủ đề', 'Tiết', 'Hoạt động', 'Loại tích hợp', 'Mã', 'Yêu cầu (nguyên văn nguồn)', 'Nhiệm vụ của học sinh', 'Sản phẩm', 'Cách đánh giá', 'Thiết bị, học liệu', 'Mức độ tích hợp', 'Nguồn đối chiếu'];
export const DEGREES = ['Liên hệ', 'Tích hợp bộ phận', 'Tích hợp toàn phần'];

export function createPlanRow(partial: Partial<PlanRow> = {}): PlanRow {
  return { id: uid('pr_'), lesson: '', period: '', activity: '', kind: 'nls', code: '', requirement: '', studentTask: '', product: '', assessment: '', equipment: '', degree: 'Tích hợp bộ phận', source: '', ...partial };
}
