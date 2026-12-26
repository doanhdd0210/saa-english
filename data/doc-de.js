// Nội dung cho trang "Tập đọc đề", đoạn đề mẫu ở trang chính và phần thông tin kỳ thi.

// Đoạn đề mẫu: chữ thường, hoặc [chữ hiện ra, mã của từ trong các buổi học].
// Từ nào đã học thì đoạn này tự tô vàng từ đó.
export const SAMPLE = {
  parts: [
    "A company ", ["hosts", "host"], " a web ", ["application", "application"], " ", ["on premises", "on-premises"],
    ". The ", ["application", "application"], " ", ["experiences", "experience"], " ", ["unpredictable", "unpredictable"], " traffic ", ["spikes", "spike"],
    " during ", ["peak hours", "peak-hours"], ". The company wants to ", ["migrate", "migrate"], " to AWS ",
    ["with minimal changes", "with-minimal-changes"], ". The data ", ["must", "must"], " be ", ["encrypted", "encrypt"], " ",
    ["at rest", "at-rest"], ", and the system cannot ", ["tolerate", "tolerate"], " ", ["downtime", "downtime"],
    ". Which ", ["solution", "solution"], " will ", ["meet", "meet"], " these ", ["requirements", "requirement"],
    " with the ", ["LEAST", "least"], " ", ["operational overhead", "operational-overhead"], "?",
  ],
  vi: "Một công ty đặt ứng dụng web ở máy chủ riêng. Ứng dụng gặp những đợt truy cập tăng vọt không đoán trước được trong giờ cao điểm. Công ty muốn chuyển lên AWS mà chỉ thay đổi ít nhất có thể. Dữ liệu phải được mã hoá khi nằm trong kho, và hệ thống không chấp nhận được thời gian ngừng. Giải pháp nào đáp ứng những yêu cầu này mà tốn ít công vận hành nhất?",
};

export const STEPS = [
  ["Đọc câu cuối trước", "Câu cuối cho biết đề hỏi gì, và chữ viết hoa nào quyết định đáp án: MOST cost-effective, LEAST operational overhead, MOST secure."],
  ["Tìm các điều kiện cứng", "Quay lên trên, tìm must, without, within, up to và mọi con số. Đáp án nào phạm một điều là loại."],
  ["Đọc lướt phần kể chuyện", "Chỉ cần biết hệ thống đang có gì và đang bị gì. Không hiểu hết từng chữ cũng không sao."],
  ["Loại trước, chọn sau", "Thường loại ngay được hai đáp án. Hai cái còn lại thì so bằng chữ viết hoa ở câu cuối."],
];

export const ASKS = [
  ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng được những yêu cầu này?", "Đáp án nào thoả hết yêu cầu là đúng."],
  ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?", "Chọn dịch vụ AWS lo sẵn, serverless."],
  ["Which solution will meet these requirements MOST cost-effectively?", "Giải pháp nào đáp ứng yêu cầu mà tiết kiệm nhất?", "Trong các đáp án đúng, chọn cái rẻ nhất."],
  ["What should a solutions architect do to meet these requirements?", "Kiến trúc sư giải pháp nên làm gì để đáp ứng những yêu cầu này?", "Câu dài nhưng chỉ có nghĩa: “Nên làm gì?”"],
  ["Which combination of steps should the company take? (Choose two.)", "Công ty nên kết hợp những bước nào? (Chọn hai.)", "Phải chọn đủ hai đáp án."],
  ["What is the MOST secure way to meet this requirement?", "Cách nào an toàn nhất để đáp ứng yêu cầu này?", "Ưu tiên IAM role, quyền tối thiểu, đường riêng."],
];

export const FACTS = {
  checked: "26/12/2026",
  items: [
    "65 câu trong 130 phút, tức là 2 phút một câu.",
    "Đậu từ 720 điểm trên thang 1000. Phí thi 150 USD.",
    "15 câu không tính điểm, nhưng đề không cho biết là câu nào.",
    "Chọn sai không bị trừ điểm. Đừng bỏ trống câu nào.",
    "Chưa có đề tiếng Việt.",
    "Thi bằng tiếng Anh mà không phải người bản xứ thì xin được thêm 30 phút. Vào tài khoản AWS Certification, chọn ESL +30 MINUTES trước khi đăng ký ngày thi.",
    "Đổi ngày thi được tối đa hai lần, trễ nhất là 24 giờ trước giờ thi.",
    "Trượt thì chờ 14 ngày rồi đóng đủ phí để thi lại, không giới hạn số lần.",
  ],
  practice: "https://skillbuilder.aws/learn/6NV91XYP1P/official-practice-question-set-aws-certified-solutions-architect--associate-saac03--english/N1HSPV1K17",
  links: [
    ["Trang kỳ thi", "https://aws.amazon.com/certification/certified-solutions-architect-associate/"],
    ["Exam guide SAA-C03", "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html"],
    ["Đăng ký, đổi ngày, xin thêm 30 phút", "https://aws.amazon.com/certification/policies/before-testing/"],
    ["Điểm và thi lại", "https://aws.amazon.com/certification/policies/after-testing/"],
  ],
};
