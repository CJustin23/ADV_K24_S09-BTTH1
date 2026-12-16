# Quy ước dự án thu-vien

Ứng dụng dòng lệnh Node.js quản lý mượn, trả và tra cứu sách cho thư viện câu lạc bộ Đọc sách (xem `docs/hop_dong.md`).

## Lệnh

- `npm test`: chạy bộ test hợp đồng (`test/hop_dong.test.js`) và các test bổ sung trên bản sao dữ liệu.
- `node scripts/thu.js sach`: xem danh sách sách và số bản còn trên bản sao (hôm nay mặc định `2026-12-18`).
- `node scripts/thu.js muon S03 BD05`: thử mượn sách trên bản sao, không đổi `data/`.
- `node scripts/thu.js tra PM004`: thử trả sách trên bản sao.
- `node scripts/thu.js qua-han`: xem danh sách phiếu quá hạn trên bản sao.
- `node scripts/thu.js tim mang`: tìm sách theo tên hoặc tác giả (không dấu) trên bản sao.
- `node scripts/thu.js ban-doc BD04`: xem thông tin và các phiếu đang mượn của bạn đọc trên bản sao.
- `node scripts/thu.js muon S03 BD05 + sach`: chạy nối nhiều lệnh trên cùng một bản sao dữ liệu.
- `node src/app.js <lệnh> [tham số]`: chạy trực tiếp ứng dụng với thư mục dữ liệu thật hoặc `APP_DATA`.

## Cấu trúc thư mục

- `src/app.js`: điểm vào CLI (`chay`, `CACH_DUNG`) và xử lý toàn bộ lệnh của ứng dụng.
- `src/kho.js`: đọc, ghi JSON qua `docDuLieu`, `ghiDuLieu` (tôn trọng biến môi trường `APP_DATA`).
- `src/ngay.js`: tiện ích ngày UTC (`homNay`, `laNgay`, `congNgay`, `soNgay`, `inNgay`, `thu`; tôn trọng `HOM_NAY`).
- `data/`: dữ liệu thật của thư viện (`data/sach.json`, `data/ban_doc.json`, `data/phieu_muon.json`).
- `docs/hop_dong.md`: hợp đồng cố định cho 4 lệnh `sach`, `muon`, `tra`, `qua-han`.
- `scripts/thu.js`: script chạy thử lệnh trên bản sao dữ liệu tạm.
- `test/hop_dong.test.js`: bộ 18 ca test hợp đồng gốc của đề.

## Quy ước code

- Dùng Node.js thuần, CommonJS (`require` / `module.exports`), không phụ thuộc thư viện ngoài.
- Đọc và ghi dữ liệu chỉ qua `docDuLieu`, `ghiDuLieu` của `src/kho.js`; không đọc ghi trực tiếp vào `data/`.
- Lấy ngày hiện tại chỉ qua `homNay()` và tính toán ngày bằng các hàm trong `src/ngay.js`.
- Mã sách, mã bạn đọc, mã phiếu bỏ khoảng trắng hai đầu và không phân biệt hoa thường; kết quả in mã viết hoa theo dữ liệu, câu lỗi "Không có ..." giữ nguyên chữ người dùng gõ (đã bỏ khoảng trắng hai đầu).
- Thành công in qua `console.log` (mã thoát 0); lỗi người dùng in đúng một dòng qua `console.error` (mã thoát 1), không sửa dữ liệu; câu chữ khớp từng ký tự với `docs/hop_dong.md`.

## Không được làm

- Không sửa tay các tệp trong `data/` (mọi lệnh thử có ghi dữ liệu đều chạy qua `node scripts/thu.js`).
- Không sửa `test/hop_dong.test.js`, `docs/hop_dong.md`, `scripts/thu.js` và `package.json`.
- Không cài gói npm (`npm install`) hay thêm phụ thuộc ngoài.
- Không tự chạy `git commit` trong lúc làm spec, plan hay thực hiện task.
- Không sửa tệp spec đã duyệt khi đang thực hiện các task.
