import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import {
  Archive, AudioLines, BookOpen, Clapperboard, Code2, Film, FolderKanban, GraduationCap, Heart, History, Home, Image, ImagePlay,
  Landmark, LayoutTemplate, Library, Microscope, Settings, ShieldCheck, Sparkles, SquarePen, Users, Wand2, FileSpreadsheet, Gauge, FileText, Award,
  type LucideIcon,
} from 'lucide-react';

export interface RouteDef {
  id: string;
  label: string;
  icon: LucideIcon;
  group: string;
  page: LazyExoticComponent<ComponentType>;
  desc: string;
}

const P = (f: () => Promise<{ default: ComponentType }>) => lazy(f);

export const ROUTES: RouteDef[] = [
  { id: 'home', label: 'Trang chủ', icon: Home, group: 'Bắt đầu', page: P(() => import('./pages/Home')), desc: 'Tổng quan và lối tắt' },
  { id: 'smart', label: 'Tạo Prompt thông minh', icon: Sparkles, group: 'Bắt đầu', page: P(() => import('./pages/Smart')), desc: 'Từ ý tưởng thô đến câu lệnh chuyên gia' },
  { id: 'skkn', label: 'SKKN PRO', icon: Award, group: 'Trợ lý chuyên sâu', page: P(() => import('./pages/skkn/SkknPage')), desc: 'Trợ lý viết sáng kiến kinh nghiệm' },
  { id: 'nls', label: 'Tích hợp NLS – AI – ATM', icon: ShieldCheck, group: 'Trợ lý chuyên sâu', page: P(() => import('./pages/nls/NlsPage')), desc: 'Năng lực số, giáo dục AI, an toàn mạng' },
  { id: 'text', label: 'Prompt văn bản', icon: FileText, group: 'Tạo Prompt', page: P(() => import('./pages/domain/TextPage')), desc: 'Bài viết, email, báo cáo' },
  { id: 'image', label: 'Prompt tạo hình ảnh', icon: Image, group: 'Hình ảnh & Video', page: P(() => import('./pages/ImagePage')), desc: 'Ảnh theo nền tảng' },
  { id: 'image-edit', label: 'Prompt chỉnh sửa ảnh', icon: SquarePen, group: 'Hình ảnh & Video', page: P(() => import('./pages/ImageEditPage')), desc: 'Sửa ảnh có sẵn' },
  { id: 'video', label: 'Prompt tạo video', icon: Film, group: 'Hình ảnh & Video', page: P(() => import('./pages/VideoPage')), desc: 'Video theo nền tảng' },
  { id: 'image-video', label: 'Prompt ảnh thành video', icon: ImagePlay, group: 'Hình ảnh & Video', page: P(() => import('./pages/ImageToVideoPage')), desc: 'Chuyển động từ ảnh' },
  { id: 'characters', label: 'Quản lý nhân vật', icon: Users, group: 'Hình ảnh & Video', page: P(() => import('./pages/project/CharactersPage')), desc: 'Hồ sơ nhân vật nhất quán' },
  { id: 'storyboard', label: 'Quản lý phân cảnh', icon: Clapperboard, group: 'Hình ảnh & Video', page: P(() => import('./pages/project/StoryboardPage')), desc: 'Kịch bản nhiều cảnh' },
  { id: 'audio', label: 'Âm thanh & giọng đọc', icon: AudioLines, group: 'Tạo Prompt', page: P(() => import('./pages/domain/AudioPage')), desc: 'Nhạc, giọng đọc, hiệu ứng' },
  { id: 'code', label: 'Prompt lập trình', icon: Code2, group: 'Tạo Prompt', page: P(() => import('./pages/domain/CodePage')), desc: 'Viết, sửa, giải thích mã' },
  { id: 'education', label: 'Prompt giáo dục', icon: GraduationCap, group: 'Tạo Prompt', page: P(() => import('./pages/domain/EducationPage')), desc: 'Giáo án, đề kiểm tra, phiếu học tập' },
  { id: 'admin', label: 'Prompt hành chính', icon: Landmark, group: 'Tạo Prompt', page: P(() => import('./pages/domain/AdminPage')), desc: 'Văn bản, báo cáo, kế hoạch' },
  { id: 'research', label: 'Nghiên cứu khoa học', icon: Microscope, group: 'Tạo Prompt', page: P(() => import('./pages/domain/ResearchPage')), desc: 'Đề cương, tổng quan, phương pháp' },
  { id: 'office', label: 'Word / Excel / PowerPoint', icon: FileSpreadsheet, group: 'Tạo Prompt', page: P(() => import('./pages/domain/OfficePage')), desc: 'Tài liệu văn phòng' },
  { id: 'poster', label: 'Poster / Infographic', icon: LayoutTemplate, group: 'Tạo Prompt', page: P(() => import('./pages/domain/PosterPage')), desc: 'Thiết kế truyền thông' },
  { id: 'upgrade', label: 'Nâng cấp Prompt', icon: Wand2, group: 'Công cụ', page: P(() => import('./pages/UpgradePage')), desc: 'Bổ sung cấu trúc còn thiếu' },
  { id: 'analyze', label: 'Phân tích & đánh giá', icon: Gauge, group: 'Công cụ', page: P(() => import('./pages/AnalyzePage')), desc: 'Chấm điểm 100 điểm' },
  { id: 'library', label: 'Thư viện Prompt', icon: Library, group: 'Dữ liệu', page: P(() => import('./pages/LibraryPage')), desc: 'Mẫu câu lệnh có sẵn' },
  { id: 'projects', label: 'Dự án của tôi', icon: FolderKanban, group: 'Dữ liệu', page: P(() => import('./pages/project/ProjectsPage')), desc: 'Dự án video, phiên bản' },
  { id: 'history', label: 'Lịch sử', icon: History, group: 'Dữ liệu', page: P(() => import('./pages/HistoryPage')), desc: 'Câu lệnh đã lưu' },
  { id: 'favorites', label: 'Yêu thích', icon: Heart, group: 'Dữ liệu', page: P(() => import('./pages/FavoritesPage')), desc: 'Câu lệnh đánh dấu' },
  { id: 'settings', label: 'Cài đặt', icon: Settings, group: 'Hệ thống', page: P(() => import('./pages/SettingsPage')), desc: 'Giao diện, sao lưu, nền tảng' },
  { id: 'guide', label: 'Hướng dẫn sử dụng', icon: BookOpen, group: 'Hệ thống', page: P(() => import('./pages/GuidePage')), desc: 'Cách dùng ứng dụng' },
];

export const ROUTE_MAP = new Map(ROUTES.map((r) => [r.id, r]));
export const GROUPS = [...new Set(ROUTES.map((r) => r.group))];
export { Archive };
