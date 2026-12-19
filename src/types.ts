// ===== Kiểu dữ liệu dùng chung toàn ứng dụng =====

export type Domain =
  | 'writing'
  | 'image'
  | 'image_edit'
  | 'video'
  | 'image_to_video'
  | 'audio'
  | 'code'
  | 'education'
  | 'admin'
  | 'research'
  | 'office'
  | 'design'
  | 'marketing'
  | 'data'
  | 'general';

export type Level = 'basic' | 'advanced' | 'expert';

export type StyleOption =
  | 'concise'
  | 'detailed'
  | 'deep'
  | 'creative'
  | 'precise'
  | 'academic'
  | 'administrative'
  | 'persuasive';

export interface PromptSections {
  role?: string;
  context?: string;
  goal?: string;
  task?: string;
  input?: string;
  audience?: string;
  scope?: string;
  method?: string;
  constraints?: string[];
  avoid?: string[];
  quality?: string[];
  output?: string;
  verification?: string;
  selfReview?: string;
  missingInfo?: string;
}

export interface BuildInput {
  idea: string;
  domain?: Domain; // nếu không truyền sẽ tự phân loại
  level: Level;
  styles: StyleOption[];
  fields?: Partial<Record<keyof PromptSections, string>>; // ghi đè các phần chuẩn
  details?: { label: string; value: string }[]; // thông tin chi tiết theo lĩnh vực
  missingStrategy?: 'ask' | 'assume';
  extraConstraints?: string[];
  outputFormat?: string;
  language?: 'vi' | 'en';
}

export interface Classification {
  domain: Domain;
  confidence: number; // 0..1
  scores: Partial<Record<Domain, number>>;
  secondary: Domain[];
  matched: string[];
}

export interface Extracted {
  audience?: string;
  grade?: string;
  length?: string;
  duration?: string;
  aspectRatio?: string;
  format?: string;
  language?: string;
  subject?: string;
  quantity?: string;
}

export interface Conflict {
  id: string;
  message: string;
  suggestion: string;
  severity: 'warning' | 'error';
}

export interface MissingField {
  key: string;
  label: string;
  question: string;
}

export interface BuildResult {
  classification: Classification;
  extracted: Extracted;
  sections: PromptSections;
  prompt: string;
  missing: MissingField[];
  conflicts: Conflict[];
  removedDuplicates: number;
}

export type MetaOutputMode = 'final_only' | 'with_explanation' | 'three_variants' | 'bilingual' | 'execute';

export interface MetaOptions {
  modes: MetaOutputMode[];
  targetAI?: string;
  askQuestions: boolean;
}

// ===== Đánh giá chất lượng =====
export interface CriterionResult {
  id: string;
  label: string;
  max: number;
  score: number;
  passed: boolean;
  detail: string;
  suggestion?: string;
  fixSnippet?: string;
}

export interface ScoreResult {
  profile: 'general' | 'image' | 'video';
  total: number;
  max: number;
  criteria: CriterionResult[];
  conflicts: Conflict[];
  notes: string[];
}

// ===== Nhân vật & dự án =====
export interface RefImage {
  id: string;
  fileId: string;
  kind: 'front' | 'side' | 'full' | 'other';
  note?: string;
}

export interface Character {
  id: string;
  code: string; // NV01
  attrs: Record<string, string>;
  locks: Record<string, boolean>;
  refImages: RefImage[];
  consistency: { seed?: string; referenceId?: string; platformNotes?: string };
}

export type EntityKind = 'location' | 'prop' | 'vehicle' | 'style' | 'palette' | 'lighting' | 'voice';

export interface Entity {
  id: string;
  code: string; // BC01, DC01...
  kind: EntityKind;
  name: string;
  description: string;
  locked: boolean;
  refImages: RefImage[];
}

export interface CastEntry {
  characterId: string;
  expression?: string;
  action?: string;
  pose?: string;
  gaze?: string;
  position?: string;
}

export interface AttrOverride {
  id: string;
  characterId: string;
  attr: string;
  value: string;
  reason: string;
  confirmed: boolean;
}

export interface CharState {
  position?: string;
  direction?: string;
  holding?: string;
  outfit?: string;
  emotion?: string;
}

export interface SceneState {
  time?: string;
  lighting?: string;
  characters: Record<string, CharState>;
  props: Record<string, string>;
}

export interface DialogueLine {
  id: string;
  characterId: string; // '' = người dẫn chuyện
  line: string;
  tone?: string;
}

export interface Scene {
  id: string;
  title: string;
  duration: number; // giây
  cast: CastEntry[];
  locationId?: string;
  propIds: string[];
  action: string;
  camera: string;
  cameraMovement: string;
  transition?: string;
  dialogue: DialogueLine[];
  audio: string;
  startState: SceneState;
  endState: SceneState;
  negative: string;
  overrides: AttrOverride[];
  acknowledged: string[]; // mã cảnh báo đã xác nhận là có chủ đích
  thumbnailFileId?: string;
  notes?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  kind: 'video' | 'image' | 'general';
  createdAt: number;
  updatedAt: number;
  targetDuration?: number;
  aspectRatio: string;
  videoPlatform: string;
  imagePlatform: string;
  styleEntityId?: string;
  promptLanguage: 'vi' | 'en';
  characters: Character[];
  entities: Entity[];
  scenes: Scene[];
}

export interface ProjectVersion {
  id: string;
  projectId: string;
  createdAt: number;
  label: string;
  snapshot: Project;
}

export interface HistoryItem {
  id: string;
  createdAt: number;
  updatedAt: number;
  source: string; // trang tạo ra
  title: string;
  kind: 'ready' | 'meta' | 'scene' | 'other';
  content: string;
  result?: string; // kết quả AI người dùng dán lại
  favorite: boolean;
  tags?: string[];
}

export interface TemplateField {
  key: string;
  label: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  keywords: string[];
  content: string;
  fields: TemplateField[];
  example: string;
  platforms: string[];
  custom?: boolean;
  favorite?: boolean;
}

export interface StoredFile {
  id: string;
  name: string;
  type: string;
  size: number;
  createdAt: number;
  blob: Blob;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  sidebarCollapsed: boolean;
  customPlatformName: string;
  customPlatformUrl: string;
  defaultLevel: Level;
  lastBackupAt?: number;
  dismissedStorageWarning?: boolean;
}
