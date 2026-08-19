import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

function body(text: string, heading?: string) {
  const content: object[] = [];
  if (heading) {
    content.push({
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: heading }],
    });
  }
  content.push({
    type: "paragraph",
    content: [{ type: "text", text }],
  });
  return JSON.stringify({ type: "doc", content });
}

async function upsertUser(
  username: string,
  email: string,
  name: string,
  role: "ADMIN" | "MOD"
) {
  const passwordHash = await hashPassword("123456");
  return prisma.user.upsert({
    where: { email },
    update: { username, passwordHash, name, role },
    create: { username, email, passwordHash, name, role },
  });
}

async function main() {
  const bsAn = await upsertUser(
    "bsan",
    "bsan@drheart.local",
    "BS.CKII Ân",
    "ADMIN"
  );
  const bsNghi = await upsertUser(
    "bsnghi",
    "bsnghi@drheart.local",
    "BS Nghi",
    "MOD"
  );

  const demoArticles = [
    {
      slug: "demo-trai-tim-mau-vang",
      title: "[DEMO] Trái tim màu vàng và 7 chú lùn siêu âm",
      category: "THU_VIEN_BENH_HOC" as const,
      keywords: ["VSD", "siêu âm tim", "bẩm sinh"],
      viewCount: 1280,
      authorId: bsAn.id,
      reviewerId: bsAn.id,
      status: "PUBLISHED" as const,
      readTimeMinutes: 3,
      takeaways: [
        "Đây là bài demo — nội dung không phải y văn thật.",
        "Hình minh họa lấy ngẫu nhiên từ internet.",
        "Dùng để xem layout bài viết trông thế nào.",
      ],
      bodyText:
        "Lorem ipsum dolor sit amet, đây là đoạn văn demo cho phụ huynh đọc thử. Trái tim trong ảnh có thể không giống trái tim thật — đừng lo, bác sĩ sẽ thay nội dung sau.",
      image: "https://picsum.photos/seed/heart1/800/450",
      caption: "Hình demo — trái tim pixel không có thật",
    },
    {
      slug: "demo-banh-mi-sau-mo",
      title: "[DEMO] Chế độ ăn bánh mì sau mổ (đừng tin bài này)",
      category: "CHAM_SOC_DIEU_TRI" as const,
      keywords: ["dinh dưỡng", "sau mổ", "chăm sóc"],
      viewCount: 540,
      authorId: bsAn.id,
      reviewerId: bsAn.id,
      status: "PUBLISHED" as const,
      readTimeMinutes: 4,
      takeaways: [
        "Demo mục chăm sóc — không áp dụng thực tế.",
        "Quick takeaway box hiển thị ở đầu bài.",
        "Cuộn xuống xem phần thân bài và hình ảnh.",
      ],
      bodyText:
        "Sau phẫu thuật tim, trẻ cần dinh dưỡng hợp lý. Bài này chỉ minh họa giao diện — nội dung bánh mì pate là ví dụ vô nghĩa có chủ đích.",
      image: "https://picsum.photos/seed/bread2/800/450",
      caption: "Ảnh bánh mì — hoàn toàn không liên quan tim mạch",
    },
    {
      slug: "demo-phac-do-cho-meo",
      title: "[DEMO] Phác đồ can thiệp cho mèo con (chuyên gia ơi đừng tin)",
      category: "GOI_CHUYEN_GIA" as const,
      keywords: ["VSD", "phác đồ", "can thiệp"],
      viewCount: 320,
      authorId: bsNghi.id,
      reviewerId: bsAn.id,
      status: "PUBLISHED" as const,
      readTimeMinutes: 6,
      takeaways: [
        "Góc chuyên gia — tag màu tím than.",
        "Accordion phác đồ mở ở cuối bài.",
        "Viết bởi BS Nghi, duyệt bởi BS Ân.",
      ],
      bodyText:
        "Phần này dành cho bác sĩ đọc thử layout học thuật. Nội dung về mèo là placeholder — sẽ được thay bằng guideline AHA/ESC thật.",
      proText: "Chỉ định mèo type A: cho ăn cá, không cho uống cà phê. (Demo vui vui thôi nhé.)",
      image: "https://picsum.photos/seed/cat3/800/450",
      caption: "Siêu âm mèo — minh họa demo",
    },
    {
      slug: "demo-cau-chuyen-khoai-lang",
      title: "[DEMO] Hành trình vượt qua nỗi sợ khoai lang",
      category: "TRUYEN_CAM_HUNG" as const,
      keywords: ["truyền cảm hứng", "phụ huynh"],
      authorId: bsNghi.id,
      status: "PENDING_REVIEW" as const,
      readTimeMinutes: 5,
      takeaways: [
        "Bài chờ duyệt — BS Ân sẽ thấy trong CMS.",
        "Mod Nghi gửi lên, chưa public.",
        "Thử đăng nhập bsan để duyệt bài này.",
      ],
      bodyText:
        "Câu chuyện truyền cảm hứng demo. Bé nhà em từng sợ khoai lang, giờ ăn hết cả nồi. (Nội dung giả để test workflow duyệt bài.)",
      image: "https://picsum.photos/seed/potato4/800/450",
      caption: "Khoai lang chiến thắng",
    },
    {
      slug: "demo-nhap-luc-3h-sang",
      title: "[DEMO] Nháp lúc 3h sáng — đừng publish",
      category: "THU_VIEN_BENH_HOC" as const,
      keywords: ["VSD", "nháp"],
      authorId: bsNghi.id,
      status: "DRAFT" as const,
      readTimeMinutes: 2,
      takeaways: [
        "Bản nháp của mod — chỉ mình Nghi thấy.",
        "Admin cũng thấy nếu vào danh sách.",
        "Test trạng thái DRAFT.",
      ],
      bodyText: "Nội dung nháp viết lúc não không hoạt động. Xóa hoặc sửa thoải mái.",
      image: "https://picsum.photos/seed/night5/800/450",
      caption: "3h sáng vibes",
    },
  ];

  for (const a of demoArticles) {
    const keywords = JSON.stringify(a.keywords ?? []);
    await prisma.article.upsert({
      where: { slug: a.slug },
      update: {
        title: a.title,
        status: a.status,
        quickTakeaways: JSON.stringify(a.takeaways),
        keywords,
        viewCount: a.viewCount ?? 0,
        body: body(a.bodyText, "Nội dung chính"),
      },
      create: {
        slug: a.slug,
        title: a.title,
        category: a.category,
        audience: "PARENTS",
        quickTakeaways: JSON.stringify(a.takeaways),
        keywords,
        viewCount: a.viewCount ?? 0,
        body: body(a.bodyText, "Nội dung chính"),
        professionalSection: a.proText
          ? body(a.proText, "Góc chuyên môn (demo)")
          : null,
        status: a.status,
        readTimeMinutes: a.readTimeMinutes,
        guidelineVersion: "Demo 2026",
        authorId: a.authorId,
        reviewerId: "reviewerId" in a && a.reviewerId ? a.reviewerId : null,
        lastReviewedAt: a.status === "PUBLISHED" ? new Date() : null,
        publishedAt: a.status === "PUBLISHED" ? new Date() : null,
        references: {
          create: [
            {
              citation: "Demo Reference — không phải y văn thật",
              source: "Khác",
            },
          ],
        },
        media: {
          create: [
            {
              url: a.image,
              caption: a.caption,
              alt: "Hình minh họa demo",
            },
          ],
        },
      },
    });
  }

  const allKeywords = [
    ...new Set(demoArticles.flatMap((a) => a.keywords ?? [])),
  ];
  for (const name of allKeywords) {
    await prisma.keyword.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log("Seed OK:");
  console.log("  Admin: bsan / 123456");
  console.log("  Mod:   bsnghi / 123456");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
