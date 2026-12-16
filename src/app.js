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
  '  node src/app.js tim <từ khóa>                 tìm sách theo tên hoặc tác giả (không dấu)',
  '  node src/app.js ban-doc <mã bạn đọc>          xem thông tin và phiếu đang mượn của bạn đọc',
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

function coQuaHan(maBanDoc, phieuMuon, ngay) {
  return phieuChuaTra(phieuMuon).some((p) => p.ban_doc === maBanDoc && p.han_tra < ngay);
}

function maPhieuMoi(phieuMuon) {
  let max = 0;
  for (const p of phieuMuon) {
    const so = Number(String(p.ma).replace(/\D/g, '')) || 0;
    if (so > max) max = so;
  }
  return 'PM' + String(max + 1).padStart(3, '0');
}

function lenhMuon(thamSo) {
  const maSachRaw = String(thamSo[1] || '').trim();
  const maBdRaw = String(thamSo[2] || '').trim();
  if (!maSachRaw || !maBdRaw) {
    return { ma: 1, loi: ['Cách dùng: node src/app.js muon <mã sách> <mã bạn đọc>'] };
  }
  const dsSach = docDuLieu('sach');
  const sachObj = dsSach.find((s) => chuanMa(s.ma) === chuanMa(maSachRaw));
  if (!sachObj) return { ma: 1, loi: [`Không có sách ${maSachRaw}`] };

  const dsBanDoc = docDuLieu('ban_doc');
  const bd = dsBanDoc.find((b) => chuanMa(b.ma) === chuanMa(maBdRaw));
  if (!bd) return { ma: 1, loi: [`Không có bạn đọc ${maBdRaw}`] };

  const phieuMuon = docDuLieu('phieu_muon');
  const ngay = homNay();
  if (coQuaHan(bd.ma, phieuMuon, ngay)) {
    return { ma: 1, loi: [`${bd.ma} có sách quá hạn, cần trả trước khi mượn`] };
  }
  const dangGiu = phieuChuaTra(phieuMuon).filter((p) => p.ban_doc === bd.ma).length;
  if (dangGiu >= 3) {
    return { ma: 1, loi: [`${bd.ma} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (soBanCon(sachObj, phieuMuon) <= 0) {
    return { ma: 1, loi: [`Sách ${sachObj.ma} đã hết bản`] };
  }
  const maMoi = maPhieuMoi(phieuMuon);
  const hanTra = congNgay(ngay, 14);
  phieuMuon.push({
    ma: maMoi,
    sach: sachObj.ma,
    ban_doc: bd.ma,
    ngay_muon: ngay,
    han_tra: hanTra,
    ngay_tra: null,
  });
  ghiDuLieu('phieu_muon', phieuMuon);
  return { ma: 0, dong: [`Đã tạo phiếu ${maMoi}: ${sachObj.ma} cho ${bd.ma}, hạn trả ${inNgay(hanTra)}`] };
}

function lenhTra(thamSo) {
  const maPhieuRaw = String(thamSo[1] || '').trim();
  if (!maPhieuRaw) {
    return { ma: 1, loi: ['Cách dùng: node src/app.js tra <mã phiếu>'] };
  }
  const phieuMuon = docDuLieu('phieu_muon');
  const phieu = phieuMuon.find((p) => chuanMa(p.ma) === chuanMa(maPhieuRaw));
  if (!phieu) {
    return { ma: 1, loi: [`Không có phiếu ${maPhieuRaw}`] };
  }
  if (phieu.ngay_tra !== null) {
    return { ma: 1, loi: [`Phiếu ${phieu.ma} đã trả ngày ${inNgay(phieu.ngay_tra)}`] };
  }
  const ngay = homNay();
  phieu.ngay_tra = ngay;
  ghiDuLieu('phieu_muon', phieuMuon);
  const tre = soNgay(phieu.han_tra, ngay);
  const duoi = tre > 0 ? ` (trễ ${tre} ngày)` : '';
  return { ma: 0, dong: [`Đã trả phiếu ${phieu.ma}: ${phieu.sach} của ${phieu.ban_doc}${duoi}`] };
}

function lenhQuaHan() {
  const phieuMuon = docDuLieu('phieu_muon');
  const ngay = homNay();
  const ds = phieuChuaTra(phieuMuon)
    .filter((p) => p.han_tra < ngay)
    .sort((a, b) => a.han_tra.localeCompare(b.han_tra) || a.ma.localeCompare(b.ma));
  if (!ds.length) {
    return { ma: 0, dong: ['Không có phiếu quá hạn'] };
  }
  const dong = ds.map(
    (p) => `${p.ma} | ${p.sach} | ${p.ban_doc} | hạn ${inNgay(p.han_tra)} | trễ ${soNgay(p.han_tra, ngay)} ngày`
  );
  return { ma: 0, dong };
}

function boDau(chu) {
  return String(chu || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

function lenhTim(thamSo) {
  const tuKhoa = thamSo.slice(1).join(' ').trim();
  if (!tuKhoa) {
    return { ma: 1, loi: ['Cách dùng: node src/app.js tim <từ khóa>'] };
  }
  const dich = boDau(tuKhoa);
  const dsSach = docDuLieu('sach');
  const phieuMuon = docDuLieu('phieu_muon');
  const khop = dsSach.filter((s) => boDau(s.ten).includes(dich) || boDau(s.tac_gia).includes(dich));
  if (!khop.length) {
    return { ma: 0, dong: [`Không tìm thấy sách phù hợp với "${tuKhoa}"`] };
  }
  const dong = khop.map((s) => {
    const con = soBanCon(s, phieuMuon);
    const tinhTrang = con > 0 ? `còn ${con}/${s.so_ban}` : `hết (0/${s.so_ban})`;
    return `${s.ma} | ${s.ten} | ${s.tac_gia} | ${tinhTrang}`;
  });
  return { ma: 0, dong };
}

function lenhBanDoc(thamSo) {
  const maBdRaw = String(thamSo[1] || '').trim();
  if (!maBdRaw) {
    return { ma: 1, loi: ['Cách dùng: node src/app.js ban-doc <mã bạn đọc>'] };
  }
  const dsBanDoc = docDuLieu('ban_doc');
  const bd = dsBanDoc.find((b) => chuanMa(b.ma) === chuanMa(maBdRaw));
  if (!bd) {
    return { ma: 1, loi: [`Không có bạn đọc ${maBdRaw}`] };
  }
  const dsSach = docDuLieu('sach');
  const tenSachTheoMa = new Map(dsSach.map((s) => [s.ma, s.ten]));
  const phieuMuon = docDuLieu('phieu_muon');
  const ngay = homNay();
  const dangMuon = phieuChuaTra(phieuMuon)
    .filter((p) => p.ban_doc === bd.ma)
    .sort((a, b) => a.han_tra.localeCompare(b.han_tra) || a.ma.localeCompare(b.ma));
  const dong = [`${bd.ma} | ${bd.ten} | đang mượn ${dangMuon.length}/3 cuốn`];
  if (!dangMuon.length) {
    dong.push('Không đang mượn sách nào');
  } else {
    for (const p of dangMuon) {
      const tenSach = tenSachTheoMa.get(p.sach) || p.sach;
      const duoi = p.han_tra < ngay ? ` | trễ ${soNgay(p.han_tra, ngay)} ngày` : '';
      dong.push(`  ${p.ma} | ${p.sach} | ${tenSach} | hạn ${inNgay(p.han_tra)}${duoi}`);
    }
  }
  return { ma: 0, dong };
}

// Chạy một lệnh. thamSo: mảng chữ sau "node src/app.js", ví dụ ['muon', 'S03', 'BD05'].
// Trả { ma: mã thoát, dong: các dòng in ra màn hình (console.log), loi: các dòng báo lỗi (console.error) }.
function chay(thamSo) {
  const lenh = thamSo[0];
  if (lenh === 'sach') return lenhSach();
  if (lenh === 'muon') return lenhMuon(thamSo);
  if (lenh === 'tra') return lenhTra(thamSo);
  if (lenh === 'qua-han') return lenhQuaHan();
  if (lenh === 'tim') return lenhTim(thamSo);
  if (lenh === 'ban-doc') return lenhBanDoc(thamSo);
  return { ma: 1, loi: CACH_DUNG };
}

if (require.main === module) {
  const kq = chay(process.argv.slice(2));
  if (kq.dong) console.log(kq.dong.join('\n'));
  if (kq.loi) console.error(kq.loi.join('\n'));
  process.exitCode = kq.ma;
}

module.exports = { chay, CACH_DUNG };
