# SAA English

Trang tự học thi AWS Solutions Architect Associate (SAA-C03) bằng tiếng Việt, dành cho người mới bắt đầu và còn yếu tiếng Anh.

Mở để học: https://doanhdd0210.github.io/saa-english/

Trên trang có:

- Lộ trình 26 tuần: mỗi tuần xem gì, tự làm gì trên AWS, làm xong phải xoá gì để khỏi tốn tiền.
- 55 buổi tiếng Anh, 550 từ: 20 buổi chữ nền cho người gần như chưa biết gì, rồi 35 buổi từ hay gặp trong đề. Buổi nào cũng có một câu tập đọc.
- Nghĩa ghi ngay dưới từng chữ trong mọi câu tiếng Anh. Chạm vào chữ để xem kỹ hơn và nghe đọc. Từ nào ôn mà nhớ chắc rồi thì tự hết ghi nghĩa.
- Mỗi ngày ôn nhiều nhất 90 thẻ. Nghỉ học lâu quay lại thì phần dồn được chia ra mấy ngày, hết dồn mới thêm chữ mới.
- Chỗ dán câu đề lấy ở nơi khác vào để xem nghĩa từng chữ.
- 118 thẻ dịch vụ và 31 bảng so sánh những thứ hay nhầm.
- 76 câu luyện theo tuần, ba đề thi thử 65 câu có bấm giờ, sổ câu sai.
- Năm trò chơi từ vựng, thích thì chơi: chữ rơi, ghép cặp, nghe đoán nghĩa, xếp câu, soi từ khoá.
- Trợ lý AI: soạn sẵn câu hỏi theo đúng chỗ đang học rồi mở ChatGPT hay Claude, hoặc trả lời ngay trong trang.

Câu hỏi và ví dụ do trang này tự soạn, không phải đề thi thật. Trang không thuộc Amazon Web Services.

## Chạy trên máy

Trang chỉ có HTML, CSS và JavaScript, không cần cài gì thêm:

```bash
python3 -m http.server 4620
```

Rồi mở http://localhost:4620.

## Trợ lý AI

Trang không có máy chủ, nên không có khoá AI nào nằm trong mã nguồn. Có hai cách hỏi:

- Bấm “Hỏi ChatGPT” hay “Hỏi Claude”: mở trang đó với câu hỏi soạn sẵn. Câu hỏi cũng được chép sẵn, ô chat trống thì dán vào.
- Hỏi ngay trong trang: người học tự lấy khoá Gemini miễn phí ở Google AI Studio rồi dán vào trang Trợ lý AI. Khoá nằm trong `localStorage` của trình duyệt đó, để riêng ở mục `saa-english-ai`, không có trong mã chép tiến độ, và chỉ gửi tới Google.

Google đổi model thì sửa `MODEL` trong `js/gemini.js`. Câu hỏi soạn sẵn nằm ở `TASKS` trong `js/ai.js`. Muốn trang gọi thêm máy chủ khác thì phải thêm vào `connect-src` ở đầu `index.html`.

## Ba điều cần nhớ khi sửa dữ liệu

1. Mã chép tiến độ sang máy khác đi theo thứ tự trong dữ liệu. Vì vậy dịch vụ, bảng so sánh và câu hỏi mới phải thêm vào cuối, đừng chèn giữa, đừng đổi chỗ, đừng xoá. Buổi tiếng Anh thì đi theo số `n`: buổi mới lấy số lớn hơn mọi buổi đang có, còn học trước hay sau là do thứ tự trong `PHASES` của `js/data.js`.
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

Buổi chữ nền (`data/chang-nen.js`) có thêm một mẫu câu:

```js
pattern: {
  title: "Ai + làm gì",
  note: "Giải thích ngắn.",
  lines: [["Câu tiếng Anh.", "Bản dịch."]],
},
```

### Nghĩa từng chữ: `data/nghia.js`

Mỗi dòng là một chữ hoặc một cụm, đầu file có ghi đủ các ký hiệu:

```
bucket, buckets = thùng chứa file | nơi chứa file trong Amazon S3
```

Trước dấu `=` là các dạng của chữ, tên riêng thì viết đúng chữ hoa. Sau đó là nghĩa ngắn hiện ở dưới chữ, sau dấu `|` là phần chỉ hiện khi chạm vào. Dạng thêm đuôi đều đặn như -s, -ed, -ing thì trang tự hiểu, không cần ghi. Viết câu mới mà có chữ lạ thì thêm vào đây, không thì người học chạm vào chỉ thấy báo là chưa có.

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

Một đáp án đúng thì có bốn lựa chọn, hai đáp án đúng (Choose two.) thì năm, ba đáp án đúng (Choose three.) thì sáu.

Muốn thêm một đề 65 câu: viết file câu hỏi, đặt cho đề một chữ cái mới trong `PAPERS` của `js/bank.js`, rồi thêm chữ đó vào `KIND` và `SAVE_FOR` trong `js/practice.js`, nhớ sửa luôn chữ “ba đề” ở file này. Bốn mảng của mỗi đề có 20, 17, 15 và 13 câu. Chữ cái nằm trong mã chép tiến độ, nên đề nào có chữ rồi thì đừng đổi. Chữ `s` và `o` đã dùng cho đề ngắn và đề ngoài.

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
