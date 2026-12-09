# AHaHust

Sổ tay cho sinh viên Đại học Bách khoa Hà Nội: ghi chỗ chưa hiểu, hỏi ẩn danh, luyện từng bước nhỏ và thấy tiến bộ của chính mình. Bản này chạy hoàn toàn trên trình duyệt, không cần máy chủ hay cơ sở dữ liệu.

## Chạy local

```bash
npm install
npm run dev
```

Mở địa chỉ Vite in ra (mặc định `http://127.0.0.1:5173`).

## Vào app nhanh

- Bấm **Vào học thử ngay**, hoặc
- Đăng nhập `demo@ahahust.edu` / `1234`, hoặc
- Đăng ký bằng email bất kỳ. Mật khẩu chỉ để demo trên máy bạn, đừng dùng mật khẩu thật.

## Dữ liệu mẫu

Lần đầu mở đã có 4 ghi chú (TCP/UDP, Quá khớp, Bất đồng bộ JS, Khóa chính/Khóa ngoại), bảng hỏi đáp đủ 3 trạng thái, 4 nhóm cùng vướng và biểu đồ 4 tuần. Mọi thay đổi nằm trong `localStorage`, khóa `hust_aha_phase2_state`.

**Đặt lại dữ liệu mẫu** có trong khối bắt đầu nhanh của Sổ tay và trong Cài đặt (biểu tượng bánh răng). Tài khoản đăng nhập không bị xóa.

## Build và Vercel

```bash
npm run build
```

Đưa thư mục dự án lên Vercel. Framework tự nhận Vite. `vercel.json` đã trỏ mọi đường dẫn về `index.html` để ứng dụng một trang không bị 404 khi tải lại.
