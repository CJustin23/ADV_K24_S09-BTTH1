// Bộ test cho lệnh mở tim <từ khóa> chạy trên bản sao dữ liệu qua APP_DATA.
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

function chayLenh(thamSo) {
  const banSao = fs.mkdtempSync(path.join(os.tmpdir(), 'tim-test-'));
  fs.cpSync(path.join(GOC, 'data'), banSao, { recursive: true });
  const env = { ...process.env, APP_DATA: banSao, HOM_NAY: '2026-12-18' };
  try {
    const r = spawnSync(process.execPath, [APP, ...thamSo], { encoding: 'utf8', env, timeout: 20000 });
    return { ma: r.status, ra: dong(r.stdout), loi: dong(r.stderr) };
  } finally {
    fs.rmSync(banSao, { recursive: true, force: true });
  }
}

test('tim: tìm theo chủ đề không dấu chữ thường (còn bản)', () => {
  const r = chayLenh(['tim', 'mang']);
  assert.strictEqual(r.ma, 0);
  assert.deepStrictEqual(r.loi, []);
  assert.deepStrictEqual(r.ra, ['S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3']);
});

test('tim: tìm theo tên tác giả không dấu chữ thường', () => {
  const r = chayLenh(['tim', 'hung']);
  assert.strictEqual(r.ma, 0);
  assert.deepStrictEqual(r.ra, ['S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2']);
});

test('tim: từ khóa nhiều từ trả về đúng thứ tự dữ liệu, hiện rõ hết và còn', () => {
  const r = chayLenh(['tim', 'du', 'lieu']);
  assert.strictEqual(r.ma, 0);
  assert.deepStrictEqual(r.ra, [
    'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)',
    'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
  ]);
});

test('tim: tìm khớp cả chữ đ/Đ viết không dấu', () => {
  const r = chayLenh(['tim', 'do']);
  assert.strictEqual(r.ma, 0);
  assert.deepStrictEqual(r.ra, ['S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1']);
});

test('tim: không có sách phù hợp trả mã thoát 0', () => {
  const r = chayLenh(['tim', 'python']);
  assert.strictEqual(r.ma, 0);
  assert.deepStrictEqual(r.loi, []);
  assert.deepStrictEqual(r.ra, ['Không tìm thấy sách phù hợp với "python"']);
});

test('tim: thiếu từ khóa báo cách dùng qua stderr và mã thoát 1', () => {
  const r = chayLenh(['tim']);
  assert.strictEqual(r.ma, 1);
  assert.deepStrictEqual(r.ra, []);
  assert.deepStrictEqual(r.loi, ['Cách dùng: node src/app.js tim <từ khóa>']);
});
