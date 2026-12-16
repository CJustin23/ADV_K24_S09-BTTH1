// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/hop_dong.md.
const { docDuLieu, ghiDuLieu } = require('./kho');
const { homNay, congNgay, soNgay, inNgay } = require('./ngay');

const CACH_DUNG = [
  'Cách dùng:',
  '  node src/app.js sach                          danh sách sách và số bản còn',
  '  node src/app.js muon <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js tra <mã phiếu>                trả sách',
  '  node src/app.js qua-han                       phiếu quá hạn chưa trả',
];

function chuanMa(s) {
  return String(s || '').trim().toUpperCase();
}

function phieuChuaTra(phieuMuon) {
  return phieuMuon.filter((p) => p.ngay_tra === null);
}

function soBanCon(sachObj, phieuMuon) {
  const dangMuon = phieuChuaTra(phieuMuon).filter((p) => p.sach === sachObj.ma).length;
  return sachObj.so_ban - dangMuon;
}

function lenhSach() {
  const dsSach = docDuLieu('sach');
  const phieuMuon = docDuLieu('phieu_muon');
  const dong = dsSach.map(
    (s) => `${s.ma} | ${s.ten} | ${s.tac_gia} | còn ${soBanCon(s, phieuMuon)}/${s.so_ban}`
  );
  return { ma: 0, dong };
}

// Chạy một lệnh. thamSo: mảng chữ sau "node src/app.js", ví dụ ['muon', 'S03', 'BD05'].
// Trả { ma: mã thoát, dong: các dòng in ra màn hình (console.log), loi: các dòng báo lỗi (console.error) }.
function chay(thamSo) {
  const lenh = thamSo[0];
  if (lenh === 'sach') return lenhSach();
  return { ma: 1, loi: CACH_DUNG };
}

if (require.main === module) {
  const kq = chay(process.argv.slice(2));
  if (kq.dong) console.log(kq.dong.join('\n'));
  if (kq.loi) console.error(kq.loi.join('\n'));
  process.exitCode = kq.ma;
}

module.exports = { chay, CACH_DUNG };
