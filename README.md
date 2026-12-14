# SIGNATURE DOUYIN III — Trang sự kiện & đặt vé

Trang giới thiệu và đặt vé cho workshop makeup **SIGNATURE DOUYIN III**. Viết bằng HTML/CSS/JS thuần, không cần build.

## Chạy thử

```bash
node server.js
```

Mở http://localhost:3000

## Cấu trúc

- `index.html`: khung trang, nạp font và script
- `data.js`: toàn bộ nội dung sự kiện (`window.EVENT`, `window.CONTENT`): chuyên gia, hạng vé, hành trình, chính sách
- `app.js`: render các mục và luồng đặt vé (chọn hạng, tên in chứng chỉ cho từng vé, thanh toán VietQR)
- `styles.css`: giao diện
- `assets/`: ảnh chuyên gia, tác phẩm, sự kiện

> Đơn hàng trong bản demo chỉ lưu ở localStorage của trình duyệt. Khi chạy thật cần backend để giữ chỗ, xác nhận chuyển khoản và lưu tên in chứng chỉ.
