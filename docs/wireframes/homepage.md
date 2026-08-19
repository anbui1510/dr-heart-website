# Wireframe — Homepage (`/`)

## Desktop layout

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [♥ Dr.Heart]  Trang chủ  Bệnh học ▼  Chăm sóc ▼  Chuyên gia  Câu chuyện │
│                                              [🔍 Tìm bệnh lý, triệu chứng]│
├─────────────────────────────────────────────────────────────────────────┤
│  HERO: Ảnh BS + "Kiến thức tim bẩm sinh từ chuyên gia bạn tin tưởng"   │
│  [ Khám phá Thư viện ]  [ Liên hệ tư vấn ]                             │
│                                                                         │
│  ⚠ ĐIỂM TIN: Dấu hiệu sớm tim bẩm sinh ở trẻ                          │
│                                                                         │
│  [ Dành cho Phụ huynh ]    [ Dành cho Nhân viên Y tế ]                 │
│                                                                         │
│  BÀI VIẾT NỔI BẬT (3 cards)                                            │
│  CHUYÊN MỤC: Bệnh học | Chăm sóc | Chuyên gia | Câu chuyện             │
├─────────────────────────────────────────────────────────────────────────┤
│ FOOTER: Về BS | Liên hệ | Disclaimer | Đăng nhập chuyên gia            │
└─────────────────────────────────────────────────────────────────────────┘
```

## Mobile (<768px)

- Nav → hamburger
- Search full-width dưới header
- Hero stack dọc
- Cards 1 cột

## Component map

| Vùng | Component |
|------|-----------|
| Header | `SiteHeader` |
| Hero | `HeroSection` |
| Alert banner | `FeaturedAlert` |
| Audience cards | `AudienceCards` |
| Articles | `ArticleCard` grid |
| Footer | `SiteFooter` |
