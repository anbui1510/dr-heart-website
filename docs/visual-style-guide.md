# Visual Style Guide — Dr. Heart

> Nguồn tham chiếu duy nhất cho UI trang công khai. Mọi component Phase 1 phải tuân theo guide này.

## Triết lý thiết kế

- **Giảm lo âu cho phụ huynh**: không gian thoáng, màu dịu, hình ảnh ấm áp — tránh đỏ gắt, stock photo giả tạo.
- **Tin cậy y khoa**: bố cục rõ ràng, metadata kiểm duyệt luôn hiển thị, references bắt buộc.
- **Hai luồng độc giả**: cùng brand, khác tone — phụ huynh (ấm, đơn giản) vs chuyên gia (trực diện, học thuật).

## Hệ thống màu (60/30/10)

| Vai trò | Token | Hex | Dùng cho |
|---------|-------|-----|----------|
| Primary 60% | `--color-primary` | `#1e3a5f` | Header, heading, nav active |
| Primary light | `--color-primary-light` | `#2d5986` | Hover nav, subheading |
| Healing | `--color-teal` | `#5eb8b8` | Icon, link hover, viền accent |
| Soft box | `--color-teal-soft` | `#e8f4f4` | Quick Takeaway, callout nhẹ |
| Neutral 30% | `--color-bg` | `#fafafa` | Nền trang |
| Surface | `--color-surface` | `#ffffff` | Card, article body |
| Text | `--color-text` | `#1a1a2e` | Body copy |
| Text muted | `--color-text-muted` | `#64748b` | Metadata, disclaimer |
| Accent 10% | `--color-accent` | `#3b82f6` | CTA "Đọc tiếp", "Tải tài liệu" |
| Warn soft | `--color-accent-warn` | `#f59e0b` | Red flag box |
| Pro tag | `--color-pro` | `#4c1d95` | Nhãn "Phác đồ chuyên sâu" |
| Community tag | `--color-community` | `#1e40af` | Nhãn "Bệnh học cộng đồng" |

**Không dùng**: `#ef4444` (đỏ alarm), gradient chói, nền tối toàn trang.

## Typography

| Element | Size | Weight | Line-height |
|---------|------|--------|-------------|
| H1 | 32–40px (mobile 28px) | 700 | 1.2 |
| H2 | 24px | 600 | 1.3 |
| H3 | 20px | 600 | 1.4 |
| Body | 16–18px | 400 | 1.75 |
| Caption | 13–14px | 400 | 1.6 |
| Metadata | 14px | 500 | 1.5 |

- Font: `'Inter', 'Segoe UI', system-ui, sans-serif`
- Max-width body: **720px**
- Letter-spacing heading: `-0.02em`

## Spacing, bo góc & shadow

```
--space-xs: 4px    --radius-sm: 6px     --shadow-sm: 0 1px 3px rgba(30,58,95,0.08)
--space-sm: 8px    --radius-md: 12px    --shadow-md: 0 4px 12px rgba(30,58,95,0.10)
--space-md: 16px   --radius-lg: 16px    --shadow-lg: 0 8px 24px rgba(30,58,95,0.12)
--space-lg: 24px
--space-xl: 32px
--space-2xl: 48px
--space-3xl: 64px
```

## Imagery

- Ảnh BS: chân dung thân thiện, áo blouse trắng
- Minh họa tim: vector flat 2D, navy + teal
- Tránh stock photo generic
- Icon: Lucide, stroke 1.5px
- Logo: icon tim + "Dr. Heart"

## Phân biệt 2 luồng độc giả

| Thuộc tính | Phụ huynh | Chuyên gia |
|------------|-----------|------------|
| Category tag | Xanh `#1e40af` | Tím `#4c1d95` |
| Tone | Đồng cảm, trấn an | Học thuật |
| Layout | Takeaways + Red flags | Accordion + bảng + references |
