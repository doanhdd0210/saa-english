# SAA English

300 từ và cụm từ tiếng Anh hay gặp trong đề AWS Solutions Architect Associate (SAA-C03), chia thành 30 buổi. Mỗi buổi có 10 từ, 10 câu làm thử và 1 câu tập đọc đề.

Mở để học: https://doanhdd0210.github.io/saa-english/

Câu hỏi và ví dụ do trang này tự soạn, không phải đề thi thật.

## Chạy trên máy

Trang chỉ có HTML, CSS và JavaScript, không cần cài gì thêm:

```bash
python3 -m http.server 4620
```

Rồi mở http://localhost:4620.

## Cách ghi dữ liệu

Mỗi file `data/chang-*.js` là một danh sách buổi học:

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

Đổi file trong trang thì tăng số ở `CACHE` trong `sw.js`.
