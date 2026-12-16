// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/hop_dong.md.
const CACH_DUNG = [
  'Cách dùng:',
  '  node src/app.js sach                          danh sách sách và số bản còn',
  '  node src/app.js muon <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js tra <mã phiếu>                trả sách',
  '  node src/app.js qua-han                       phiếu quá hạn chưa trả',
];

// Chạy một lệnh. thamSo: mảng chữ sau "node src/app.js", ví dụ ['muon', 'S03', 'BD05'].
// Trả { ma: mã thoát, dong: các dòng in ra màn hình (console.log), loi: các dòng báo lỗi (console.error) }.
// Chưa làm lệnh nào: lệnh nào cũng trả cách dùng, mã thoát 1.
function chay(thamSo) {
  return { ma: 1, loi: CACH_DUNG };
}

if (require.main === module) {
  const kq = chay(process.argv.slice(2));
  if (kq.dong) console.log(kq.dong.join('\n'));
  if (kq.loi) console.error(kq.loi.join('\n'));
  process.exitCode = kq.ma;
}

module.exports = { chay, CACH_DUNG };
