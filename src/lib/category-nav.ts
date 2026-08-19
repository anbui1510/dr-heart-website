import type { ArticleCategory } from "@prisma/client";

export interface CategorySection {
  slug: string;
  category: ArticleCategory;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
}

export const CATEGORY_SECTIONS: CategorySection[] = [
  {
    slug: "benh-hoc",
    category: "THU_VIEN_BENH_HOC",
    label: "Bệnh học cộng đồng",
    shortLabel: "Bệnh học",
    icon: "📚",
    description: "Kiến thức bệnh lý tim bẩm sinh dễ hiểu dành cho phụ huynh",
  },
  {
    slug: "cham-soc",
    category: "CHAM_SOC_DIEU_TRI",
    label: "Hướng dẫn chăm sóc",
    shortLabel: "Chăm sóc",
    icon: "💊",
    description: "Chế độ dinh dưỡng, theo dõi và chăm sóc sau can thiệp",
  },
  {
    slug: "chuyen-gia",
    category: "GOI_CHUYEN_GIA",
    label: "Phác đồ chuyên sâu",
    shortLabel: "Chuyên gia",
    icon: "🔬",
    description: "Phác đồ điều trị, ca lâm sàng và tài liệu y văn",
  },
  {
    slug: "cau-chuyen",
    category: "TRUYEN_CAM_HUNG",
    label: "Truyền cảm hứng",
    shortLabel: "Câu chuyện",
    icon: "❤️",
    description: "Phụ huynh chia sẻ hành trình — đăng nhập Google để gửi bài, chuyên gia sẽ duyệt trước khi đăng",
  },
];

export function getCategorySection(slug: string) {
  return CATEGORY_SECTIONS.find((s) => s.slug === slug);
}

export function getCategorySectionByCategory(category: ArticleCategory) {
  return CATEGORY_SECTIONS.find((s) => s.category === category);
}

export function categoryHref(slug: string) {
  return `/chuyen-muc/${slug}`;
}
