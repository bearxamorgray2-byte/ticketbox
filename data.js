// =====================================================================
//  DỮ LIỆU TRANG – sửa nội dung ở đây.
//  EVENT  : thông tin sự kiện + hạng vé (sau này lấy từ API /api/event)
//  CONTENT: nội dung các section. Trường để "" (hoặc mảng rỗng) sẽ tự ẩn.
//  Ảnh: để image: "" → hiện khung placeholder.
//
//  Luật nội dung: nói về kỹ thuật, tư duy, xu hướng Douyin, chuẩn quốc tế;
//  không gắn cô dâu/mùa cưới; mùa 2024 ghi "hơn 1.000 khách mời"; không nói số vé đã bán.
//  Ô [ … ] / "Đang cập nhật" = thông tin đợt III chưa có.
// =====================================================================

// Danh sách ảnh tác phẩm trong assets/works/<slug>/NN.webp
const W = (slug, nums) => nums.map((n) => `assets/works/${slug}/${String(n).padStart(2, "0")}.webp`);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Ảnh sự kiện mùa I / II (assets/events = bản rõ, assets/bg = bản nhỏ đã làm mờ cho nền)
const EVENT_PHOTOS = { i: ["i-01.webp","i-02.webp","i-03.webp","i-04.webp","i-05.webp","i-06.webp","i-07.webp","i-08.webp","i-09.webp","i-10.webp","i-11.webp","i-12.webp","i-13.webp","i-14.webp","i-15.webp","i-16.webp","i-17.webp","i-18.webp","i-19.webp","i-20.webp","i-21.webp","i-22.webp","i-23.webp","i-24.webp","i-25.webp","i-26.webp","i-27.webp","i-28.webp","i-29.webp","i-30.webp","i-31.webp","i-32.webp","i-33.webp","i-34.webp","i-35.webp","i-36.webp"], ii: ["ii-01.webp","ii-02.webp","ii-03.webp","ii-04.webp","ii-05.webp","ii-06.webp","ii-07.webp","ii-08.webp","ii-09.webp","ii-10.webp","ii-11.webp","ii-12.webp","ii-13.webp","ii-14.webp","ii-15.webp","ii-16.webp","ii-17.webp","ii-18.webp","ii-19.webp","ii-20.webp","ii-21.webp","ii-22.webp","ii-23.webp","ii-24.webp","ii-25.webp","ii-26.webp","ii-27.webp","ii-28.webp","ii-29.webp","ii-30.webp","ii-31.webp","ii-32.webp","ii-33.webp"] };
const ALL_EVENT_PHOTOS = [...EVENT_PHOTOS.i, ...EVENT_PHOTOS.ii];

window.EVENT = {
  name: "SIGNATURE DOUYIN III",
  slug: "signaturedouyinIII",
  date: "", // [ngày] dạng "2027-03-20"
  startTime: "", // [giờ check-in] dạng "08:00"
  endTime: "",
  venueName: "", // [tên hội trường]
  venueAddress: "", // [địa chỉ]
  // Giá & số lượng: đang để tạm theo đợt II – chốt giá đợt III rồi sửa
  tiers: [
    { code: "DIAMOND", name: "Diamond", area: "Khu vực ghế VIP", price: 3000000, quantity: 400, remaining: 400 },
    { code: "GOLD", name: "Gold", area: "Khu vực vé Central", price: 2000000, quantity: 400, remaining: 400 },
    { code: "SILVER", name: "Silver", area: "Khu vực vé Standard", price: 1500000, quantity: 400, remaining: 400 },
  ],
  maxPerOrder: 20,
  maxPerPhone: 20,
  discounts: [
    { minQuantity: 5, percent: 5 },
    { minQuantity: 10, percent: 10 },
  ],
  partnerPercent: 25,
  holdMinutes: 30,
  bank: "",
  bankAccount: "",
  accountName: "",
};

window.CONTENT = {
  // Nền trang: ảnh sự kiện nhỏ, mờ, xoay, đặt ngẫu nhiên – mỗi lần vào là một bản khác
  background: {
    images: ALL_EVENT_PHOTOS.map((f) => `assets/bg/${f}`),
    cell: 250, // kích thước ô lưới (px) – nhỏ hơn = dày hơn
    fill: 0.6, // tỉ lệ ô có ảnh (0–1)
    size: [80, 170], // chiều rộng ảnh nhỏ nhất / lớn nhất (px)
    rotate: 28, // góc xoay tối đa (độ, cả 2 chiều)
    opacity: [0.1, 0.26], // độ hiện nhỏ nhất / lớn nhất (ở mép trang); giữa trang tự giảm để dễ đọc chữ
  },
  brand: { name: "Chau Quang Vinh Makeup Academy", url: "#", logo: "" },

  // ---------- 5.1 Phần đầu trang ----------
  hero: {
    overline: "International Workshop",
    kicker: "Workshop Makeup Quốc Tế",
    subtitle: "Workshop makeup quốc tế cùng các chuyên gia makeup hàng đầu Trung Quốc. Thời gian và địa điểm đang cập nhật.",
    coverExperts: ["liu-jing-ying", "luo-jing", "xiao-ma-ge", "chau-quang-vinh"],
    // Khách mời bí ẩn hiện ở thẻ vé (sau các lão sư). Khi công bố: thêm lão sư vào faculty + coverExperts rồi xoá dòng ở đây
    coverMystery: [
      { name: "Bí Ẩn", nameZh: "神秘嘉宾" },
      { name: "Bí Ẩn", nameZh: "神秘嘉宾" },
    ],
    // Căn ảnh ở thẻ vé cho mọi người cao bằng nhau, lấy Liu Jing Ying làm mốc:
    // [tỉ lệ thu/phóng, dịch dọc (phần của chiều cao khung, âm = lên trên)]
    coverFit: { "luo-jing": [0.81, -0.082], "xiao-ma-ge": [0.88, -0.018], "chau-quang-vinh": [1, -0.072] },
    bannerLabel: "",
    bannerTitle: "",
  },
  highlights: [
    "Workshop xuyên suốt trong ngày",
    "Vé điện tử QR gửi qua email",
    "Chứng nhận tham dự workshop quốc tế",
  ],

  // ---------- 5.2 Về sự kiện ----------
  about: {
    kicker: "Signature Douyin III",
    title: "Sự Trở Lại Được Mong Chờ",
    paragraphs: [
      "Sau thành công của Signature Douyin 2024 và Signature Douyin II, Signature Douyin chính thức trở lại Việt Nam với phiên bản thứ 3, được đầu tư lớn hơn, chỉn chu hơn và mang đến những xu hướng makeup mới nhất từ Trung Quốc.",
      // Khi chốt lão sư có thể đổi thành: "…quy tụ 3 chuyên gia hàng đầu Trung Quốc: Liu Jing Ying, Luo Jing và Xiao Ma Ge…"
      "Signature Douyin III quy tụ các chuyên gia makeup hàng đầu Trung Quốc, cùng xuất hiện tại Việt Nam trong một sân khấu đặc biệt dành cho cộng đồng Makeup Artist.",
      "Châu Quang Vinh là nhà sáng lập Signature Douyin, người kết nối các chuyên gia makeup hàng đầu Trung Quốc với cộng đồng Makeup Artist tại Việt Nam.",
      "Không chỉ là một workshop để xem những layout đẹp, đây là một ngày để quan sát trực tiếp, cập nhật xu hướng, mở rộng tư duy thẩm mỹ và tìm thêm cảm hứng cho hành trình làm nghề.",
    ],
    facts: [
      { label: "Thời gian", value: "Đang cập nhật" }, // [ngày]
      { label: "Check-in", value: "Đang cập nhật" }, // [giờ]
    ],
    note: "Workshop diễn ra xuyên suốt trong ngày và kết thúc sau khi các chuyên gia hoàn thành toàn bộ layout.",
    memory:
      "Từ Signature Douyin 2024 đến Signature Douyin II, mỗi mùa là một sân khấu nơi cộng đồng Makeup Artist Việt Nam được quan sát trực tiếp những người đang tạo ra xu hướng Douyin. Signature Douyin III sẽ viết tiếp câu chuyện ấy.",
    // Ảnh toàn cảnh hội trường mùa I – chọn ngẫu nhiên 1 ảnh mỗi lần vào
    image: ["i-05.webp", "i-10.webp", "i-11.webp", "i-12.webp", "i-30.webp", "i-34.webp", "i-35.webp"].map((f) => `assets/events/${f}`),
    imageCaption: "Signature Douyin 2024",
    motto: ["Một sân khấu", "Bốn chuyên gia", "Một ngày"], // đổi theo số chuyên gia đợt III
    cta: "Chọn hạng vé của bạn",
  },

  // ---------- 2. Dấu ấn sự kiện ----------
  legacy: {
    kicker: "Dấu ấn",
    title: "Dấu Ấn Signature Douyin",
    seasons: [
      {
        label: "Mùa 1 · 23/8/2024",
        name: "Signature Douyin 2024",
        slogan: "Khởi tạo & Dẫn đầu",
        image: EVENT_PHOTOS.i.map((f) => `assets/events/${f}`), // nhiều ảnh → chọn ngẫu nhiên
        experts: ["Liu Jing Ying", "A May", "FanJi (Ye Zi)", "Lin Zhen"],
        points: [
          "Lần đầu tiên các lão sư hàng đầu Trung Quốc cùng chia sẻ trên một sân khấu tại Việt Nam.",
          "Trung tâm Hội nghị ADORA, TP.HCM, ngày 23/8/2024.",
          "Chương trình kéo dài đến 22:00 cùng đông đảo Makeup Artist và Hair Stylist từ khắp cả nước.",
        ],
      },
      {
        label: "Mùa 2 · 07/12/2026",
        name: "Signature Douyin II",
        slogan: "Sự Trở Lại Được Mong Chờ",
        image: "assets/events/ii-33.webp", // cố định: người mẫu nón đen, đầm xanh (Drive: SIGNATURE DOUYIN II)
        experts: ["Liu Jing Ying", "Kang Kang", "Luo Jing", "Châu Quang Vinh", "Xiao Ma Ge", "Diễn giả khách mời: Cô Mai"],
        points: [
          "Trung tâm Hội nghị Capella Parkview, TP.HCM, ngày 07/12/2026.",
          "Năm chuyên gia trên một sân khấu, cùng hơn 1.000 khách mời là Makeup Artist trên khắp cả nước.",
          "Người mẫu chuyên nghiệp do các lão sư mang từ Trung Quốc sang.",
          "Workshop diễn ra xuyên suốt trong ngày, kết thúc khi các chuyên gia hoàn thành toàn bộ layout.",
          "Vé điện tử QR, chứng nhận tham dự workshop quốc tế.",
        ],
      },
    ],
  },

  // ---------- 3. Lịch sử phát triển ----------
  journey: {
    kicker: "Lịch sử phát triển",
    title: "Hành Trình Signature Douyin",
    items: [
      {
        when: "2023",
        title: "Khởi đầu ý tưởng",
        points: [
          "Liu Jing Ying sang Việt Nam dự workshop The Singing Hair (chị Hằng Thúy Nguyễn tổ chức).",
          "Đây là khởi đầu cho ý tưởng đưa các lão sư Douyin về Việt Nam.",
        ],
        hidden: true, // NỘI BỘ: cân nhắc trước khi đăng → đổi thành false để hiện
      },
      {
        when: "23/8/2024",
        title: "Signature Douyin 2024",
        points: [
          "Chau Quang Vinh Makeup Academy tổ chức, với vai trò đại diện SIGNART tại Việt Nam.",
          "4 lão sư Trung Quốc, tại Trung tâm Hội nghị ADORA, TP.HCM.",
          "Slogan “Khởi tạo & Dẫn đầu”.",
          "Workshop makeup lớn bậc nhất Việt Nam.",
        ],
        photos: EVENT_PHOTOS.i.map((f) => `assets/events/${f}`), // 3 ảnh ngẫu nhiên xếp hình quạt
      },
      {
        when: "2025 – 2026",
        title: "Thầy Châu Quang Vinh đứng lớp quốc tế",
        points: [
          "Đứng lớp các workshop tại Trùng Khánh, Hồ Nam, Nam Ninh (Trung Quốc).",
          "Khách mời đối tác show SIGNART tại Vũ Hán.",
          "Workshop Refine Your Sense 3.0 tại Malaysia (30/4/2026).",
          "Masterclass Liu Jing Ying × Chau Quang Vinh tại Việt Nam (6/2026).",
          "Đại sứ thương hiệu khu vực Đông Nam Á của học viện SIGNART.",
        ],
        figure: "assets/figures/model-hat.webp", // người mẫu nón đen (ảnh gốc phông tối, viền đã làm mờ dần vào nền)
      },
      {
        when: "07/12/2026",
        title: "Signature Douyin II",
        points: [
          "Năm chuyên gia (4 lão sư Trung Quốc và thầy Châu Quang Vinh), thêm diễn giả khách mời Cô Mai.",
          "Hơn 1.000 khách mời, tại Capella Parkview, TP.HCM.",
          "Lần đầu bán vé online, thanh toán tự động, vé QR, soát vé bằng điện thoại.",
        ],
        photos: EVENT_PHOTOS.ii.map((f) => `assets/events/${f}`),
      },
      {
        when: "Sắp diễn ra", // [Ngày]
        title: "Signature Douyin III",
        points: ["Lão sư & địa điểm: đang cập nhật."], // [Lão sư] · [Địa điểm]
        current: true,
      },
    ],
  },

  // ---------- 1. Các chuyên gia ----------
  // Avatar đã tách nền nằm trong assets/avatars/ (có sẵn cả kang-kang.webp nếu cần thêm lão sư Kang Kang)
  faculty: {
    kicker: "Chuyên gia & Tác phẩm",
    title: "Các Chuyên Gia",
    intro: "",
    worksPerGuest: 10, // số tác phẩm lấy ngẫu nhiên cho mỗi chuyên gia
    guests: [
      {
        id: "liu-jing-ying",
        name: "LIU JING YING",
        nameZh: "刘晶莹",
        nameVi: "Lưu Tinh Oánh · “Tinh Oánh lão sư”",
        image: "assets/avatars/liu-jing-ying.webp", // avatar đã tách nền
        works: W("liu-jing-ying", range(1, 30).filter((n) => n !== 28)),
        badge: { zh: "SIGNART 上善风尚", vi: "SIGNART Thượng Thiện Phong Thượng" },
        role: { zh: "晶莹老师 / MENTOR", vi: "Giảng viên / Tinh Oánh (Jingying)" },
        intro:
          "Một cái tên mà rất nhiều bạn đã lưu layout về máy, có khi chưa biết đó là ai: lão sư Liu Jing Ying, học trò thường gọi là Tinh Oánh lão sư. Cô là Giám đốc nghệ thuật của học viện SIGNART, người khởi tạo nhiều trend Douyin mà cộng đồng makeup ở Trung Quốc và khắp châu Á vẫn đang học theo. Ra tới sân khấu quốc tế, cô là giám đốc thiết kế cho show diễn quốc tế đầu tiên của SIGNART tại Tuần lễ Thời trang Cao cấp Paris, chuyên gia trang điểm khách mời tại Tuần lễ Thời trang Milan và khách mời đặc biệt của tạp chí làm đẹp Ý BEAUTY OLAN.",
        strength: "",
        credentials: [
          { zh: "上善风尚艺术总监", vi: "Giám đốc nghệ thuật của Thượng Thiện Phong Thượng (SIGNART)" },
          { zh: "巴黎高定时装周首家中国新娘造型品牌主理人", vi: "Người sáng lập/điều hành thương hiệu tạo hình cô dâu Trung Quốc đầu tiên tại Tuần lễ Thời trang Cao cấp Paris" },
          { zh: "巴黎高定时装周“上善风尚国际首秀”设计总监", vi: "Giám đốc thiết kế cho “Show diễn quốc tế đầu tiên của SIGNART” tại Tuần lễ Thời trang Cao cấp Paris" },
          { zh: "米兰时装周特邀化妆师", vi: "Chuyên gia trang điểm khách mời đặc biệt tại Tuần lễ Thời trang Milan" },
          { zh: "意大利美妆杂志《BEAUTY OLAN》特邀嘉宾", vi: "Khách mời đặc biệt của tạp chí làm đẹp Ý BEAUTY OLAN" },
          { zh: "全球时尚测评引领人", vi: "Người dẫn đầu đánh giá thời trang toàn cầu" },
        ],
        quote: "",
      },
      {
        id: "luo-jing",
        name: "LUO JING",
        nameZh: "罗晶",
        nameVi: "La Tinh",
        image: "assets/avatars/luo-jing.webp", // avatar đã tách nền
        works: W("luo-jing", range(1, 20)),
        badge: { zh: "漾色美妆学院", vi: "Học viện Trang điểm & Làm đẹp Dạng Sắc (Yangse)" },
        role: { zh: "漾色美妆学院校长", vi: "Hiệu trưởng Học viện Trang điểm & Làm đẹp Dạng Sắc (Yangse)" },
        intro:
          "Lão sư Luo Jing, Hiệu trưởng Học viện Trang điểm Yangse, đồng thời là cố vấn kỹ thuật của SIGNART. Cô vừa đứng lớp vừa làm thời trang: giám đốc thiết kế của Kuisiman, thương hiệu thời trang nam dành cho nghệ sĩ; chuyên gia trang điểm khách mời tại Tuần lễ Thời trang Milan; stylist khách mời của tạp chí làm đẹp Ý BEAUTY OLAN, và đã trang điểm, tạo hình cho rất nhiều nghệ sĩ.",
        strength: "Các layout makeup nữ, đặc biệt chuyên sâu mảng makeup – hair cho nam.",
        credentials: [
          { zh: "上善风尚技术导师", vi: "Cố vấn/Giảng viên kỹ thuật Thượng Thiện Phong Thượng (SIGNART)" },
          { zh: "艺人男装品牌奎斯曼设计总监", vi: "Giám đốc thiết kế thương hiệu thời trang nam nghệ sĩ Quý Tư Mẫn (Kuisiman)" },
          { zh: "米兰时装周特邀化妆师", vi: "Chuyên gia trang điểm khách mời đặc biệt tại Tuần lễ Thời trang Milan" },
          { zh: "意大利美妆杂志（BEAUTY OLAN）特邀造型师", vi: "Chuyên gia tạo hình/Stylist khách mời đặc biệt của tạp chí làm đẹp Ý BEAUTY OLAN" },
          { zh: "与众多艺人合作化妆造型师", vi: "Chuyên gia trang điểm & tạo hình hợp tác với nhiều nghệ sĩ" },
        ],
        quote: "",
      },
      {
        id: "xiao-ma-ge",
        name: "XIAO MA GE",
        nameZh: "小马哥",
        nameVi: "Tiểu Mã Ca",
        image: "assets/avatars/xiao-ma-ge.webp", // avatar đã tách nền
        works: W("xiao-ma-ge", range(1, 15)), // 06–15: ảnh Tiểu Hồng Thư (Drive: SIGNATURE DOUYIN II / 4. XIAO MA GE / BACKGROUND - TIEU HONG THU)
        badge: { zh: "佳艳新娘饰品", vi: "Giai Diễm (Jiayan) · Phụ kiện cô dâu" },
        role: { zh: "小马哥", vi: "Chủ tịch thương hiệu phụ kiện cưới Giai Diễm (Jiayan)" },
        intro:
          "Anh Xiao Ma Ge, tên Hán Việt là Tiểu Mã Ca, chủ tịch thương hiệu phụ kiện Giai Diễm. Đã 23 năm nay, anh đồng hành cùng cộng đồng makeup artist trên khắp Trung Quốc. Anh tự nghiên cứu, sản xuất và phân phối sỉ phụ kiện tóc, trang sức đi khắp Trung Quốc, sở hữu cơ sở kinh doanh mỹ phẩm, phụ kiện rộng 5.000 mét vuông tại Vũ Hán, và hoạt động trong mảng đào tạo makeup, tạo mẫu cao cấp. Nếu hay lướt Douyin, có lẽ bạn đã gặp anh ở một vai khác: hiện tượng mạng xã hội với những màn múa tay cổ phong độc đáo, thu hút hàng trăm nghìn lượt tương tác và chia sẻ.",
        strength: "",
        // Chức danh BTC duyệt ngày 08/10/2026
        credentials: [
          { zh: "服务全国化妆师23年", vi: "23 năm kinh nghiệm phục vụ cộng đồng Makeup Artist trên khắp Trung Quốc" },
          { zh: "中国美妆、化妆工具及婚庆饰品行业知名企业家", vi: "Doanh nhân nổi tiếng trong lĩnh vực mỹ phẩm, dụng cụ makeup và phụ kiện ngành cưới tại Trung Quốc" },
          { zh: "新娘头饰、饰品研发生产及全国批发", vi: "Chuyên nghiên cứu, sản xuất và phân phối sỉ phụ kiện tóc, trang sức cô dâu trên toàn quốc" },
          { zh: "全国高端妆造培训，参与多场行业专业活动", vi: "Hoạt động trong lĩnh vực đào tạo makeup và tạo mẫu cao cấp, đồng hành cùng nhiều chương trình chuyên ngành tại Trung Quốc" },
          { zh: "在武汉拥有5000平方米美妆及饰品经营基地", vi: "Sở hữu cơ sở kinh doanh mỹ phẩm và phụ kiện quy mô 5.000 m² tại Vũ Hán, Trung Quốc" },
          { zh: "中国社交媒体热门人物，独特古风手势舞收获数十万互动与转发", vi: "Hiện tượng mạng xã hội Trung Quốc với những màn múa tay cổ phong độc đáo, thu hút hàng trăm nghìn lượt tương tác và chia sẻ" },
        ],
        quote: "",
      },
      {
        id: "chau-quang-vinh",
        name: "CHAU QUANG VINH",
        nameZh: "JIMMY · 广荣",
        nameVi: "Nhà sáng lập Signature Douyin",
        image: "assets/avatars/chau-quang-vinh.webp", // avatar đã tách nền
        works: [], // chưa có ảnh tác phẩm → placeholder
        badge: { zh: "Chau Quang Vinh 化妆学院", vi: "Chau Quang Vinh Makeup Academy" },
        role: { zh: "", vi: "Chuyên gia trang điểm tại Việt Nam" },
        intro: "",
        strength: "",
        credentials: [
          { zh: "Chau Quang Vinh 化妆学院创始人", vi: "Người sáng lập học viện Chau Quang Vinh Makeup Academy" },
          { zh: "16年以上经验，越南知名培训教育讲师", vi: "Hơn 16 năm kinh nghiệm giảng dạy và đào tạo makeup tại Việt Nam" },
          { zh: "国际化妆讲师", vi: "Giảng viên quốc tế" },
          { zh: "上善风尚技术风格东南亚推广大使", vi: "Đại sứ thương hiệu khu vực Đông Nam Á của học viện Signart" },
          { zh: "与多位国际化妆名师合作，在越南举办大课和进修课程", vi: "Hợp tác với các chuyên gia trang điểm quốc tế tổ chức lớp học nâng cao tại Việt Nam" },
          // ⚠️ CHỜ XÁC NHẬN: hồ sơ 2024 ghi “hơn 1.300 khách mời”, chức danh ghi 1.400 → xác nhận số rồi bỏ comment
          // { zh: "首个引进中国导师在越南举办超1400人大课", vi: "Người đầu tiên tổ chức Workshop Makeup China lớn nhất Việt Nam, hơn 1.400 người" },
        ],
        quote: "",
      },
    ],
  },
  // Khách mời bí mật: null = ẩn
  mystery: null,

  // ---------- 5.4 Địa điểm ----------
  venue: {
    kicker: "Địa điểm",
    title: "Đang cập nhật",
    paragraphs: ["Địa điểm tổ chức Signature Douyin III sẽ được công bố sớm."],
    // Tham khảo đợt II: "Signature Douyin II diễn ra tại Trung tâm Hội nghị Capella Parkview, cạnh công viên Gia Định,
    // gần sân bay Tân Sơn Nhất. Hội trường rộng, trần cao, hệ thống âm thanh, ánh sáng và màn hình LED hiện đại giúp bạn
    // theo dõi trọn vẹn từng layout của các chuyên gia."
    mapUrl: "",
    mapLabel: "Xem đường đi",
    photos: [
      { image: "", label: "Ảnh địa điểm chính" },
      { image: "", label: "Ảnh địa điểm 2" },
      { image: "", label: "Ảnh địa điểm 3" },
      { image: "", label: "Ảnh địa điểm 4" },
      { image: "", label: "Ảnh địa điểm 5" },
    ],
  },

  // ---------- 4. Hạng vé ----------
  tiers: {
    kicker: "Hạng vé",
    title: "Lựa Chọn Hạng Vé Của Bạn",
    featured: "DIAMOND",
    featuredLabel: "",
    perks: {
      DIAMOND: ["Khu vực 1: phần đầu hội trường", "Phần bánh ăn nhẹ và nước dành riêng cho khách VIP", "Chứng nhận tham dự workshop quốc tế"],
      GOLD: ["Khu vực 2: phần giữa hội trường", "Chứng nhận tham dự workshop quốc tế"],
      SILVER: ["Khu vực 3: phần sau hội trường", "Chứng nhận tham dự workshop quốc tế"],
    },
    // Ảnh trên vé (giống nhau cho cả 3 hạng): [ảnh khung chéo – mẫu nam nữ, ảnh khung tròn – mẫu nữ] (Signature Douyin II)
    // Muốn ảnh riêng từng hạng: thêm photos: { DIAMOND: [chéo, tròn], ... }
    ticketPhotos: ["assets/events/sd2-couple.webp", "assets/events/sd2-solo.webp"],
    order: ["GOLD", "DIAMOND", "SILVER"], // thứ tự vé trên trang – Diamond ở giữa
    ticketKicker: "Workshop Makeup Quốc Tế",
    policiesTitle: "Ưu đãi & điều kiện mua vé",
    policies: [
      { label: "Combo nhóm", text: "Đơn từ 5 vé giảm 5%, đơn từ 10 vé giảm 10%." },
      { label: "Mã đối tác", text: "Giảm 25%. Mỗi mã dùng 1 lần, không cộng thêm combo." },
      { label: "Giữ vé", text: "30 phút để chuyển khoản. Quá 30 phút chưa thanh toán thì vé tự nhả." },
      { label: "Giới hạn", text: "Tối đa 20 vé mỗi đơn và 20 vé mỗi số điện thoại." },
      { label: "Xếp ghế", text: "Mỗi hạng đánh số ghế riêng (D, G, S), theo thứ tự thanh toán." },
      { label: "Nhận vé", text: "Sau khi thanh toán, vé điện tử có mã QR được gửi qua email." },
    ],
  },

  // ---------- 5.6 Liên hệ ----------
  footer: {
    about: "Đơn vị tổ chức Signature Douyin, đại diện SIGNART tại Việt Nam.",
    contacts: [
      { name: "Facebook Chau Quang Vinh", phone: "0932701338", url: "" },
      { name: "Facebook Trung Nguyễn", phone: "0935200057", url: "" },
    ],
    address: "",
    email: "",
    partners: [],
    newsletter: "",
    copyright: "© 2026 Chau Quang Vinh Makeup Academy · Signature Douyin III",
  },
};
