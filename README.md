# SAA English

Trang tự học thi AWS Solutions Architect Associate (SAA-C03) bằng tiếng Việt, dành cho người mới bắt đầu và còn yếu tiếng Anh.

Mở để học: https://doanhdd0210.github.io/saa-english/

Trên trang có:

- Lộ trình 26 tuần: mỗi tuần xem gì, tự làm gì trên AWS, làm xong phải xoá gì để khỏi tốn tiền.
- 35 buổi tiếng Anh, 350 từ hay gặp trong đề, mỗi buổi kèm một câu tập đọc đề.
- 118 thẻ dịch vụ và 31 bảng so sánh những thứ hay nhầm.
- 76 câu luyện theo tuần, một đề thi thử 65 câu có bấm giờ, sổ câu sai.

Câu hỏi và ví dụ do trang này tự soạn, không phải đề thi thật. Trang không thuộc Amazon Web Services.

## Chạy trên máy

Trang chỉ có HTML, CSS và JavaScript, không cần cài gì thêm:

```bash
python3 -m http.server 4620
```

Rồi mở http://localhost:4620.

## Ba điều cần nhớ khi sửa dữ liệu

1. Mã chép tiến độ sang máy khác đi theo thứ tự trong dữ liệu. Vì vậy từ, dịch vụ, bảng so sánh và câu hỏi mới phải thêm vào cuối, đừng chèn giữa, đừng đổi chỗ, đừng xoá.
2. Đổi bất kỳ file nào thì tăng số ở `CACHE` trong `sw.js`. Thêm file mới thì ghi thêm vào `FILES`, không thì mất mạng sẽ không mở được.
3. File dữ liệu mới phải được nối vào `js/data.js` hoặc `js/bank.js`.

## Cách ghi dữ liệu

### Buổi tiếng Anh: `data/chang-*.js`

```js
{
  n: 21,                 // số thứ tự buổi
  title: "Mạng VPC",
  intro: "Một câu giới thiệu.",
  words: [
    [
      "subnet",                                       // từ hoặc cụm từ
      "/ˈsʌbnet/",                                    // phiên âm Mỹ
      "danh từ",                                      // từ loại
      "mạng con trong VPC",                           // nghĩa
      "Place the database in a private **subnet**.",  // ví dụ, đánh dấu ** quanh từ đang học
      "Đặt database trong một private subnet.",       // dịch ví dụ
      "Gặp trong đề thì hiểu thế nào.",               // mẹo nhận biết
      ["network"],                                    // không bắt buộc: từ gần nghĩa cùng buổi,
    ],                                                // không đem làm đáp án nhiễu cho từ này
  ],
  q: {
    lines: [["Câu tiếng Anh.", "Bản dịch."]],
    ask: ["Which solution is the MOST secure?", "Giải pháp nào an toàn nhất?"],
    right: [["Đáp án đúng", "Bản dịch", "Vì sao đúng"]],   // hai đáp án nếu đề ghi (Choose two.)
    wrong: [["Đáp án sai", "Bản dịch", "Vì sao sai"]],
    keys: [["MOST secure", "Từ khoá này báo hiệu điều gì"]],  // phải chép y nguyên từ đề
  },
}
```

### Câu luyện và đề thi thử: `data/luyen-*.js`, `data/de-thu-*.js`

Giống phần `q` ở trên, thêm ba mục ở đầu:

```js
{
  id: "6a",   // mã riêng, không trùng và không đổi về sau
  w: 6,       // tuần học liên quan
  d: 1,       // mảng trong đề: 1 bảo mật, 2 chịu lỗi, 3 hiệu năng, 4 chi phí
  lines: [], ask: [], right: [], wrong: [], keys: [],
}
```

### Dịch vụ: `data/dich-vu.js`

```js
["efs", "Amazon EFS", "luu-tru", 7, 1, "Là gì", "Câu kiểu đề thi.", "Bản dịch.", "Cách nhớ."]
// mã, tên, nhóm, tuần, mức (1 phải nắm chắc, 2 hiểu dùng để làm gì, 3 nhận mặt là đủ), rồi bốn phần chữ
```

`NEAR` ở đầu file ghi những dịch vụ cũng làm được phần nào cùng một việc, để không đem chúng làm đáp án nhiễu cho nhau.

### Bảng so sánh: `data/so-sanh.js`

```js
["elb", 3, "ALB, NLB hay GWLB", "Câu chốt để phân biệt.", [
  ["Application Load Balancer", "Dùng khi nào.", "Câu kiểu đề thi.", "Bản dịch."],
]]
```

Trong một bảng, mỗi câu kiểu đề thi chỉ được hợp với đúng một dòng.

### Lộ trình: `data/lo-trinh.js`

Đầu file có ghi từng mục nghĩa là gì. Dấu đã làm được lưu theo số tuần, nên đừng đổi chỗ các tuần.
