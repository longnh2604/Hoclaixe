# PHẦN MỀM ÔN THI SÁT HẠCH LÝ THUYẾT LÁI XE Ô TÔ HẠNG B1 (600 CÂU MỚI NHẤT)

Ứng dụng web cục bộ (Local Offline Web App) dành riêng cho người học và thi sát hạch lấy Giấy phép lái xe (GPLX) ô tô **Hạng B1** tại Việt Nam, cập nhật đầy đủ theo **Luật Trật tự, an toàn giao thông đường bộ mới nhất**.

---

## 🚀 CÁCH KHỞI ĐỘNG ỨNG DỤNG

Bạn có thể chạy ứng dụng theo bất kỳ cách nào dưới đây:

### Cách 1: Bấm đúp vào file chạy nhanh (Khuyên dùng)
* Nhấp đúp chuột vào file **`chay_ung_dung.bat`**.
* Hệ thống sẽ tự động bật máy chủ local và mở trình duyệt web lên địa chỉ `http://localhost:5500`.

### Cách 2: Chạy bằng dòng lệnh Python
Mở Terminal / PowerShell tại thư mục `d:\Hoclaixe` và gõ:
```bash
python server.py
```

### Cách 3: Mở trực tiếp không cần máy chủ
* Bấm đúp chuột trực tiếp vào file **`index.html`** để mở bằng trình duyệt (Chrome, Edge, Cốc Cốc, Firefox...).
* Ứng dụng đã được tích hợp sẵn toàn bộ dữ liệu offline, hoạt động 100% không cần mạng Internet.

---

## 🎯 CẤU TRÚC ĐỀ THI SÁT HẠCH B1 CHUẨN

* **Số lượng câu hỏi:** 30 câu trắc nghiệm.
* **Thời gian làm bài:** 20 phút (đồng hồ đếm ngược).
* **Số câu yêu cầu đạt:** Đạt từ **27/30 câu** trở lên.
* **ĐIỀU KIỆN TIÊN QUYẾT:** **TUYỆT ĐỐI KHÔNG ĐƯỢC SAI CÂU ĐIỂM LIỆT**. Nếu làm sai dù chỉ 1 câu điểm liệt, thí sinh sẽ bị **ĐÁNH TRƯỢT TRỰC TIẾP** dù các câu khác làm đúng.
* **Ma trận phân bổ câu hỏi trong 1 đề thi:**
  * 1 câu Khái niệm cơ bản
  * 1 câu Điểm liệt (tình huống mất an toàn giao thông nghiêm trọng)
  * 6 câu Quy tắc giao thông đường bộ
  * 1 câu Tốc độ và khoảng cách an toàn
  * 1 câu Văn hóa giao thông & đạo đức người lái xe
  * 1 câu Kỹ thuật lái xe ô tô
  * 1 câu Cấu tạo & Sửa chữa xe cơ giới
  * 9 câu Hệ thống biển báo hiệu đường bộ (kèm ảnh)
  * 9 câu Giải các thế sa hình & kỹ năng xử lý tình huống (kèm ảnh)

---

## ✨ CÁC TÍNH NĂNG NỔI BẬT

1. **Thi thử sát hạch (Exam Mode):**
   * **20 Bộ đề thi chuẩn:** Phân bổ khoa học, bao phủ **đủ 100% 600 câu hỏi** sát hạch.
   * **Thi thử đề ngẫu nhiên:** Thuật toán tự động sinh đề theo ma trận chuẩn sát hạch B1 của Cục Cảnh sát giao thông & Bộ GTVT.
   * **Đồng hồ đếm ngược 20:00**, cảnh báo đỏ khi còn dưới 3 phút.
   * **Bảng 30 câu hỏi bên cạnh:** Xem trực quan câu đã làm, câu chưa làm, câu cắm cờ và câu điểm liệt.
   * **Kết quả thi chi tiết:** Chấm điểm tức thì, báo ĐẠT / KHÔNG ĐẠT, phát hiện cảnh báo rớt do sai câu điểm liệt, xem lại đáp án từng câu và lời giải thích có căn cứ pháp luật.

2. **Ôn luyện theo chủ đề (Study Mode):**
   * Ôn riêng **Bộ 60 câu hỏi điểm liệt** (Không được phép sai).
   * Ôn theo từng chương từ Chương 1 đến Chương 6.
   * **Sổ tay câu sai:** Tự động gom các câu bạn từng làm sai khi thi thử hoặc luyện tập để ôn lại cho đến khi thuộc.
   * **Đánh dấu câu hỏi yêu thích / câu khó (Bookmark ⭐)** để xem lại.
   * Bật/tắt chế độ **Hiện đáp án & giải thích ngay khi chọn** hoặc làm xong mới xem.
   * Tìm kiếm câu hỏi bằng từ khóa hoặc mã số câu hỏi.

3. **Hình ảnh biển báo & Sa hình sắc nét:**
   * Tích hợp đầy đủ hơn 300 hình ảnh màu biển báo và các thế sa hình thực tế.
   * Hỗ trợ **nhấp vào ảnh để phóng to (Lightbox Zoom)** giúp quan sát rõ biển báo phụ, vạch kẻ đường và góc ngã tư.

4. **Cẩm nang Mẹo thi lý thuyết (Cheatsheet):**
   * Mẹo từ khóa vàng: "Bị nghiêm cấm", "Không được phép", v.v.
   * Bảng tốc độ tối đa trong/ngoài khu đông dân cư và cao tốc.
   * Mẹo khoảng cách an toàn (35m - 55m - 70m - 100m).
   * Mẹo độ tuổi (18 - 21 - 24 - 27) và thời gian lái xe (không quá 4h liên tục, 10h/ngày).
   * Thần chú 5 bước giải Sa hình: **"Nhất chớm - Nhì ưu - Tam đường - Tứ hướng - Vòng xuyến"**.

5. **Tra cứu Biển báo giao thông (QCVN 41:2019/BGTVT):**
   * Phân loại đầy đủ: Biển báo cấm (P), Biển nguy hiểm (W), Biển hiệu lệnh (R), Biển chỉ dẫn (I).
   * Hình ảnh SVG độ nét cao không bị mờ nhòe kèm mẹo nhận biết.

6. **Phím tắt tiện lợi khi làm bài thi:**
   * Phím `1`, `2`, `3`, `4`: Chọn nhanh đáp án tương ứng.
   * Phím `A` hoặc `Mũi tên Trái`: Về câu hỏi trước.
   * Phím `D` hoặc `Mũi tên Phải`: Sang câu hỏi tiếp theo.
   * Phím `F`: Cắm cờ / Bỏ cắm cờ câu hỏi còn phân vân.
   * Phím `S`: Lưu câu hỏi vào danh sách sao (khi ở chế độ ôn tập).
   * Phím `Ctrl + Enter`: Nộp bài thi.

7. **Trợ lý Giọng nói Tiếng Việt (Voice Control):**
   * Tự động nhận diện khẩu lệnh tiếng Việt qua Micro (trên Chrome / Edge) mà không cần chạm tay vào chuột hay bàn phím:
     * *"Một"* / *"Đáp án 1"* / *"Chọn một"*: Tích chọn đáp án 1.
     * *"Hai"* / *"Đáp án 2"* / *"Chọn hai"*: Tích chọn đáp án 2.
     * *"Ba"* / *"Đáp án 3"* / *"Chọn ba"*: Tích chọn đáp án 3.
     * *"Bốn"* / *"Đáp án 4"* / *"Chọn bốn"*: Tích chọn đáp án 4.
     * *"Tiếp theo"* / *"Câu tiếp"* / *"Tiếp"*: Chuyển sang câu sau.
     * *"Quay lại"* / *"Lùi lại"* / *"Câu trước"*: Quay về câu trước.
     * *"Câu 15"* / *"Chuyển câu 8"*: Nhảy nhanh tới câu hỏi tương ứng.
     * *"Cắm cờ"* / *"Đánh dấu"*: Cắm cờ câu hỏi phân vân.
     * *"Nộp bài"* / *"Chấm điểm"*: Bật bảng xác nhận nộp bài thi.
   * Có thanh widget nổi hiển thị sóng âm và từ ngữ vừa nói theo thời gian thực kèm âm thanh phản hồi nhẹ.

8. **Mô phỏng lái xe Sa hình 3D (tab "Sa hình 3D"):**
   * Sa hình mẫu đủ **11 bài thi** đúng thứ tự: xuất phát → người đi bộ → dốc → vệt bánh xe & vuông góc → ngã tư có đèn → chữ S → ghép dọc → đường sắt → tăng tốc → ghép ngang → kết thúc, cộng thêm tình huống nguy hiểm ngẫu nhiên.
   * **Xem lộ trình:** xe tự chạy, dừng ở từng bài kèm lời nhắc (có đọc bằng giọng nói).
   * **Tự lái + chấm điểm:** bàn phím `↑/W` ga, `↓/S/Space` phanh, `←→/A D` lái, `Z/X/P` số D/R/P, `Q/E` xi nhan, `H` đèn khẩn cấp, `B` dây an toàn, `C` đổi camera.
   * Ô **"Ghi chú sân Bắc Hà của tôi"** cho từng bài (lưu trong trình duyệt), được nhắc lại mỗi khi xe tới bài đó.
   * Mức điểm trừ / ngưỡng tốc độ nằm trong `data/sahinh.js` (mục `SAHINH_CONFIG`), những chỗ ghi "đối chiếu" cần hỏi lại trung tâm sát hạch.

9. **Hướng dẫn Lái xe Sa hình B1 (Số tự động) & Video Sample:**
   * Tổng hợp đầy đủ **11 bài thi sa hình liên hoàn** chuẩn Việt Nam hiện hành (18 phút, đạt từ 80/100 điểm) kèm xử lý **Tình huống khẩn cấp (-10 điểm)**.
   * Chi tiết các bước thực hiện cho xe số tự động (số D, chân phải phanh - ga), mẹo căn điểm chuẩn và bảng lỗi trừ điểm / truất quyền thi từng bài.
   * Tích hợp **Video Player & Playlist các clip hướng dẫn nhiều lượt xem nhất** trên YouTube cho toàn bài và từng đoạn khó (Ngang dốc, Vệt bánh xe, Ghép dọc, Ghép ngang).

10. **Giao diện hiện đại & Lưu trữ tự động:**
    * Hỗ trợ chế độ **Sáng / Tối (Light / Dark Mode)** bảo vệ mắt khi học ban đêm.
    * Tự động lưu tiến độ vào trình duyệt (LocalStorage), không bị mất dữ liệu khi tắt máy.

---

## 📁 CẤU TRÚC THƯ MỤC

```text
d:\Hoclaixe\
├── index.html            # Giao diện chính của ứng dụng web
├── server.py             # Script máy chủ Python cục bộ
├── chay_ung_dung.bat     # File bấm đúp khởi chạy trên Windows
├── README.md             # Tài liệu hướng dẫn sử dụng
├── css/
│   └── styles.css        # Giao diện, hiệu ứng, Dark/Light mode, Voice Widget, Sa hình 3D & Guide
├── js/
│   ├── app.js            # Điều hướng, lưu trữ tiến độ LocalStorage, quản lý chung
│   ├── exam.js           # Bộ máy thi thử, đếm giờ, chấm điểm sát hạch B1
│   ├── practice.js       # Bộ máy ôn tập theo chủ đề, sổ tay câu sai, tìm kiếm
│   ├── voice.js          # Trợ lý giọng nói tiếng Việt (Web Speech API & Audio feedback)
│   ├── sim.js            # Mô phỏng lái xe sa hình 3D (11 bài thi, chấm điểm)
│   └── vendor/three.min.js # Thư viện 3D three.js r128 (offline)
├── data/
│   ├── questions.js      # Bộ 600 câu hỏi sát hạch mới nhất kèm đáp án & giải thích
│   ├── questions.json    # File JSON dữ liệu gốc 600 câu
│   ├── prebuilt_exams.js # 20 đề thi chuẩn bao phủ toàn bộ 600 câu hỏi
│   ├── tips.js           # Cẩm nang mẹo thi lý thuyết B1
│   ├── signs.js          # Dữ liệu tra cứu biển báo đường bộ
│   ├── sahinh.js         # Dữ liệu 11 bài sa hình cho tab Mô phỏng 3D & cấu hình chấm điểm
│   └── sahinh_guide.js   # Dữ liệu hướng dẫn chi tiết 11 bài B1 số tự động & Video Sample
└── images/               # 318 hình ảnh biển báo và sa hình chuẩn độ nét cao
```

Chúc bạn ôn tập hiệu quả và đạt kết quả tối đa trong kỳ thi sát hạch lái xe B1!
