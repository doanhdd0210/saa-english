// Câu luyện tuần 6 đến 10. Cách ghi: xem luyen-1.js và README.md
export default [
  /* Tuần 6: Amazon S3 */
  {
    id: "6a", w: 6, d: 2,
    lines: [
      ["A company stores contracts in an Amazon S3 bucket.", "Một công ty lưu hợp đồng trong một S3 bucket."],
      ["An employee deleted several contracts by mistake last month.", "Tháng trước, một nhân viên xoá nhầm vài hợp đồng."],
      ["The company wants to recover deleted files and make permanent deletion harder.", "Công ty muốn lấy lại được file đã xoá và khiến việc xoá hẳn khó hơn."],
    ],
    ask: ["Which combination of steps will meet these requirements? (Choose two.)", "Kết hợp những bước nào đáp ứng được yêu cầu? (Chọn hai.)"],
    right: [
      ["Enable versioning on the bucket.", "Bật versioning cho bucket.", "Xoá nhầm thì bản cũ vẫn còn, lấy lại được."],
      ["Enable MFA delete on the bucket.", "Bật MFA delete cho bucket.", "Muốn xoá hẳn một bản phải có thêm mã MFA."],
    ],
    wrong: [
      ["Enable S3 Transfer Acceleration.", "Bật S3 Transfer Acceleration.", "Để tải file nhanh hơn từ nơi xa."],
      ["Enable server-side encryption.", "Bật mã hoá phía máy chủ.", "Mã hoá chống đọc trộm, không chống xoá."],
      ["Move the contracts to S3 One Zone-IA.", "Chuyển hợp đồng sang S3 One Zone-IA.", "Chỉ nằm ở một AZ, còn dễ mất hơn."],
    ],
    keys: [["recover deleted files", "→ versioning"], ["make permanent deletion harder", "→ MFA delete"]],
  },
  {
    id: "6b", w: 6, d: 4,
    lines: [
      ["A media company stores millions of files in Amazon S3.", "Một công ty truyền thông lưu hàng triệu file trong Amazon S3."],
      ["Some files are opened often and others are not opened for months, and the pattern changes all the time.", "File thì mở thường xuyên, file thì nhiều tháng không ai mở, và quy luật thay đổi liên tục."],
      ["The files must always be available immediately.", "File nào cũng phải mở được ngay."],
    ],
    ask: ["Which storage class will meet these requirements MOST cost-effectively?", "Lớp lưu trữ nào đáp ứng yêu cầu mà tiết kiệm nhất?"],
    right: [["S3 Intelligent-Tiering", "S3 Intelligent-Tiering", "S3 tự chuyển file ít mở sang tầng rẻ hơn, mở lại cũng không mất phí lấy ra."]],
    wrong: [
      ["S3 Standard", "S3 Standard", "Trả giá cao cho cả những file nhiều tháng không ai mở."],
      ["S3 Standard-IA", "S3 Standard-IA", "Rẻ khi ít mở, nhưng file hay mở bị tính phí mỗi lần lấy ra."],
      ["S3 Glacier Deep Archive", "S3 Glacier Deep Archive", "Phải chờ nhiều giờ mới mở được."],
    ],
    keys: [["the pattern changes all the time", "quy luật không rõ → Intelligent-Tiering"], ["available immediately", "→ loại Deep Archive"]],
  },
  {
    id: "6c", w: 6, d: 2,
    lines: [
      ["A company stores reports in an S3 bucket in the Singapore Region.", "Một công ty lưu báo cáo trong S3 bucket ở Region Singapore."],
      ["A new rule requires a copy of every new report in a second AWS Region.", "Quy định mới bắt mỗi báo cáo mới phải có một bản ở Region thứ hai."],
    ],
    ask: ["Which solution will meet this requirement with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Enable versioning on both buckets and configure S3 Cross-Region Replication.", "Bật versioning ở cả hai bucket và cấu hình S3 Cross-Region Replication.", "File mới vào là tự được chép sang Region kia. Hai bucket đều phải bật versioning."]],
    wrong: [
      ["Run a script on an EC2 instance that copies the files every night.", "Chạy script trên máy EC2 để chép file mỗi đêm.", "Chạy được, nhưng phải tự viết và tự canh máy."],
      ["Change the storage class to S3 Standard-IA.", "Đổi lớp lưu trữ sang S3 Standard-IA.", "Đổi lớp lưu trữ thì file vẫn nằm trong một Region."],
      ["Create an S3 Lifecycle rule that moves the reports to a bucket in the second Region.", "Tạo lifecycle rule chuyển báo cáo sang bucket ở Region thứ hai.", "Lifecycle chỉ đổi lớp lưu trữ hoặc xoá, không chuyển Region."],
    ],
    keys: [["in a second AWS Region", "→ Cross-Region Replication"], ["LEAST operational overhead", "→ loại script tự viết"]],
  },
  {
    id: "6d", w: 6, d: 3,
    lines: [
      ["Users in Europe and South America upload large videos to one S3 bucket in the Tokyo Region.", "Người dùng ở châu Âu và Nam Mỹ tải video lớn lên một S3 bucket ở Region Tokyo."],
      ["The uploads are slow because of the long distance.", "Tải lên chậm vì khoảng cách xa."],
    ],
    ask: ["What should a solutions architect do to make the uploads faster with the LEAST effort?", "Nên làm gì để tải lên nhanh hơn mà tốn ít công nhất?"],
    right: [["Enable S3 Transfer Acceleration on the bucket.", "Bật S3 Transfer Acceleration cho bucket.", "File vào mạng riêng của AWS ở điểm gần người dùng nhất rồi mới đi tới bucket."]],
    wrong: [
      ["Create a read replica of the bucket in Europe.", "Tạo read replica của bucket ở châu Âu.", "Bucket không có read replica, đó là của database."],
      ["Move the videos to S3 Glacier Flexible Retrieval.", "Chuyển video sang S3 Glacier Flexible Retrieval.", "Đổi chỗ cất cho rẻ, không làm việc tải lên nhanh hơn."],
      ["Enable versioning on the bucket.", "Bật versioning cho bucket.", "Để giữ bản cũ của file, không liên quan tới tốc độ."],
    ],
    keys: [["upload large videos", "chiều tải lên S3"], ["the long distance", "ở xa bucket → Transfer Acceleration"]],
  },

  /* Tuần 7: EFS, FSx, sao lưu */
  {
    id: "7a", w: 7, d: 3,
    lines: [
      ["A company moves a Windows application to Amazon EC2.", "Một công ty chuyển ứng dụng Windows lên Amazon EC2."],
      ["The servers need a shared file system that uses SMB and works with Microsoft Active Directory.", "Các máy cần hệ thống file dùng chung qua SMB và chạy được với Microsoft Active Directory."],
    ],
    ask: ["Which storage solution will meet these requirements?", "Giải pháp lưu trữ nào đáp ứng những yêu cầu này?"],
    right: [["Amazon FSx for Windows File Server", "Amazon FSx for Windows File Server", "Hệ thống file Windows chính hiệu, dùng SMB và nối với Active Directory."]],
    wrong: [
      ["Amazon EFS", "Amazon EFS", "EFS dùng NFS, dành cho máy Linux."],
      ["Amazon FSx for Lustre", "Amazon FSx for Lustre", "Hệ thống file cho tính toán hiệu năng cao trên Linux."],
      ["Amazon S3 Standard", "Amazon S3 Standard", "Kho object gọi qua HTTP, không phải ổ mạng SMB."],
    ],
    keys: [["SMB", "→ FSx for Windows File Server"], ["Microsoft Active Directory", "dấu hiệu của Windows"]],
  },
  {
    id: "7b", w: 7, d: 3,
    lines: [
      ["An on-premises application saves files to a network share with NFS.", "Một ứng dụng tại chỗ lưu file vào ổ mạng qua NFS."],
      ["The company is running out of local storage and wants to keep the files in Amazon S3.", "Công ty sắp hết chỗ chứa và muốn để file trong Amazon S3."],
      ["Recently used files must still open quickly on premises.", "File vừa dùng gần đây vẫn phải mở nhanh tại chỗ."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Deploy an Amazon S3 File Gateway from AWS Storage Gateway on premises.", "Đặt Amazon S3 File Gateway của AWS Storage Gateway tại chỗ.", "Ứng dụng vẫn dùng NFS như cũ, file nằm trong S3, file hay dùng có bản cache tại chỗ."]],
    wrong: [
      ["Copy the files to Amazon S3 once with AWS DataSync.", "Dùng AWS DataSync chép file sang Amazon S3 một lần.", "Chép xong là thôi, ứng dụng không dùng tiếp ổ mạng đó được."],
      ["Create an Amazon EBS volume and attach it to the on-premises server.", "Tạo ổ EBS rồi gắn vào máy tại chỗ.", "Ổ EBS chỉ gắn được vào máy EC2."],
      ["Use AWS Transfer Family with SFTP.", "Dùng AWS Transfer Family với SFTP.", "Đổi sang SFTP thì ứng dụng đang dùng NFS không chạy được."],
    ],
    keys: [["a network share with NFS", "giữ nguyên cách ứng dụng đang làm"], ["open quickly on premises", "cần cache tại chỗ → Storage Gateway"]],
  },
  {
    id: "7c", w: 7, d: 3,
    lines: [
      ["A research company runs machine learning jobs on hundreds of Linux instances.", "Một công ty nghiên cứu chạy việc máy học trên hàng trăm máy Linux."],
      ["The jobs read training data from Amazon S3 and need a shared file system with very high throughput.", "Các việc này đọc dữ liệu từ Amazon S3 và cần hệ thống file dùng chung có thông lượng rất cao."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Create an Amazon FSx for Lustre file system and link it to the S3 bucket.", "Tạo hệ thống file Amazon FSx for Lustre và nối với S3 bucket.", "Lustre làm cho tính toán lớn và đọc thẳng được dữ liệu trong S3."]],
    wrong: [
      ["Create an Amazon FSx for Windows File Server file system.", "Tạo hệ thống file Amazon FSx for Windows File Server.", "Dành cho máy Windows."],
      ["Copy the data to one Amazon EBS volume and attach it to all instances.", "Chép dữ liệu vào một ổ EBS rồi gắn vào mọi máy.", "Một ổ EBS không gắn được vào hàng trăm máy."],
      ["Deploy an AWS Storage Gateway volume gateway.", "Đặt một volume gateway của AWS Storage Gateway.", "Cầu nối cho máy tại chỗ, không dành cho hàng trăm máy EC2."],
    ],
    keys: [["very high throughput", "→ FSx for Lustre"], ["from Amazon S3", "Lustre nối thẳng được với S3"]],
  },
  {
    id: "7d", w: 7, d: 2,
    lines: [
      ["A company uses Amazon EBS, Amazon RDS, and Amazon EFS.", "Một công ty dùng Amazon EBS, Amazon RDS và Amazon EFS."],
      ["The company needs one place to schedule backups for all of them and to copy the backups to another Region.", "Công ty cần một chỗ để đặt lịch sao lưu cho tất cả và chép bản sao lưu sang Region khác."],
    ],
    ask: ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Create a backup plan in AWS Backup with a cross-Region copy rule.", "Tạo kế hoạch sao lưu trong AWS Backup, có luật chép sang Region khác.", "Một kế hoạch áp cho cả ba dịch vụ, AWS tự chạy theo lịch."]],
    wrong: [
      ["Write an AWS Lambda function for each service to create backups.", "Viết một hàm Lambda cho từng dịch vụ để sao lưu.", "Phải tự viết và tự bảo trì cho từng dịch vụ."],
      ["Take manual snapshots every week.", "Mỗi tuần tạo snapshot bằng tay.", "Làm tay, dễ quên."],
      ["Enable versioning in Amazon S3.", "Bật versioning trong Amazon S3.", "Chỉ giữ bản cũ của file trong S3."],
    ],
    keys: [["one place to schedule backups", "→ AWS Backup"], ["LEAST operational overhead", "→ loại cách tự viết và làm tay"]],
  },

  /* Tuần 8: RDS và Aurora */
  {
    id: "8a", w: 8, d: 3,
    lines: [
      ["An AWS Lambda function writes data to an Amazon RDS for MySQL database.", "Một hàm Lambda ghi dữ liệu vào database Amazon RDS for MySQL."],
      ["During busy hours, thousands of copies of the function open database connections at the same time.", "Giờ bận, hàng nghìn bản của hàm mở kết nối tới database cùng lúc."],
      ["The database returns “too many connections” errors.", "Database báo lỗi quá nhiều kết nối."],
    ],
    ask: ["What should a solutions architect do to solve this problem with minimal code changes?", "Nên làm gì để xử lý vấn đề này mà ít phải sửa code nhất?"],
    right: [["Create an Amazon RDS Proxy and connect the function to it.", "Tạo Amazon RDS Proxy và cho hàm kết nối vào đó.", "Proxy giữ sẵn một nhóm kết nối và cho các hàm dùng chung."]],
    wrong: [
      ["Create a read replica of the database.", "Tạo read replica của database.", "Read replica chỉ chia việc đọc, còn đây là ghi."],
      ["Increase the timeout of the Lambda function so that each copy waits longer for a connection.", "Tăng thời gian chờ của hàm Lambda để mỗi bản chờ kết nối được lâu hơn.", "Hàng nghìn bản vẫn đòi kết nối cùng lúc, chờ lâu chỉ tốn thêm tiền."],
      ["Enable Multi-AZ for the database.", "Bật Multi-AZ cho database.", "Để chống sập, không tăng số kết nối."],
    ],
    keys: [["open database connections at the same time", "quá nhiều kết nối → RDS Proxy"], ["minimal code changes", "chỉ đổi địa chỉ kết nối"]],
  },
  {
    id: "8b", w: 8, d: 2,
    lines: [
      ["An employee ran a wrong DELETE command on an Amazon RDS database at 2:00 PM.", "Lúc 2 giờ chiều, một nhân viên chạy nhầm lệnh DELETE trên database Amazon RDS."],
      ["Automated backups are enabled.", "Sao lưu tự động đang bật."],
      ["The company needs the data as it was at 1:55 PM.", "Công ty cần dữ liệu như lúc 1 giờ 55."],
    ],
    ask: ["What should a solutions architect do to meet this requirement?", "Nên làm gì để đáp ứng yêu cầu này?"],
    right: [["Use point-in-time recovery to restore a new DB instance as of 1:55 PM.", "Dùng point-in-time recovery để dựng database mới đúng thời điểm 1 giờ 55.", "Có sao lưu tự động thì quay về được tới từng giây trong thời hạn lưu."]],
    wrong: [
      ["Fail over to the Multi-AZ standby instance.", "Chuyển sang bản dự phòng Multi-AZ.", "Bản dự phòng chép y hệt bản chính, nên lệnh xoá cũng đã chạy ở đó."],
      ["Promote a read replica to a standalone database.", "Cho một read replica lên làm database riêng.", "Read replica cũng đã nhận lệnh xoá."],
      ["Restore the manual snapshot from last month and enter the missing data by hand.", "Phục hồi từ snapshot tạo tay tháng trước rồi nhập tay phần còn thiếu.", "Thiếu cả tháng dữ liệu, nhập tay không xuể."],
    ],
    keys: [["Automated backups are enabled", "có sẵn thứ cần để quay lại"], ["as it was at 1:55 PM", "đúng một thời điểm → point-in-time recovery"]],
  },
  {
    id: "8c", w: 8, d: 1,
    lines: [
      ["A company has an unencrypted Amazon RDS for PostgreSQL DB instance.", "Một công ty có database Amazon RDS for PostgreSQL chưa mã hoá."],
      ["A new security policy requires encryption at rest for the existing data.", "Quy định bảo mật mới bắt mã hoá dữ liệu đang có khi lưu."],
    ],
    ask: ["What should a solutions architect do to meet this requirement?", "Nên làm gì để đáp ứng yêu cầu này?"],
    right: [["Copy a snapshot of the DB instance with encryption enabled, and restore a new DB instance from the copy.", "Chép snapshot của database, lúc chép bật mã hoá, rồi dựng database mới từ bản chép đó.", "Không bật mã hoá thẳng cho database đang chạy được, phải dựng database mới. Đi qua snapshot là một cách."]],
    wrong: [
      ["Modify the DB instance and turn on encryption.", "Sửa database rồi bật mã hoá.", "RDS chỉ cho chọn mã hoá lúc tạo."],
      ["Require SSL/TLS for all connections to the DB instance.", "Bắt mọi kết nối tới database dùng SSL/TLS.", "Đó là mã hoá trên đường truyền, không phải khi lưu."],
      ["Enable Multi-AZ so that RDS creates an encrypted standby instance, and then fail over to the standby instance.", "Bật Multi-AZ để RDS tạo bản dự phòng có mã hoá, rồi chuyển sang bản đó.", "Bản dự phòng giống hệt bản chính, bản chính chưa mã hoá thì nó cũng chưa."],
    ],
    keys: [["encryption at rest", "mã hoá khi lưu, khác với SSL/TLS"], ["existing data", "database đã có sẵn → dựng bản mới có mã hoá"]],
  },
  {
    id: "8d", w: 8, d: 4,
    lines: [
      ["A company runs a test on an Amazon RDS DB instance for 2 days each month.", "Mỗi tháng, một công ty chạy thử nghiệm 2 ngày trên một database Amazon RDS."],
      ["The DB instance is not used for the rest of the month, but the data must be kept.", "Những ngày còn lại không dùng tới, nhưng phải giữ dữ liệu."],
    ],
    ask: ["Which solution will meet these requirements MOST cost-effectively?", "Giải pháp nào đáp ứng yêu cầu mà tiết kiệm nhất?"],
    right: [["Take a snapshot and delete the DB instance after each test. Restore it from the snapshot before the next test.", "Thử xong thì tạo snapshot rồi xoá database. Lần sau dựng lại từ snapshot.", "Chỉ trả tiền cất snapshot, rẻ hơn nhiều so với để database nằm chờ."]],
    wrong: [
      ["Stop the DB instance after each test and start it again next month.", "Thử xong thì tắt database, tháng sau bật lại.", "RDS tự bật lại sau 7 ngày, và lúc tắt vẫn trả tiền ổ đĩa."],
      ["Buy a reserved DB instance for 3 years.", "Mua reserved DB instance 3 năm.", "Cam kết 3 năm cho thứ mỗi tháng dùng 2 ngày là phí."],
      ["Convert the DB instance to a Multi-AZ deployment.", "Chuyển database sang Multi-AZ.", "Thêm một bản dự phòng, tiền tăng gấp đôi."],
    ],
    keys: [["2 days each month", "rất ít dùng → đừng giữ database chạy"], ["the data must be kept", "→ giữ bằng snapshot"]],
  },

  /* Tuần 9: DynamoDB và cache */
  {
    id: "9a", w: 9, d: 3,
    lines: [
      ["An application reads product data from Amazon DynamoDB in a few milliseconds.", "Một ứng dụng đọc dữ liệu sản phẩm từ Amazon DynamoDB trong vài mili giây."],
      ["A new feature needs read response times in microseconds.", "Tính năng mới cần đọc trong vài micro giây."],
      ["The team wants to change as little code as possible.", "Nhóm muốn sửa code ít nhất có thể."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Add a DynamoDB Accelerator (DAX) cluster.", "Thêm một cụm DynamoDB Accelerator (DAX).", "Cache làm riêng cho DynamoDB, gọi y như gọi DynamoDB nên gần như không sửa code."]],
    wrong: [
      ["Use DynamoDB global tables.", "Dùng DynamoDB global tables.", "Chép bảng sang nhiều Region, không giúp đọc trong micro giây."],
      ["Move the data to Amazon RDS with a read replica.", "Chuyển dữ liệu sang Amazon RDS có read replica.", "Chậm hơn DynamoDB và phải viết lại code."],
      ["Increase the read capacity units of the table.", "Tăng công suất đọc của bảng.", "Đọc được nhiều lượt hơn, nhưng mỗi lượt vẫn mất vài mili giây."],
    ],
    keys: [["in microseconds", "DynamoDB cần micro giây → DAX"], ["as little code as possible", "DAX gọi giống DynamoDB"]],
  },
  {
    id: "9b", w: 9, d: 3,
    lines: [
      ["An online game shows a live ranking of millions of players.", "Một game online hiện bảng xếp hạng trực tiếp của hàng triệu người chơi."],
      ["The ranking must update in real time with very low latency.", "Bảng xếp hạng phải cập nhật theo thời gian thực với độ trễ rất thấp."],
    ],
    ask: ["Which solution should a solutions architect use to store the ranking?", "Nên dùng giải pháp nào để lưu bảng xếp hạng?"],
    right: [["Amazon ElastiCache for Redis with sorted sets", "Amazon ElastiCache for Redis với sorted set", "Redis có sẵn kiểu sorted set, tự xếp hạng ngay trong RAM."]],
    wrong: [
      ["Amazon ElastiCache for Memcached with multiple nodes", "Amazon ElastiCache for Memcached nhiều node", "Memcached chỉ lưu key-value đơn giản, không có sorted set."],
      ["Amazon Redshift", "Amazon Redshift", "Kho dữ liệu cho báo cáo lớn, không trả lời tức thì."],
      ["Amazon S3 with Amazon Athena", "Amazon S3 với Amazon Athena", "Mỗi lần truy vấn mất vài giây trở lên."],
    ],
    keys: [["live ranking", "bảng xếp hạng → sorted set của Redis"], ["very low latency", "→ để trong RAM"]],
  },
  {
    id: "9c", w: 9, d: 2,
    lines: [
      ["A travel application has users in Asia, Europe, and North America.", "Một ứng dụng du lịch có người dùng ở châu Á, châu Âu và Bắc Mỹ."],
      ["Users on every continent must read and write bookings in Amazon DynamoDB with low latency.", "Người dùng ở châu lục nào cũng phải đọc và ghi đặt chỗ trong DynamoDB với độ trễ thấp."],
      ["The application must keep working if one Region fails.", "Ứng dụng phải chạy tiếp nếu một Region hỏng."],
    ],
    ask: ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Configure DynamoDB global tables in three Regions.", "Cấu hình DynamoDB global tables ở ba Region.", "Region nào cũng đọc ghi được, AWS tự đồng bộ."]],
    wrong: [
      ["Create a table in each Region and synchronize the tables with a script.", "Tạo bảng ở từng Region rồi đồng bộ bằng script.", "Phải tự lo đồng bộ, dễ sai."],
      ["Use one table in one Region with DAX.", "Dùng một bảng ở một Region, có DAX.", "Người ở xa vẫn chậm, và Region đó hỏng là mất."],
      ["Copy a daily backup of the table to the other Regions.", "Mỗi ngày chép bản sao lưu của bảng sang các Region kia.", "Bản sao lưu không đọc ghi trực tiếp được."],
    ],
    keys: [["read and write", "nơi nào cũng ghi được → global tables"], ["if one Region fails", "dữ liệu phải có ở nhiều Region"]],
  },
  {
    id: "9d", w: 9, d: 4,
    lines: [
      ["A website stores user sessions in Amazon DynamoDB.", "Một website lưu phiên đăng nhập trong Amazon DynamoDB."],
      ["Each session is useless after 24 hours, but the table keeps growing and storage costs increase.", "Mỗi phiên hết giá trị sau 24 giờ, nhưng bảng cứ to ra và tiền lưu trữ tăng."],
    ],
    ask: ["What is the MOST cost-effective way to remove old sessions?", "Cách nào tiết kiệm nhất để xoá các phiên cũ?"],
    right: [["Enable Time to Live (TTL) on the table with an expiration time for each session.", "Bật Time to Live (TTL) cho bảng, ghi giờ hết hạn của từng phiên.", "DynamoDB tự xoá mục hết hạn mà không tính tiền ghi."]],
    wrong: [
      ["Run an AWS Lambda function every hour that scans the whole table and deletes the old items.", "Mỗi giờ chạy hàm Lambda quét cả bảng rồi xoá các mục cũ.", "Quét cả bảng và xoá từng mục đều tốn tiền đọc ghi."],
      ["Export the table to Amazon S3 every day.", "Mỗi ngày xuất bảng ra Amazon S3.", "Có thêm một bản sao, bảng cũ vẫn to."],
      ["Switch the table to provisioned capacity.", "Chuyển bảng sang provisioned capacity.", "Đổi cách tính tiền đọc ghi, dữ liệu cũ vẫn nằm đó."],
    ],
    keys: [["useless after 24 hours", "hết hạn thì tự xoá → TTL"], ["the table keeps growing", "phải dọn mục cũ"]],
  },

  /* Tuần 10: Lambda và ứng dụng không máy chủ */
  {
    id: "10a", w: 10, d: 2,
    lines: [
      ["An insurance company processes claims in several steps.", "Một công ty bảo hiểm xử lý hồ sơ qua nhiều bước."],
      ["Some steps must be retried after an error, and one step waits for the approval of a manager.", "Có bước phải thử lại khi lỗi, có bước phải chờ quản lý duyệt."],
    ],
    ask: ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Use AWS Step Functions to orchestrate the steps.", "Dùng AWS Step Functions để điều phối các bước.", "Có sẵn thử lại, rẽ nhánh và chờ người duyệt."]],
    wrong: [
      ["Put all steps into one AWS Lambda function.", "Gom mọi bước vào một hàm Lambda.", "Mỗi lần chạy hàm tối đa 30 phút, người duyệt có khi cả ngày mới trả lời. Phần thử lại cũng phải tự viết."],
      ["Use a cron job on an EC2 instance to start each step.", "Dùng cron trên một máy EC2 để chạy từng bước.", "Phải tự viết phần thử lại và tự canh máy."],
      ["Use Amazon SNS to send a message to all steps at the same time.", "Dùng Amazon SNS gửi tin cho mọi bước cùng lúc.", "SNS phát đi cùng lúc, không giữ được thứ tự các bước."],
    ],
    keys: [["several steps", "nhiều bước có thứ tự → Step Functions"], ["waits for the approval of a manager", "chờ người duyệt"]],
  },
  {
    id: "10b", w: 10, d: 4,
    lines: [
      ["A script deletes old files every night and takes about 5 minutes.", "Mỗi đêm, một script xoá file cũ, chạy khoảng 5 phút."],
      ["The script runs on an EC2 instance that is on all day only for this task.", "Script chạy trên một máy EC2 bật cả ngày chỉ để làm việc này."],
    ],
    ask: ["Which solution will run the script at the LOWEST cost?", "Giải pháp nào chạy script này với chi phí thấp nhất?"],
    right: [["Move the script to an AWS Lambda function and start it on an Amazon EventBridge schedule.", "Chuyển script thành hàm Lambda và chạy theo lịch của Amazon EventBridge.", "Mỗi đêm chỉ trả tiền cho 5 phút chạy."]],
    wrong: [
      ["Buy a Reserved Instance for the EC2 instance.", "Mua Reserved Instance cho máy EC2 này.", "Rẻ hơn On-Demand, nhưng vẫn trả tiền cả ngày cho 5 phút việc."],
      ["Move the script to a smaller EC2 instance that is always on.", "Chuyển script sang máy EC2 nhỏ hơn, vẫn bật cả ngày.", "Vẫn trả tiền cho máy ngồi không."],
      ["Run the script on an Auto Scaling group with two instances.", "Chạy script trên Auto Scaling group có hai máy.", "Thêm máy là thêm tiền."],
    ],
    keys: [["about 5 minutes", "việc ngắn → Lambda làm được"], ["on all day only for this task", "đang trả tiền cho máy ngồi không"]],
  },
  {
    id: "10c", w: 10, d: 2,
    lines: [
      ["A company offers a REST API to its customers through Amazon API Gateway.", "Một công ty cung cấp REST API cho khách hàng qua Amazon API Gateway."],
      ["One customer sends so many requests that other customers get errors.", "Một khách gửi quá nhiều request làm các khách khác bị lỗi."],
      ["The company must limit the number of requests for each customer.", "Công ty phải giới hạn số request của từng khách."],
    ],
    ask: ["What should a solutions architect do to meet this requirement?", "Nên làm gì để đáp ứng yêu cầu này?"],
    right: [["Create usage plans with API keys and set throttling limits for each customer.", "Tạo usage plan có API key và đặt giới hạn lượt gọi cho từng khách.", "Mỗi khách một API key, vượt mức là chỉ khách đó bị chặn bớt."]],
    wrong: [
      ["Enable caching on the API.", "Bật cache cho API.", "Bớt việc cho phần sau, nhưng không giới hạn được từng khách."],
      ["Attach an Auto Scaling group to API Gateway.", "Gắn Auto Scaling group vào API Gateway.", "API Gateway tự co giãn, không gắn Auto Scaling group."],
      ["Put an Amazon SQS queue behind the API so that the requests from all customers wait in line.", "Đặt hàng đợi SQS sau API để request của mọi khách xếp hàng.", "Một khách gửi quá nhiều thì các khách khác càng phải chờ lâu, vẫn không giới hạn được ai."],
    ],
    keys: [["limit the number of requests for each customer", "giới hạn theo từng khách → usage plan"]],
  },
  {
    id: "10d", w: 10, d: 3,
    lines: [
      ["A mobile app calls an AWS Lambda function through Amazon API Gateway.", "Một app di động gọi hàm Lambda qua Amazon API Gateway."],
      ["The first requests after a quiet period take several seconds because the function must start.", "Sau một lúc vắng, những request đầu tiên mất vài giây vì hàm phải khởi động."],
      ["The company needs fast responses at all times.", "Công ty cần phản hồi nhanh vào mọi lúc."],
    ],
    ask: ["What should a solutions architect do to meet this requirement?", "Nên làm gì để đáp ứng yêu cầu này?"],
    right: [["Configure provisioned concurrency for the function.", "Cấu hình provisioned concurrency cho hàm.", "Giữ sẵn một số bản đã khởi động, gọi là chạy ngay."]],
    wrong: [
      ["Increase the timeout of the function.", "Tăng thời gian chạy tối đa của hàm.", "Cho phép chạy lâu hơn, không làm khởi động nhanh lên."],
      ["Configure reserved concurrency for the function.", "Cấu hình reserved concurrency cho hàm.", "Chỉ giữ chỗ số lượt chạy cùng lúc, không khởi động sẵn bản nào."],
      ["Send the requests to an Amazon SQS queue first.", "Cho request vào hàng đợi SQS trước.", "App đang chờ câu trả lời, xếp hàng thì còn chậm hơn."],
    ],
    keys: [["the function must start", "đây là cold start"], ["fast responses at all times", "→ provisioned concurrency"]],
  },
];
