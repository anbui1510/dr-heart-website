# Wireframe — Article (`/bai-viet/[slug]`)

## Layout

```
Breadcrumb: Trang chủ > Thư viện bệnh học > VSD
[CategoryTag]
H1: Tiêu đề bài viết
[MedicalMetadata: avatar, BS, ngày cập nhật, thời gian đọc]
[QuickTakeawayBox]
[ArticleBody max-width 720px]
  - H2/H3 sections
  - MediaBlock (vector + caption)
  - RedFlagBox
[ProfessionalAccordion - collapsed]
[MedicalDisclaimer]
[ReferencesList]
[RelatedArticles x3]
[SiteFooter]
```

## Component map

| Block | Component |
|-------|-----------|
| Breadcrumb | `Breadcrumb` |
| Tag | `CategoryTag` |
| Metadata | `MedicalMetadata` |
| Takeaways | `QuickTakeawayBox` |
| Body | `ArticleContent` (TipTap render) |
| Warning | `RedFlagBox` |
| Pro section | `ProfessionalAccordion` |
| Disclaimer | `MedicalDisclaimer` |
| References | `ReferencesList` |
| Related | `RelatedArticles` |

## Mobile

- Metadata stack dọc
- Accordion full-width
- Related 1 cột
