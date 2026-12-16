// Bộ test hợp đồng của đề "Thư viện sách" (người soạn viết, KHÔNG sửa tệp này: bộ chấm dùng bản gốc).
// Mỗi ca chạy node src/app.js trên một bản sao mới của data/ (dữ liệu thật không đổi), hôm nay là 2026-12-18.
// Ca có nhiều lệnh thì chạy lần lượt trên cùng bản sao, chỉ so kết quả của lệnh cuối.
// Chạy: npm test   hoặc   node --test test/hop_dong.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
const APP = path.join(GOC, 'src', 'app.js');

function dong(chu) {
  const d = String(chu || '').replace(/\r\n/g, '\n').split('\n').map(x => x.trimEnd());
  while (d.length && d[d.length - 1] === '') d.pop();
  return d;
}
function chayChuoi(dsLenh, homNay) {
  const banSao = fs.mkdtempSync(path.join(os.tmpdir(), 'hop-dong-'));
  fs.cpSync(path.join(GOC, 'data'), banSao, { recursive: true });
  const env = { ...process.env, APP_DATA: banSao, HOM_NAY: homNay || '2026-12-18' };
  try {
    let r;
    for (const lenh of dsLenh) r = spawnSync(process.execPath, [APP, ...lenh], { encoding: 'utf8', env, timeout: 20000 });
    return { ma: r.status, ra: dong(r.stdout), loi: dong(r.stderr) };
  } finally {
    fs.rmSync(banSao, { recursive: true, force: true });
  }
}
// ra: các dòng in ra đúng từng chữ, mã thoát 0. loi: một dòng báo lỗi (console.error), không in gì ra, mã thoát 1.
// cachDung: dòng báo lỗi đầu tiên là "Cách dùng:", mã thoát 1.
function kiem(ca) {
  const r = chayChuoi(ca.lenh, ca.homNay);
  if (ca.ra) {
    assert.deepStrictEqual(r.ra, ca.ra);
    assert.strictEqual(r.ma, 0);
  } else {
    assert.deepStrictEqual(r.ra, [], 'lỗi phải in bằng console.error, không in ra màn hình');
    if (ca.cachDung) assert.strictEqual(r.loi[0], 'Cách dùng:');
    else assert.deepStrictEqual(r.loi, [ca.loi]);
    assert.strictEqual(r.ma, 1);
  }
}

const SACH = [
  'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2',
  'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1',
  'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3',
  'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
  'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1',
  'S06 | Git cho người mới | Vũ Đức Anh | còn 1/2',
  'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1',
  'S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2',
];
const CA = [
  { ten: 'sach: mọi sách theo thứ tự trong dữ liệu, số bản còn', lenh: [['sach']], ra: SACH },
  { ten: 'muon: tạo phiếu mới, hạn trả sau 14 ngày', lenh: [['muon', 'S03', 'BD05']], ra: ['Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027'] },
  { ten: 'muon: phiếu được ghi lại, sach bớt một bản', lenh: [['muon', 'S03', 'BD05'], ['sach']], ra: SACH.map(d => d.replace('còn 2/3', 'còn 1/3')) },
  { ten: 'muon: không có sách', lenh: [['muon', 'S99', 'BD01']], loi: 'Không có sách S99' },
  { ten: 'muon: không có bạn đọc', lenh: [['muon', 'S01', 'BD09']], loi: 'Không có bạn đọc BD09' },
  { ten: 'muon: bạn đọc có sách quá hạn', lenh: [['muon', 'S05', 'BD04']], loi: 'BD04 có sách quá hạn, cần trả trước khi mượn' },
  { ten: 'muon: bạn đọc đang mượn 3 cuốn', lenh: [['muon', 'S03', 'BD03']], loi: 'BD03 đang mượn 3 cuốn, không mượn thêm được' },
  { ten: 'muon: sách hết bản', lenh: [['muon', 'S02', 'BD05']], loi: 'Sách S02 đã hết bản' },
  { ten: 'muon: thiếu tham số', lenh: [['muon', 'S01']], loi: 'Cách dùng: node src/app.js muon <mã sách> <mã bạn đọc>' },
  { ten: 'muon: báo lỗi thì dữ liệu giữ nguyên', lenh: [['muon', 'S02', 'BD05'], ['sach']], ra: SACH },
  { ten: 'tra: trả đúng hạn', lenh: [['tra', 'PM004']], ra: ['Đã trả phiếu PM004: S03 của BD03'] },
  { ten: 'tra: trả trễ hạn', lenh: [['tra', 'PM003']], ra: ['Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)'] },
  { ten: 'tra: phiếu đã trả', lenh: [['tra', 'PM001']], loi: 'Phiếu PM001 đã trả ngày 02/12/2026' },
  { ten: 'tra: không có phiếu', lenh: [['tra', 'PM999']], loi: 'Không có phiếu PM999' },
  { ten: 'qua-han: phiếu quá hạn, hạn sớm trước', lenh: [['qua-han']],
    ra: ['PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày', 'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày'] },
  { ten: 'qua-han: trả hết thì không còn phiếu quá hạn', lenh: [['tra', 'PM003'], ['tra', 'PM009'], ['qua-han']], ra: ['Không có phiếu quá hạn'] },
  { ten: 'không gõ lệnh: in cách dùng', lenh: [[]], cachDung: true },
  { ten: 'lệnh lạ: in cách dùng', lenh: [['xoa-het']], cachDung: true },
];

for (const ca of CA) test(ca.ten, () => kiem(ca));
