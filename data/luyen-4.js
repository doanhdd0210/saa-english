// Câu luyện tuần 16 đến 19. Cách ghi: xem luyen-1.js và README.md
export default [
  /* Tuần 16: nhiều tài khoản và vận hành */
  {
    id: "16a", w: 16, d: 1,
    lines: [
      ["Administrators connect to EC2 instances in private subnets with SSH through a bastion host.", "Quản trị viên vào các máy EC2 ở private subnet bằng SSH, đi qua một bastion host."],
      ["The security team wants to close port 22, remove the bastion host, and log every session.", "Đội bảo mật muốn đóng cổng 22, bỏ bastion host và ghi lại mọi phiên làm việc."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Use AWS Systems Manager Session Manager to connect to the instances.", "Dùng Session Manager của AWS Systems Manager để vào máy.", "Vào máy không cần SSH, không mở cổng nào, phiên làm việc được ghi lại."]],
    wrong: [
      ["Move the instances to a public subnet and allow SSH only from the office IP address.", "Đưa máy ra public subnet và chỉ cho SSH từ IP văn phòng.", "Đưa ra public còn hở hơn, và vẫn phải mở cổng 22."],
      ["Create a new bastion host that requires MFA.", "Tạo bastion host mới có bắt MFA.", "Vẫn còn bastion và vẫn còn cổng 22."],
      ["Run the commands with EC2 user data.", "Chạy lệnh bằng user data của EC2.", "User data chạy lúc máy khởi động lần đầu, không phải để vào máy làm việc."],
    ],
    keys: [["close port 22", "vào máy không cần SSH → Session Manager"], ["log every session", "ghi lại từng phiên"]],
  },
  {
    id: "16b", w: 16, d: 2,
    lines: [
      ["A company must create the same resources in 25 AWS accounts and three Regions.", "Một công ty phải tạo cùng một bộ tài nguyên ở 25 tài khoản AWS và ba Region."],
      ["The resources are already defined in an AWS CloudFormation template.", "Bộ tài nguyên đã được khai báo trong một template CloudFormation."],
    ],
    ask: ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Use AWS CloudFormation StackSets to deploy the template to all accounts and Regions.", "Dùng CloudFormation StackSets để triển khai template ra mọi tài khoản và Region.", "Làm một lần, mọi nơi giống hệt nhau."]],
    wrong: [
      ["Sign in to each account and use the template to create a stack in each of the three Regions.", "Đăng nhập từng tài khoản rồi dùng template tạo stack ở từng Region trong ba Region.", "75 lần làm tay."],
      ["Copy the template to an S3 bucket in each account.", "Chép template vào S3 bucket ở từng tài khoản.", "Mới chép file, chưa dựng được gì."],
      ["Use AWS CloudTrail to create the resources in the other accounts.", "Dùng AWS CloudTrail tạo tài nguyên ở các tài khoản kia.", "CloudTrail chỉ ghi lại lệnh gọi API."],
    ],
    keys: [["25 AWS accounts and three Regions", "một template cho nhiều nơi → StackSets"], ["LEAST operational overhead", "→ loại cách làm tay"]],
  },
  {
    id: "16c", w: 16, d: 4,
    lines: [
      ["A company has 10 AWS accounts in AWS Organizations, and each account has its own VPC and NAT gateways.", "Một công ty có 10 tài khoản trong AWS Organizations, tài khoản nào cũng có VPC và NAT gateway riêng."],
      ["Most of the NAT gateways are idle.", "Phần lớn NAT gateway ngồi không."],
      ["The company wants all accounts to run their workloads in one central VPC to reduce network costs, but the accounts must stay separate.", "Công ty muốn mọi tài khoản chạy trong một VPC trung tâm để giảm tiền mạng, nhưng các tài khoản vẫn phải tách riêng."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Use AWS Resource Access Manager (AWS RAM) to share the subnets of the central VPC.", "Dùng AWS Resource Access Manager (AWS RAM) chia sẻ subnet của VPC trung tâm.", "Các tài khoản dùng chung một VPC, chung NAT gateway, mà vẫn là tài khoản riêng."]],
    wrong: [
      ["Create VPC peering connections between all VPCs and send the internet traffic through one NAT gateway.", "Tạo VPC peering giữa mọi VPC rồi cho traffic ra internet qua một NAT gateway.", "VPC này không đi nhờ NAT gateway của VPC kia qua peering được, và VPC nào vẫn còn đó."],
      ["Move all workloads into one AWS account.", "Chuyển hết vào một tài khoản AWS.", "Phạm yêu cầu giữ các tài khoản tách riêng."],
      ["Add a second NAT gateway to each VPC.", "Thêm NAT gateway thứ hai cho từng VPC.", "Tiền tăng gấp đôi."],
    ],
    keys: [["one central VPC", "nhiều tài khoản dùng chung một VPC → chia sẻ subnet bằng RAM"], ["the accounts must stay separate", "→ loại cách gộp tài khoản"]],
  },
  {
    id: "16d", w: 16, d: 1,
    lines: [
      ["A growing company plans to create 50 AWS accounts for its teams.", "Một công ty đang lớn định tạo 50 tài khoản AWS cho các nhóm."],
      ["Each new account must follow AWS security best practices from the start.", "Tài khoản nào tạo ra cũng phải theo chuẩn bảo mật của AWS ngay từ đầu."],
      ["The company has not set up anything yet and wants a ready-made solution.", "Công ty chưa dựng gì và muốn một giải pháp làm sẵn."],
    ],
    ask: ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Use AWS Control Tower to set up a landing zone and create the accounts.", "Dùng AWS Control Tower dựng landing zone rồi tạo tài khoản.", "Có sẵn bộ khung nhiều tài khoản và các rào chắn bảo mật."]],
    wrong: [
      ["Create each account by hand and follow a checklist.", "Tạo tay từng tài khoản theo một danh sách việc.", "50 lần làm tay, dễ sót."],
      ["Write scripts that create the accounts and configure the security settings with the AWS CLI.", "Viết script tạo tài khoản và đặt cấu hình bảo mật bằng AWS CLI.", "Phải tự viết và tự bảo trì."],
      ["Use one AWS account for all teams.", "Dùng một tài khoản AWS cho mọi nhóm.", "Đề cần tài khoản riêng cho từng nhóm."],
    ],
    keys: [["a ready-made solution", "dựng sẵn theo chuẩn → Control Tower"], ["50 AWS accounts", "nhiều tài khoản, làm tay không nổi"]],
  },

  /* Tuần 17: phân tích dữ liệu và AI */
  {
    id: "17a", w: 17, d: 4,
    lines: [
      ["Analysts use Amazon Athena every day to query 5 TB of CSV log files in Amazon S3.", "Mỗi ngày, các chuyên viên dùng Amazon Athena truy vấn 5 TB file log CSV trong Amazon S3."],
      ["Most queries read only a few columns from one day of data.", "Phần lớn truy vấn chỉ đọc vài cột của một ngày."],
      ["The company wants to reduce the cost of the queries.", "Công ty muốn giảm tiền truy vấn."],
    ],
    ask: ["What should a solutions architect do to meet this requirement?", "Nên làm gì để đáp ứng yêu cầu này?"],
    right: [["Convert the files to Apache Parquet with AWS Glue and partition them by date.", "Dùng AWS Glue đổi file sang Apache Parquet và chia theo ngày.", "Athena tính tiền theo lượng dữ liệu quét. Parquet chỉ đọc cột cần, chia theo ngày thì chỉ đọc đúng ngày."]],
    wrong: [
      ["Move the files to S3 Glacier Deep Archive.", "Chuyển file sang S3 Glacier Deep Archive.", "Athena không đọc thẳng file trong Deep Archive được."],
      ["Split each CSV file into many smaller CSV files so that the queries run in parallel.", "Chia mỗi file CSV thành nhiều file nhỏ để truy vấn chạy song song.", "Vẫn phải quét đủ từng đó dữ liệu."],
      ["Run the queries at night.", "Chạy truy vấn vào ban đêm.", "Giá của Athena không đổi theo giờ."],
    ],
    keys: [["only a few columns", "file xếp theo cột → Parquet"], ["one day of data", "chia theo ngày → partition"]],
  },
  {
    id: "17b", w: 17, d: 3,
    lines: [
      ["Thousands of devices send sensor data every second.", "Hàng nghìn thiết bị gửi số đo cảm biến mỗi giây."],
      ["The data must arrive in Amazon S3 within a few minutes.", "Dữ liệu phải vào Amazon S3 trong vài phút."],
      ["The team does not want to write code or manage servers.", "Nhóm không muốn viết code hay quản máy chủ."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Amazon Data Firehose with Amazon S3 as the destination", "Amazon Data Firehose, đích đến là Amazon S3", "Firehose tự gom dữ liệu rồi đổ vào S3, không cần viết gì."]],
    wrong: [
      ["Amazon Kinesis Data Streams with a custom consumer application", "Amazon Kinesis Data Streams với ứng dụng đọc tự viết", "Phải tự viết ứng dụng đọc rồi ghi vào S3."],
      ["Amazon EMR with an Apache Spark cluster", "Amazon EMR với cụm Apache Spark", "Phải viết code Spark và lo cụm máy."],
      ["AWS DataSync", "AWS DataSync", "Chép file có sẵn, không nhận dữ liệu chảy về liên tục."],
    ],
    keys: [["does not want to write code", "→ Data Firehose"], ["arrive in Amazon S3", "chỉ cần đổ vào kho"]],
  },
  {
    id: "17c", w: 17, d: 3,
    lines: [
      ["A bank receives thousands of scanned application forms each day.", "Mỗi ngày, một ngân hàng nhận hàng nghìn tờ đơn đã quét."],
      ["The bank needs to extract the text and the values in the tables automatically.", "Ngân hàng cần tự động lấy chữ và số liệu trong bảng ra."],
    ],
    ask: ["Which service will meet these requirements?", "Dịch vụ nào đáp ứng những yêu cầu này?"],
    right: [["Amazon Textract", "Amazon Textract", "Đọc được chữ, bảng và biểu mẫu trong giấy tờ đã quét."]],
    wrong: [
      ["Amazon Rekognition", "Amazon Rekognition", "Nhận ra vật và mặt người trong ảnh, không hiểu bảng và biểu mẫu."],
      ["Amazon Comprehend", "Amazon Comprehend", "Hiểu nghĩa của chữ đã có sẵn, không lấy chữ từ ảnh."],
      ["Amazon Transcribe", "Amazon Transcribe", "Chép lời nói thành chữ."],
    ],
    keys: [["scanned application forms", "giấy tờ đã quét → Textract"]],
  },
  {
    id: "17d", w: 17, d: 3,
    lines: [
      ["Sales managers want interactive charts of data in Amazon Redshift and Amazon S3.", "Các quản lý bán hàng muốn xem biểu đồ tương tác từ dữ liệu trong Amazon Redshift và Amazon S3."],
      ["The managers do not write SQL, and the company does not want to manage servers.", "Họ không viết SQL, và công ty không muốn quản máy chủ."],
    ],
    ask: ["Which service will meet these requirements?", "Dịch vụ nào đáp ứng những yêu cầu này?"],
    right: [["Amazon QuickSight", "Amazon QuickSight", "Vẽ biểu đồ và bảng báo cáo bằng cách kéo thả, không cần máy chủ. Nay nằm trong Amazon Quick."]],
    wrong: [
      ["Amazon Athena with saved queries", "Amazon Athena với các câu truy vấn lưu sẵn", "Phải viết SQL và chỉ trả ra bảng kết quả."],
      ["AWS Glue", "AWS Glue", "Dọn và đổi dạng dữ liệu, không vẽ biểu đồ."],
      ["AWS X-Ray", "AWS X-Ray", "Lần theo request trong ứng dụng, không phải số liệu bán hàng."],
    ],
    keys: [["interactive charts", "biểu đồ cho người làm kinh doanh → QuickSight"], ["do not write SQL", "→ loại Athena"]],
  },

  /* Tuần 18: chuyển lên AWS và khôi phục */
  {
    id: "18a", w: 18, d: 3,
    lines: [
      ["A company wants to migrate an on-premises Oracle database to Amazon Aurora PostgreSQL.", "Một công ty muốn chuyển database Oracle tại chỗ sang Amazon Aurora PostgreSQL."],
      ["The database must stay available during the migration.", "Database phải dùng được trong suốt lúc chuyển."],
    ],
    ask: ["Which combination of steps will meet these requirements? (Choose two.)", "Kết hợp những bước nào đáp ứng được yêu cầu? (Chọn hai.)"],
    right: [
      ["Convert the schema with the AWS Schema Conversion Tool (AWS SCT).", "Đổi schema bằng AWS Schema Conversion Tool (AWS SCT).", "Oracle và PostgreSQL khác nhau, phải đổi cấu trúc bảng và code trước."],
      ["Move the data with AWS DMS and ongoing replication.", "Chuyển dữ liệu bằng AWS DMS, bật đồng bộ liên tục.", "Chép dữ liệu và đồng bộ tiếp trong lúc database cũ vẫn chạy."],
    ],
    wrong: [
      ["Copy the database files with AWS DataSync.", "Chép file database bằng AWS DataSync.", "DataSync chép file, không đổi được loại database."],
      ["Move the database server with AWS Application Migration Service.", "Chuyển máy chủ database bằng AWS Application Migration Service.", "Bê nguyên máy Oracle sang EC2, không thành Aurora."],
      ["Create an Aurora read replica of the Oracle database.", "Tạo Aurora read replica từ database Oracle.", "Aurora không làm read replica cho Oracle được."],
    ],
    keys: [["Oracle database to Amazon Aurora PostgreSQL", "khác loại database → đổi schema trước"], ["stay available during the migration", "→ DMS đồng bộ liên tục"]],
  },
  {
    id: "18b", w: 18, d: 3,
    lines: [
      ["A company has 60 TB of files on an on-premises NFS server.", "Một công ty có 60 TB file trên máy chủ NFS tại chỗ."],
      ["The company must copy the files to Amazon EFS over an AWS Direct Connect connection and then copy new changes every night.", "Công ty phải chép file sang Amazon EFS qua đường Direct Connect, sau đó mỗi đêm chép tiếp phần thay đổi."],
    ],
    ask: ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Use AWS DataSync with a nightly schedule.", "Dùng AWS DataSync với lịch chạy hằng đêm.", "Tự chép phần thay đổi, tự kiểm tra dữ liệu, chỉ cần đặt lịch."]],
    wrong: [
      ["Write a script that copies the files from an EC2 instance.", "Viết script chép file từ một máy EC2.", "Làm được, nhưng phải tự viết, tự kiểm tra, tự canh máy."],
      ["Use AWS DMS.", "Dùng AWS DMS.", "DMS chuyển database, không chuyển file."],
      ["Use AWS Transfer Family.", "Dùng AWS Transfer Family.", "Mở cổng SFTP cho người khác gửi file, không tự chép theo lịch."],
    ],
    keys: [["NFS server", "chép file, không phải database"], ["copy new changes every night", "chép qua mạng theo lịch → DataSync"]],
  },
  {
    id: "18c", w: 18, d: 2,
    lines: [
      ["A company needs a disaster recovery plan in a second Region.", "Một công ty cần kế hoạch khôi phục thảm hoạ ở Region thứ hai."],
      ["The application must be running again within minutes after a Regional outage.", "Sau sự cố cả Region, ứng dụng phải chạy lại trong vài phút."],
      ["The company accepts the cost of a smaller copy of the system that always runs.", "Công ty chấp nhận trả tiền cho một bản thu nhỏ của hệ thống luôn chạy sẵn."],
    ],
    ask: ["Which disaster recovery strategy will meet these requirements?", "Kiểu khôi phục nào đáp ứng những yêu cầu này?"],
    right: [["Warm standby", "Warm standby (bản thu nhỏ chạy sẵn)", "Hệ thống nhỏ đã chạy, chỉ cần tăng cỡ rồi dồn người dùng sang."]],
    wrong: [
      ["Backup and restore", "Backup and restore (sao lưu rồi phục hồi)", "Phải dựng lại từ bản sao lưu, mất nhiều giờ."],
      ["Pilot light", "Pilot light (chỉ giữ dữ liệu chạy sẵn)", "Máy chủ còn tắt, phải bật và dựng thêm rồi mới dùng được."],
      ["Multi-site active/active", "Multi-site active/active (hai nơi cùng phục vụ)", "Cả hai Region chạy đủ công suất, đắt hơn mức cần."],
    ],
    keys: [["within minutes", "→ loại backup and restore"], ["a smaller copy of the system that always runs", "đúng nghĩa của warm standby"]],
  },
  {
    id: "18d", w: 18, d: 3,
    lines: [
      ["Business partners send files to a company with SFTP.", "Đối tác gửi file cho một công ty bằng SFTP."],
      ["The company wants to store the files in Amazon S3 and stop managing its SFTP server.", "Công ty muốn cất file trong Amazon S3 và thôi quản máy SFTP."],
      ["The partners must not have to change their tools.", "Đối tác không phải đổi công cụ đang dùng."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Create an AWS Transfer Family server that stores the files in Amazon S3.", "Tạo máy chủ AWS Transfer Family, cất file vào Amazon S3.", "Đối tác vẫn dùng SFTP như cũ, máy chủ thì AWS lo."]],
    wrong: [
      ["Give each partner an S3 presigned URL and ask them to upload the files with a browser.", "Đưa cho mỗi đối tác một presigned URL của S3 và nhờ họ tải file lên bằng trình duyệt.", "Đối tác phải đổi cách gửi file."],
      ["Run an SFTP server on an Amazon EC2 instance.", "Chạy máy SFTP trên Amazon EC2.", "Vẫn phải tự quản máy SFTP."],
      ["Install AWS Storage Gateway at each partner's office.", "Cài AWS Storage Gateway ở văn phòng từng đối tác.", "Đối tác phải cài thêm và đổi cách làm."],
    ],
    keys: [["SFTP", "→ Transfer Family"], ["must not have to change their tools", "đối tác vẫn dùng SFTP như cũ"]],
  },

  /* Tuần 19: chi phí */
  {
    id: "19a", w: 19, d: 4,
    lines: [
      ["A company will run a steady workload on AWS for the next 3 years.", "Trong 3 năm tới, một công ty sẽ chạy một khối việc đều đặn trên AWS."],
      ["The company may change EC2 instance families and may move some workloads to AWS Fargate.", "Công ty có thể đổi dòng máy EC2 và chuyển một phần sang AWS Fargate."],
    ],
    ask: ["Which purchasing option will meet these requirements MOST cost-effectively?", "Cách mua nào đáp ứng yêu cầu mà tiết kiệm nhất?"],
    right: [["3-year Compute Savings Plans", "Compute Savings Plans 3 năm", "Được giảm giá sâu mà vẫn đổi được dòng máy, dùng được cả Fargate."]],
    wrong: [
      ["3-year Standard Reserved Instances", "Standard Reserved Instances 3 năm", "Bị khoá vào một dòng máy và không áp cho Fargate."],
      ["On-Demand Instances", "On-Demand Instances", "Linh hoạt, nhưng đắt nhất khi chạy đều 3 năm."],
      ["Spot Instances", "Spot Instances", "Bị lấy lại máy bất cứ lúc nào, không hợp với việc phải chạy đều."],
    ],
    keys: [["steady workload on AWS for the next 3 years", "chạy đều lâu dài → cam kết để được giảm giá"], ["may change EC2 instance families", "→ Compute Savings Plans"]],
  },
  {
    id: "19b", w: 19, d: 4,
    lines: [
      ["A company has hundreds of EC2 instances.", "Một công ty có hàng trăm máy EC2."],
      ["Many instances are larger than they need to be.", "Nhiều máy to hơn mức cần."],
      ["The company wants recommendations for the right size based on past usage.", "Công ty muốn được gợi ý cỡ máy phù hợp, dựa trên mức dùng đã qua."],
    ],
    ask: ["Which service will meet this requirement?", "Dịch vụ nào đáp ứng yêu cầu này?"],
    right: [["AWS Compute Optimizer", "AWS Compute Optimizer", "Xem mức dùng thật rồi gợi ý cỡ máy hợp lý."]],
    wrong: [
      ["AWS Budgets", "AWS Budgets", "Báo khi tiền vượt mức, không gợi ý cỡ máy."],
      ["AWS CloudTrail", "AWS CloudTrail", "Ghi lại ai đã làm gì."],
      ["Amazon Inspector", "Amazon Inspector", "Tìm lỗ hổng phần mềm."],
    ],
    keys: [["recommendations for the right size", "gợi ý cỡ máy → Compute Optimizer"]],
  },
  {
    id: "19c", w: 19, d: 4,
    lines: [
      ["A website sends 200 TB of images to users each month directly from Amazon S3.", "Mỗi tháng, một website gửi 200 TB ảnh cho người dùng thẳng từ Amazon S3."],
      ["Most users request the same popular images.", "Phần lớn người dùng xem cùng những ảnh nổi bật."],
      ["The data transfer costs are high.", "Tiền truyền dữ liệu rất cao."],
    ],
    ask: ["What should a solutions architect do to reduce the costs?", "Nên làm gì để giảm chi phí?"],
    right: [["Create an Amazon CloudFront distribution in front of the S3 bucket.", "Đặt Amazon CloudFront trước S3 bucket.", "Ảnh được trả từ cache, và dữ liệu đi từ S3 sang CloudFront không tính tiền."]],
    wrong: [
      ["Enable S3 Transfer Acceleration.", "Bật S3 Transfer Acceleration.", "Để truyền nhanh hơn, và tính thêm tiền."],
      ["Copy the images to S3 buckets in five Regions and send users to the nearest bucket.", "Chép ảnh ra S3 bucket ở năm Region rồi đưa người dùng tới bucket gần nhất.", "Vẫn trả tiền dữ liệu đi ra, lại thêm tiền lưu năm bản."],
      ["Move the images to S3 Glacier Flexible Retrieval.", "Chuyển ảnh sang S3 Glacier Flexible Retrieval.", "Phải chờ mới lấy được ảnh, website không chạy nổi."],
    ],
    keys: [["the same popular images", "nhiều người xem cùng thứ → cache"], ["data transfer costs are high", "→ CloudFront"]],
  },
  {
    id: "19d", w: 19, d: 4,
    lines: [
      ["A company uses hundreds of Amazon EBS gp2 volumes.", "Một công ty dùng hàng trăm ổ Amazon EBS loại gp2."],
      ["The volumes need only moderate performance.", "Các ổ này chỉ cần hiệu năng vừa phải."],
      ["The company wants to reduce storage costs without downtime.", "Công ty muốn giảm tiền ổ đĩa mà không phải ngừng hệ thống."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Change the volumes to the gp3 type.", "Đổi các ổ sang loại gp3.", "gp3 rẻ hơn gp2 trên mỗi GB và đổi được trong lúc ổ đang chạy."]],
    wrong: [
      ["Change the volumes to the io2 type.", "Đổi các ổ sang loại io2.", "io2 đắt hơn, để cho database cần IOPS rất cao."],
      ["Move the data to instance store volumes.", "Chuyển dữ liệu sang instance store.", "Tắt máy là mất dữ liệu."],
      ["Delete the volumes every night and restore them from snapshots each morning.", "Mỗi đêm xoá ổ, sáng dựng lại từ snapshot.", "Phải ngừng hệ thống mỗi đêm."],
    ],
    keys: [["gp2 volumes", "đổi lên gp3 là rẻ hơn"], ["without downtime", "đổi loại ổ không phải tắt máy"]],
  },
];
