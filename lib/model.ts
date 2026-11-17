// Declarative description of every editable section. The admin UI (forms,
// lists) and the server-side form parser are both generated from this.
import { DEFAULT_UI } from './defaults';
import type { ListId, SingleId } from './types';

export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'image' | 'bool';

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  /** true -> stored as { vi, en } and edited with two inputs */
  localized?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
  required?: boolean;
  /** entered and shown as dd/mm/yyyy in the admin, stored as yyyy-mm-dd */
  date?: boolean;
  /** output settings for uploaded images */
  image?: { width: number; height?: number; format: 'webp' | 'jpeg'; prefix: string };
}

interface SectionBase {
  title: string;
  description: string;
  group: string;
  fields: Field[];
}
export interface SingleSection extends SectionBase {
  kind: 'single';
  id: SingleId;
}
export interface ListSection extends SectionBase {
  kind: 'list';
  id: ListId;
  /** fields shown as the row title / subtitle in the list view */
  titleField: string;
  subtitleField?: string;
  itemName: string;
}
export type Section = SingleSection | ListSection;

const UI_GROUP_LABELS: Record<string, string> = {
  nav: 'Thanh menu',
  a11y: 'Trợ năng',
  hero: 'Hero',
  card: 'Thẻ người chơi',
  profile: 'Mục Hồ sơ',
  perk: 'Nhãn đặc điểm',
  career: 'Mục Kinh nghiệm',
  edu: 'Học vấn',
  loadout: 'Mục Sở thích',
  partners: 'Mục Đối tác',
  contact: 'Mục Liên hệ',
  footer: 'Chân trang',
};

const uiFields: Field[] = Object.entries(DEFAULT_UI).map(([key, value]) => {
  const prefix = key.split('.')[0];
  return {
    name: key,
    label: `${UI_GROUP_LABELS[prefix] ?? prefix} · ${key}`,
    type: value.vi.length > 70 ? 'textarea' : 'text',
    localized: true,
  };
});

export const SECTIONS: Section[] = [
  {
    kind: 'single',
    id: 'profile',
    group: 'Hồ sơ',
    title: 'Thông tin chính',
    description: 'Tên, vị trí, câu giới thiệu ở đầu trang và ảnh trên thẻ người chơi.',
    fields: [
      { name: 'nickname', label: 'Biệt danh (chữ lớn ở hero)', type: 'text', required: true },
      { name: 'fullName', label: 'Họ và tên', type: 'text', localized: true, required: true },
      { name: 'birthDate', label: 'Ngày sinh', type: 'text', date: true, help: 'Định dạng ngày/tháng/năm, ví dụ 20/10/1998. Dùng để tính "Cấp" (tuổi) trên thẻ người chơi.', required: true },
      { name: 'role', label: 'Vị trí (dòng dưới tên)', type: 'text', localized: true },
      { name: 'roleShort', label: 'Vị trí rút gọn (thẻ người chơi)', type: 'text', localized: true },
      { name: 'location', label: 'Căn cứ (thẻ người chơi)', type: 'text', localized: true },
      { name: 'mainGame', label: 'Main game', type: 'text' },
      { name: 'status', label: 'Trạng thái', type: 'text', localized: true },
      { name: 'tagline', label: 'Câu giới thiệu ở hero', type: 'textarea', localized: true },
      {
        name: 'avatar',
        label: 'Ảnh đại diện',
        type: 'image',
        help: 'Ảnh dọc, tự động thu nhỏ về chiều rộng 900px và chuyển sang WebP.',
        image: { width: 900, format: 'webp', prefix: 'avatar' },
      },
    ],
  },
  {
    kind: 'list',
    id: 'info',
    group: 'Hồ sơ',
    title: 'Bảng thông tin',
    description: 'Các ô nhãn / giá trị trong mục Hồ sơ nhân vật.',
    itemName: 'ô thông tin',
    titleField: 'label',
    subtitleField: 'value',
    fields: [
      { name: 'label', label: 'Nhãn', type: 'text', localized: true, required: true },
      { name: 'value', label: 'Giá trị', type: 'text', localized: true, required: true },
    ],
  },
  {
    kind: 'list',
    id: 'bio',
    group: 'Hồ sơ',
    title: 'Giới thiệu',
    description: 'Các thẻ giới thiệu bản thân.',
    itemName: 'thẻ giới thiệu',
    titleField: 'title',
    subtitleField: 'text',
    fields: [
      { name: 'title', label: 'Tiêu đề', type: 'text', localized: true, required: true },
      { name: 'text', label: 'Nội dung', type: 'textarea', localized: true, required: true },
    ],
  },
  {
    kind: 'list',
    id: 'perks',
    group: 'Hồ sơ',
    title: 'Đặc điểm',
    description: 'Các thẻ Buff / Debuff.',
    itemName: 'đặc điểm',
    titleField: 'name',
    subtitleField: 'desc',
    fields: [
      {
        name: 'kind',
        label: 'Loại',
        type: 'select',
        options: [
          { value: 'buff', label: 'Buff (điểm mạnh)' },
          { value: 'debuff', label: 'Debuff (điểm yếu)' },
        ],
      },
      { name: 'name', label: 'Tên', type: 'text', localized: true, required: true },
      { name: 'desc', label: 'Mô tả', type: 'textarea', localized: true },
    ],
  },
  {
    kind: 'list',
    id: 'experiences',
    group: 'Kinh nghiệm',
    title: 'Kinh nghiệm làm việc',
    description: 'Xếp theo thứ tự hiển thị, mới nhất ở trên cùng.',
    itemName: 'kinh nghiệm',
    titleField: 'company',
    subtitleField: 'title',
    fields: [
      { name: 'company', label: 'Công ty', type: 'text', localized: true, required: true },
      { name: 'title', label: 'Chức vụ', type: 'text', localized: true },
      { name: 'from', label: 'Từ (mm/yyyy)', type: 'text' },
      { name: 'to', label: 'Đến (mm/yyyy)', type: 'text', help: 'Để trống nếu đang làm, trang sẽ hiện "Hiện tại".' },
      { name: 'game', label: 'Game đã vận hành', type: 'text', help: 'Nhiều game thì cách nhau bằng dấu phẩy. Có thể để trống.' },
    ],
  },
  {
    kind: 'list',
    id: 'skills',
    group: 'Kinh nghiệm',
    title: 'Kỹ năng',
    description: 'Tên kỹ năng và độ dài thanh mức độ.',
    itemName: 'kỹ năng',
    titleField: 'name',
    subtitleField: 'level',
    fields: [
      { name: 'name', label: 'Tên kỹ năng', type: 'text', localized: true, required: true },
      { name: 'level', label: 'Mức độ (0 - 100)', type: 'number' },
    ],
  },
  {
    kind: 'single',
    id: 'education',
    group: 'Kinh nghiệm',
    title: 'Học vấn',
    description: 'Thẻ Trình độ học vấn.',
    fields: [
      { name: 'school', label: 'Trường', type: 'text', localized: true, required: true },
      { name: 'period', label: 'Thời gian', type: 'text' },
      { name: 'degree', label: 'Hệ đào tạo', type: 'text', localized: true },
      { name: 'faculty', label: 'Khoa', type: 'text', localized: true },
      { name: 'major', label: 'Chuyên ngành', type: 'text', localized: true },
    ],
  },
  {
    kind: 'list',
    id: 'games',
    group: 'Sở thích',
    title: 'Game yêu thích',
    description: 'Các thẻ game trong mục Game & Sở thích.',
    itemName: 'game',
    titleField: 'name',
    subtitleField: 'genre',
    fields: [
      { name: 'name', label: 'Tên game', type: 'text', required: true },
      { name: 'genre', label: 'Thể loại', type: 'text', localized: true },
      { name: 'note', label: 'Mô tả', type: 'textarea', localized: true },
    ],
  },
  {
    kind: 'list',
    id: 'hobbies',
    group: 'Sở thích',
    title: 'Sở thích',
    description: 'Các thẻ sở thích.',
    itemName: 'sở thích',
    titleField: 'label',
    subtitleField: 'desc',
    fields: [
      {
        name: 'icon',
        label: 'Biểu tượng',
        type: 'select',
        options: [
          { value: 'anime', label: 'Ngôi sao (anime)' },
          { value: 'music', label: 'Nốt nhạc' },
          { value: 'game', label: 'Tay cầm chơi game' },
        ],
      },
      { name: 'label', label: 'Tên', type: 'text', localized: true, required: true },
      { name: 'desc', label: 'Mô tả', type: 'textarea', localized: true },
    ],
  },
  {
    kind: 'list',
    id: 'partners',
    group: 'Đối tác & Liên hệ',
    title: 'Dịch vụ đề xuất',
    description: 'Các link affiliate.',
    itemName: 'dịch vụ',
    titleField: 'name',
    subtitleField: 'category',
    fields: [
      { name: 'name', label: 'Tên dịch vụ', type: 'text', required: true },
      { name: 'url', label: 'Link (kèm mã affiliate)', type: 'text', required: true },
      { name: 'category', label: 'Loại dịch vụ', type: 'text', localized: true },
      { name: 'desc', label: 'Mô tả', type: 'textarea', localized: true },
      { name: 'tags', label: 'Nhãn', type: 'text', help: 'Cách nhau bằng dấu phẩy, ví dụ: VPS, Domain, Hosting' },
    ],
  },
  {
    kind: 'list',
    id: 'contacts',
    group: 'Đối tác & Liên hệ',
    title: 'Liên hệ',
    description: 'Các thẻ liên hệ: điện thoại, email, mạng xã hội.',
    itemName: 'liên hệ',
    titleField: 'label',
    subtitleField: 'display',
    fields: [
      {
        name: 'type',
        label: 'Loại (quyết định biểu tượng)',
        type: 'select',
        options: [
          { value: 'phone', label: 'Điện thoại' },
          { value: 'email', label: 'Email' },
          { value: 'facebook', label: 'Facebook' },
          { value: 'steam', label: 'Steam' },
          { value: 'link', label: 'Link khác' },
        ],
      },
      { name: 'label', label: 'Nhãn', type: 'text', localized: true, required: true },
      { name: 'display', label: 'Nội dung hiển thị', type: 'text', required: true },
      { name: 'href', label: 'Link khi bấm nút', type: 'text', help: 'Ví dụ: tel:+84777661179, mailto:ten@gmail.com hoặc https://...', required: true },
      { name: 'action', label: 'Chữ trên nút', type: 'text', localized: true },
      { name: 'copy', label: 'Nội dung khi bấm "Sao chép"', type: 'text' },
    ],
  },
  {
    kind: 'single',
    id: 'seo',
    group: 'Cài đặt',
    title: 'SEO & Chia sẻ',
    description: 'Tiêu đề, mô tả và ảnh hiển thị trên Google, Facebook, Zalo.',
    fields: [
      { name: 'siteUrl', label: 'Địa chỉ website', type: 'text', help: 'Ví dụ: https://genta.vn (không có dấu / ở cuối). Bắt buộc phải đúng thì ảnh chia sẻ trên Facebook / Zalo mới hiện.' },
      { name: 'siteName', label: 'Tên website', type: 'text' },
      { name: 'title', label: 'Tiêu đề trang', type: 'text', localized: true, help: 'Nên dưới 60 ký tự.', required: true },
      { name: 'description', label: 'Mô tả', type: 'textarea', localized: true, help: 'Nên từ 120 đến 160 ký tự.' },
      { name: 'keywords', label: 'Từ khoá', type: 'text', localized: true, help: 'Cách nhau bằng dấu phẩy.' },
      {
        name: 'ogImage',
        label: 'Ảnh chia sẻ (thumbnail)',
        type: 'image',
        help: 'Tự động cắt về 1200 x 630 và nén JPG, đúng chuẩn Facebook / Zalo.',
        image: { width: 1200, height: 630, format: 'jpeg', prefix: 'og' },
      },
      { name: 'ogImageAlt', label: 'Mô tả ảnh chia sẻ', type: 'text', localized: true },
      { name: 'facebookAppId', label: 'Facebook App ID', type: 'text', help: 'Không bắt buộc. Điền để hết cảnh báo fb:app_id trong công cụ gỡ lỗi của Facebook.' },
      { name: 'googleVerification', label: 'Mã xác minh Google Search Console', type: 'text', help: 'Không bắt buộc.' },
      { name: 'indexable', label: 'Cho phép Google lập chỉ mục trang', type: 'bool' },
    ],
  },
  {
    kind: 'single',
    id: 'ui',
    group: 'Cài đặt',
    title: 'Chữ trên giao diện',
    description: 'Tiêu đề các mục, nhãn nút bấm và các câu dẫn.',
    fields: uiFields,
  },
];

export function findSection(id: string): Section | undefined {
  return SECTIONS.find((section) => section.id === id);
}

export const SECTION_GROUPS: string[] = [...new Set(SECTIONS.map((section) => section.group))];
