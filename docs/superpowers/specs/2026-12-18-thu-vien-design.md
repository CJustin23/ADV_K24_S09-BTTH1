# Thiết kế ứng dụng quản lý thư viện câu lạc bộ Đọc sách (`thu-vien`)

Người duyệt: Sinh viên · Trạng thái: đã duyệt · Ngày: 2026-12-18

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ Đọc sách, mình muốn một chương trình dòng lệnh quản lý danh sách sách, mượn sách, trả sách, theo dõi phiếu quá hạn theo đúng quy định câu lạc bộ, đồng thời tìm nhanh sách theo từ khóa (tên sách hoặc tác giả, không phân biệt dấu và hoa thường, hiện rõ còn hay hết bản) và xem sách một bạn đọc đang giữ, để không còn phải dò từng dòng sổ tay mỗi khi các bạn hỏi hay cuối tuần kiểm tra quá hạn.

## Quyết định thiết kế cho phần mở

Giữ nguyên 4 lệnh trong `docs/hop_dong.md` (`sach`, `muon`, `tra`, `qua-han`) và bổ sung 2 lệnh chỉ đọc (không sửa dữ liệu), thêm cả hai dòng vào khối `Cách dùng:` của `src/app.js`:

- Lệnh mới 1 — `tim <từ khóa>` (giải quyết trực tiếp yêu cầu phần mở của chị Ngọc):
  - Từ khóa là toàn bộ các tham số sau `tim` nối bằng một dấu cách, bỏ khoảng trắng thừa hai đầu (cho phép từ khóa nhiều từ như `du lieu`).
  - Tìm không phân biệt chữ hoa/thường và bỏ dấu tiếng Việt (kể cả `đ`/`Đ` thành `d`) trên cả hai trường `ten` và `tac_gia` của `sach.json` (theo tin nhắn: hỏi chủ đề như mạng, hỏi theo thầy Hùng, gõ không dấu chữ thường).
  - Giữ nguyên thứ tự trong `sach.json`, không phân trang hay sắp xếp lại (theo tin nhắn: thư viện chỉ có vài chục cuốn).
  - Mỗi sách khớp in một dòng: `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>` nếu còn ít nhất 1 bản, hoặc `<mã> | <tên> | <tác giả> | hết (0/<số bản>)` nếu hết bản (để chị trả lời ngay còn hay hết).
  - Không có sách khớp: in `Không tìm thấy sách phù hợp với "<từ khóa gốc đã bỏ khoảng trắng hai đầu>"` qua `console.log`, mã thoát 0.
  - Thiếu từ khóa hoặc chỉ có khoảng trắng: in `Cách dùng: node src/app.js tim <từ khóa>` qua `console.error`, mã thoát 1.
- Lệnh mới 2 — `ban-doc <mã bạn đọc>` (phần mở rộng tùy chọn giúp tra nhanh tình trạng mượn của từng bạn đọc):
  - Mã bạn đọc bỏ khoảng trắng hai đầu, không phân biệt hoa thường; kết quả in mã viết hoa theo dữ liệu, lỗi không tìm thấy giữ nguyên chữ người dùng gõ (đồng nhất quy tắc trong `docs/hop_dong.md`).
  - Dòng đầu: `<mã> | <tên> | đang mượn <n>/3 cuốn`.
  - Nếu `n === 0`: dòng tiếp theo in `Không đang mượn sách nào`.
  - Nếu `n > 0`: liệt kê từng phiếu chưa trả của bạn đọc, xếp theo `han_tra` tăng dần rồi theo `ma` tăng dần; mỗi dòng in `  <mã phiếu> | <mã sách> | <tên sách> | hạn <dd/mm/yyyy>`, thêm ` | trễ <d> ngày` nếu `han_tra < homNay()`.
  - Thiếu mã bạn đọc: in `Cách dùng: node src/app.js ban-doc <mã bạn đọc>` qua `console.error`, mã thoát 1. Không có bạn đọc: in `Không có bạn đọc <mã gõ vào>` qua `console.error`, mã thoát 1.
- Quy tắc ngày và trường hợp biên:
  - Mọi kiểm tra quá hạn dùng `homNay()` (tôn trọng biến môi trường `HOM_NAY`). Phiếu có `han_tra` đúng bằng `homNay()` chưa quá hạn và trả đúng ngày hạn không ghi số ngày trễ.
  - Khi nhiều phiếu quá hạn có cùng `han_tra`, xếp theo `ma` phiếu tăng dần.
  - Mọi lỗi người dùng in đúng 1 dòng qua `console.error`, không in qua `console.log`, mã thoát 1 và giữ nguyên dữ liệu.

## Các cách đã cân nhắc

- Tìm theo trường `chu_de` riêng trong `sach.json` hay tìm trực tiếp trên `ten` và `tac_gia`: chọn tìm trực tiếp trên `ten` và `tac_gia` có bỏ dấu tiếng Việt vì không được sửa cấu trúc `data/sach.json` và đáp ứng cả hai ví dụ của chị Ngọc (tìm theo chủ đề và theo tên tác giả).
- Hiển thị tình trạng bản trong lệnh `tim` bằng `còn 0/1` giống lệnh `sach` hay đổi thành `hết (0/1)` khi hết bản: chọn `hết (0/1)` khi số bản còn bằng 0 và `còn <n>/<tổng>` khi còn bản để chị Ngọc nhìn là trả lời được ngay còn hay hết như yêu cầu.
- Tách lệnh mới ra nhiều tệp con trong `src/` hay tổ chức các hàm rõ ràng trong `src/app.js` cùng `src/kho.js` và `src/ngay.js`: chọn giữ gọn cấu trúc 3 tệp nguồn trong `src/` để không phát sinh tệp thừa, dễ đọc diff theo từng task và đảm bảo mọi đọc ghi đều đi qua `src/kho.js`.

## Tiêu chí chấp nhận

1. Lệnh sach liệt kê đủ sách theo thứ tự trong dữ liệu và đúng số bản còn: chạy `node scripts/thu.js sach` in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, mã thoát 0.
2. Lệnh muon tạo phiếu mới với hạn trả sau 14 ngày: chạy `node scripts/thu.js muon S03 BD05` in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0.
3. Lệnh muon chấp nhận mã viết thường, lưu phiếu mới và làm giảm số bản còn khi chạy nối lệnh sach: chạy `node scripts/thu.js muon s03 bd05 + sach` in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát 0.
4. Lệnh muon thiếu tham số báo cách dùng: chạy `node scripts/thu.js muon S01` in `Cách dùng: node src/app.js muon <mã sách> <mã bạn đọc>`, mã thoát 1.
5. Lệnh muon kiểm lỗi không có sách trước lỗi không có bạn đọc và giữ nguyên chữ người dùng gõ: chạy `node scripts/thu.js muon s99 bd09` in `Không có sách s99`, mã thoát 1.
6. Lệnh muon không có bạn đọc báo lỗi đúng chữ người dùng gõ: chạy `node scripts/thu.js muon S01 BD09` in `Không có bạn đọc BD09`, mã thoát 1.
7. Lệnh muon kiểm lỗi bạn đọc có phiếu quá hạn trước lỗi sách hết bản: chạy `node scripts/thu.js muon S02 BD04` in `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1.
8. Lệnh muon kiểm lỗi bạn đọc đang mượn 3 cuốn trước lỗi sách hết bản: chạy `node scripts/thu.js muon S02 BD03` in `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1.
9. Lệnh muon báo lỗi khi sách đã hết bản: chạy `node scripts/thu.js muon S02 BD05` in `Sách S02 đã hết bản`, mã thoát 1.
10. Lệnh muon báo lỗi thì dữ liệu giữ nguyên khi kiểm lại bằng lệnh sach: chạy `node scripts/thu.js muon S02 BD05 + sach` in `Sách S02 đã hết bản`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, mã thoát 0.
11. Lệnh tra chấp nhận mã phiếu viết thường và trả đúng hạn: chạy `node scripts/thu.js tra pm004` in `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0.
12. Lệnh tra phiếu có hạn trả đúng hôm nay (PM008 hạn 18/12/2026) không tính là trễ hạn: chạy `node scripts/thu.js tra PM008` in `Đã trả phiếu PM008: S01 của BD05`, mã thoát 0.
13. Lệnh tra phiếu trễ hạn ghi số ngày trễ và sau khi trả bạn đọc hết quá hạn được mượn sách mới: chạy `node scripts/thu.js tra PM003 + muon S05 BD04` in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `Đã tạo phiếu PM010: S05 cho BD04, hạn trả 01/01/2027`, mã thoát 0.
14. Lệnh tra thiếu mã phiếu báo cách dùng: chạy `node scripts/thu.js tra` in `Cách dùng: node src/app.js tra <mã phiếu>`, mã thoát 1.
15. Lệnh tra không có phiếu giữ nguyên chữ viết thường người dùng gõ: chạy `node scripts/thu.js tra pm999` in `Không có phiếu pm999`, mã thoát 1.
16. Lệnh tra phiếu đã trả trước đó báo ngày đã trả: chạy `node scripts/thu.js tra PM001` in `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát 1.
17. Lệnh qua-han liệt kê phiếu chưa trả có hạn trước hôm nay theo hạn sớm trước: chạy `node scripts/thu.js qua-han` in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát 0.
18. Lệnh qua-han khi đã trả hết phiếu quá hạn báo không còn phiếu nào: chạy `node scripts/thu.js tra PM003 + tra PM009 + qua-han` in `Không có phiếu quá hạn`, mã thoát 0.
19. Lệnh lạ in khối cách dùng và mã thoát lỗi: chạy `node scripts/thu.js xoa-het` in `Cách dùng:`, mã thoát 1.
20. Lệnh tim tìm sách theo từ khóa chủ đề không dấu chữ thường và báo còn bản: chạy `node scripts/thu.js tim mang` in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát 0.
21. Lệnh tim tìm sách theo tên tác giả không dấu chữ thường: chạy `node scripts/thu.js tim hung` in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát 0.
22. Lệnh tim nhiều từ khóa trả về nhiều sách đúng thứ tự dữ liệu, phân biệt rõ hết và còn: chạy `node scripts/thu.js tim du lieu` in `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, mã thoát 0.
23. Lệnh tim không tìm thấy sách phù hợp in thông báo bình thường: chạy `node scripts/thu.js tim python` in `Không tìm thấy sách phù hợp với "python"`, mã thoát 0.
24. Lệnh tim thiếu từ khóa báo cách dùng: chạy `node scripts/thu.js tim` in `Cách dùng: node src/app.js tim <từ khóa>`, mã thoát 1.
25. Lệnh ban-doc xem thông tin bạn đọc đang có phiếu quá hạn với mã viết thường: chạy `node scripts/thu.js ban-doc bd04` in `BD04 | Trần Gia Khang | đang mượn 1/3 cuốn`, `PM003 | S04 | Cơ sở dữ liệu | hạn 10/12/2026 | trễ 8 ngày`, mã thoát 0.
26. Lệnh ban-doc sau khi bạn đọc trả hết sách báo không đang mượn sách nào: chạy `node scripts/thu.js tra PM008 + ban-doc BD05` in `BD05 | Đặng Minh Thư | đang mượn 0/3 cuốn`, `Không đang mượn sách nào`, mã thoát 0.
27. Lệnh ban-doc không có bạn đọc giữ nguyên chữ người dùng gõ: chạy `node scripts/thu.js ban-doc bd99` in `Không có bạn đọc bd99`, mã thoát 1.
28. Lệnh ban-doc thiếu mã bạn đọc báo cách dùng: chạy `node scripts/thu.js ban-doc` in `Cách dùng: node src/app.js ban-doc <mã bạn đọc>`, mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm, sửa hoặc xóa đầu sách trong `data/sach.json` (chị Ngọc tự chỉnh tệp theo tin nhắn).
- Không làm lệnh thêm, sửa hoặc xóa bạn đọc trong `data/ban_doc.json`.
- Không phân trang, không sắp xếp tùy chọn, không thêm cờ lọc nâng cao cho lệnh `tim` vì thư viện chỉ có vài chục đầu sách.
- Không làm tính năng gia hạn phiếu mượn, tính tiền phạt trễ hạn hoặc gửi thông báo tự động qua email/chat.
- Không xây dựng giao diện web, giao diện đồ họa hay dùng cơ sở dữ liệu ngoài; giữ nguyên Node.js thuần CommonJS và lưu tệp JSON.
- Không thay đổi câu chữ, thứ tự kiểm lỗi hay định dạng của 4 lệnh đã quy định trong `docs/hop_dong.md`.
