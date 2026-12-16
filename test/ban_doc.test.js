// Bộ test cho lệnh mở ban-doc <mã bạn đọc> chạy trên bản sao dữ liệu qua APP_DATA và HOM_NAY.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
const APP = path.join(GOC, 'src', 'app.js');

function dong(chu) {
  const d = String(chu || '').replace(/\r\n/g, '\n').split('\n').map((x) => x.trimEnd());
  while (d.length && d[d.length - 1] === '') d.pop();
  return d;
}

function chayChuoi(dsLenh, homNay) {
  const banSao = fs.mkdtempSync(path.join(os.tmpdir(), 'bandoc-test-'));
  fs.cpSync(path.join(GOC, 'data'), banSao, { recursive: true });
  const env = { ...process.env, APP_DATA: banSao, HOM_NAY: homNay || '2026-12-18' };
  try {
    let r;
    for (const lenh of dsLenh) {
      r = spawnSync(process.execPath, [APP, ...lenh], { encoding: 'utf8', env, timeout: 20000 });
    }
    return { ma: r.status, ra: dong(r.stdout), loi: dong(r.stderr) };
  } finally {
    fs.rmSync(banSao, { recursive: true, force: true });
  }
}

test('ban-doc: xem bạn đọc có phiếu quá hạn với mã viết thường', () => {
  const r = chayChuoi([['ban-doc', 'bd04']]);
  assert.strictEqual(r.ma, 0);
  assert.deepStrictEqual(r.loi, []);
  assert.deepStrictEqual(r.ra, [
    'BD04 | Trần Gia Khang | đang mượn 1/3 cuốn',
    '  PM003 | S04 | Cơ sở dữ liệu | hạn 10/12/2026 | trễ 8 ngày',
  ]);
});

test('ban-doc: phiếu hạn đúng hôm nay chưa trễ, qua ngày HOM_NAY=2026-12-23 hiện trễ 5 ngày', () => {
  const r1 = chayChuoi([['ban-doc', 'BD05']], '2026-12-18');
  assert.strictEqual(r1.ma, 0);
  assert.deepStrictEqual(r1.ra, [
    'BD05 | Đặng Minh Thư | đang mượn 1/3 cuốn',
    '  PM008 | S01 | Lập trình JavaScript cơ bản | hạn 18/12/2026',
  ]);
  const r2 = chayChuoi([['ban-doc', 'BD05']], '2026-12-23');
  assert.strictEqual(r2.ma, 0);
  assert.deepStrictEqual(r2.ra, [
    'BD05 | Đặng Minh Thư | đang mượn 1/3 cuốn',
    '  PM008 | S01 | Lập trình JavaScript cơ bản | hạn 18/12/2026 | trễ 5 ngày',
  ]);
});

test('ban-doc: sau khi trả hết sách báo không đang mượn sách nào', () => {
  const r = chayChuoi([['tra', 'PM008'], ['ban-doc', 'BD05']]);
  assert.strictEqual(r.ma, 0);
  assert.deepStrictEqual(r.ra, [
    'BD05 | Đặng Minh Thư | đang mượn 0/3 cuốn',
    'Không đang mượn sách nào',
  ]);
});

test('ban-doc: không có bạn đọc giữ nguyên chữ người dùng gõ', () => {
  const r = chayChuoi([['ban-doc', 'bd99']]);
  assert.strictEqual(r.ma, 1);
  assert.deepStrictEqual(r.ra, []);
  assert.deepStrictEqual(r.loi, ['Không có bạn đọc bd99']);
});

test('ban-doc: thiếu mã bạn đọc báo cách dùng', () => {
  const r = chayChuoi([['ban-doc']]);
  assert.strictEqual(r.ma, 1);
  assert.deepStrictEqual(r.ra, []);
  assert.deepStrictEqual(r.loi, ['Cách dùng: node src/app.js ban-doc <mã bạn đọc>']);
});
