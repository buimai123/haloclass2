# Halo Class: hướng dẫn đưa app lên mạng và cài vào điện thoại

## 1. Đưa app lên mạng (làm 1 lần, miễn phí, khoảng 2 phút)
App phải có một đường link https thì điện thoại mới cài được và chạy được khi không có mạng.

**Cách dễ nhất: Netlify Drop**
1. Trên máy tính, mở https://app.netlify.com/drop (đăng ký miễn phí bằng email hoặc Google).
2. Kéo cả thư mục `HaloClass_app` thả vào trang đó.
3. Netlify cho ra một đường link dạng `https://ten-ngau-nhien.netlify.app`. Có thể đổi tên trong *Site settings → Change site name*, ví dụ `haloclass-thcs-abc.netlify.app`.
4. Gửi link này cho giáo viên và học sinh qua Zalo.

**Cách khác: GitHub Pages** (nếu trường có tài khoản GitHub): tạo kho mới, tải các file trong thư mục này lên, vào *Settings → Pages → Deploy from branch: main*.

## 2. Cài vào điện thoại
- **Android:** mở link bằng **Chrome** → bấm ⋮ → **Thêm vào màn hình chính** (hoặc "Cài đặt ứng dụng").
- **iPhone:** mở link bằng **Safari** → nút Chia sẻ → **Thêm vào MH chính**.

Sau lần mở đầu tiên, app chạy được cả khi không có mạng.

## 3. Lưu ý
- Đọc tiếng Anh dùng giọng có sẵn trong máy. Nếu máy không đọc, vào *Cài đặt điện thoại → Ngôn ngữ → Chuyển văn bản thành giọng nói* và tải giọng tiếng Anh (Google).
- Luyện nói và tìm bằng giọng nói cần **Chrome** và thường cần có mạng; lần đầu app sẽ xin quyền dùng micro.
- Tiến bộ, câu đã lưu, câu tự thêm chỉ lưu trên máy đang dùng; app không thu thập dữ liệu học sinh. Riêng khi dịch qua mạng, câu vừa nói được gửi tới MyMemory.
- Muốn thêm câu cho cả trường: sửa file `phrases.js` (mỗi dòng một câu), rồi tăng số phiên bản ở dòng `halo-class-v…` trong `sw.js` để điện thoại tải bản mới.

- **Halo phiên dịch:** bấm *Bấm để nói* ở tab *Lên lớp* (học sinh: tab *Câu nói*), nói một câu tiếng Việt, Halo đọc lại bằng tiếng Anh kèm phụ đề. Câu có trong thư viện thì dùng được khi mất mạng. Câu khác được dịch bằng bộ dịch của Chrome trên máy, hoặc qua dịch vụ MyMemory sau khi người dùng đồng ý (giới hạn miễn phí khoảng 5.000 ký tự mỗi ngày cho một mạng).
- **Trò chuyện với Halo:** học sinh mở ở tab *Học 5 phút*, giáo viên mở ở tab *Tự luyện*. Halo đóng vai cô giáo hoặc học sinh theo kịch bản có sẵn. Muốn thêm tình huống thì sửa file `roleplay.js`.

## 4. Gợi ý triển khai 4 tuần
- Tuần 1: Chào hỏi, Trật tự, Sách vở.
- Tuần 2: Xin phép, Hỏi lại, trả lời.
- Tuần 3: Làm nhóm, Khen.
- Tuần 4: Ngoài giờ, Mọi môn; tổng kết huy hiệu, tuyên dương "Lớp nói tiếng Anh của tuần".
