// Lộ trình 26 tuần. Tuần 1 đến 19 học hết phạm vi đề, tuần 20 đến 26 ôn và thi.
// learn: tên phần cần tìm trong khoá video. lab: việc tự làm trên AWS, stop là thứ phải xoá để khỏi tốn tiền.
// ask: câu tự hỏi kèm đáp án ngắn. todo: việc của tuần ôn, nhiều nhất 4 việc. review: mảng cần ôn.
// links: chỗ cần mở trên trang này, [đường dẫn, chữ trên nút].
// Mục đã đánh dấu được lưu theo thứ tự tuần, nên đừng đổi chỗ các tuần.
export default [
  {
    title: "Tài khoản, IAM và canh tiền",
    goal: "Đăng nhập an toàn, hiểu user, group, role, policy, và có cảnh báo trước khi tốn tiền.",
    learn: ["Region, Availability Zone, edge location", "Root user, IAM user, MFA", "IAM group, policy, role", "Access key và AWS CLI"],
    lab: {
      steps: [
        "Bật MFA cho root user, xoá access key của root nếu có.",
        "Tạo một user quản trị riêng cho mình, bật MFA, từ giờ chỉ dùng user này.",
        "Tạo group chỉ được đọc S3, thêm một user thử, đăng nhập bằng user đó rồi thử tạo EC2 để thấy báo thiếu quyền.",
        "Đặt AWS Budgets mức vài đô mỗi tháng, gửi báo về email.",
        "Vào Billing xem tài khoản thuộc gói nào, còn bao nhiêu credit. Gói miễn phí của tài khoản mới tự đóng sau 6 tháng hoặc khi hết credit.",
      ],
      stop: "Phần này gần như không tốn tiền. Xong thì xoá user thử.",
    },
    ask: [
      ["Vì sao máy EC2 nên dùng role thay cho access key?", "Role cấp quyền tạm thời và tự đổi, không có khoá nào nằm trên máy để lộ."],
      ["Một policy cho, một policy cấm cùng một việc thì ra sao?", "Bị cấm. Lệnh Deny ghi rõ luôn thắng."],
      ["Region khác Availability Zone chỗ nào?", "Region là một vùng địa lý, bên trong có nhiều Availability Zone tách biệt nhau."],
    ],
  },
  {
    title: "EC2, ổ đĩa EBS và AMI",
    goal: "Tự bật được một web server, mang được ổ đĩa sang AZ khác, tạo được máy từ AMI.",
    learn: ["Các dòng máy EC2, key pair, security group, user data", "EBS: gp3, io2, st1, sc1, snapshot", "Instance store", "AMI và launch template", "Placement group"],
    lab: {
      steps: [
        "Bật một máy cỡ nhỏ nhất, dùng user data cài web server, mở trang bằng IP công khai.",
        "Gắn thêm ổ EBS 1 GB, tạo file trên đó, tắt rồi bật lại máy xem file còn không.",
        "Tạo snapshot của ổ rồi dựng ổ mới ở AZ khác từ snapshot đó.",
        "Tạo AMI từ máy, bật một máy mới bằng AMI.",
      ],
      stop: "Xoá máy, ổ EBS rời, snapshot, AMI, Elastic IP. Máy tắt vẫn tính tiền ổ đĩa, IP công khai cũng tính tiền theo giờ.",
    },
    ask: [
      ["Tắt máy thì dữ liệu trên EBS và trên instance store ra sao?", "EBS còn, instance store mất."],
      ["Muốn mang một ổ EBS sang AZ khác thì làm gì?", "Tạo snapshot, rồi dựng ổ mới từ snapshot ở AZ kia."],
      ["gp3, io2, st1 dùng khi nào?", "gp3 cho hầu hết việc, io2 cho database cần IOPS rất cao, st1 cho file lớn đọc liền mạch."],
    ],
  },
  {
    title: "Load balancer và Auto Scaling",
    goal: "Dựng được một website chịu được việc mất một máy hoặc cả một AZ.",
    learn: ["Application, Network và Gateway Load Balancer", "Target group, health check, sticky session", "Auto Scaling group và launch template", "Target tracking, step, scheduled, predictive scaling"],
    lab: {
      steps: [
        "Tạo launch template có user data cài web server, in tên máy ra trang.",
        "Tạo Auto Scaling group hai máy ở hai AZ, đặt sau một Application Load Balancer.",
        "Tải lại trang nhiều lần để thấy đổi máy, rồi xoá tay một máy và chờ nhóm tự tạo máy mới.",
        "Đặt target tracking giữ CPU quanh 50%.",
      ],
      stop: "Xoá Auto Scaling group trước, sau đó xoá load balancer và target group. Load balancer tính tiền theo giờ kể cả khi không ai vào.",
    },
    ask: [
      ["Chia /api và /web cho hai nhóm máy thì dùng loại nào?", "Application Load Balancer."],
      ["Ứng dụng TCP cần IP tĩnh thì dùng loại nào?", "Network Load Balancer."],
      ["Vì sao cho Auto Scaling group dùng health check của load balancer?", "Để ứng dụng chết là máy bị thay, dù máy vẫn còn chạy."],
    ],
  },
  {
    title: "VPC: mạng riêng trên AWS",
    goal: "Vẽ được ra giấy đường đi của một request từ internet vào tới database.",
    learn: ["CIDR, subnet, route table", "Internet gateway và public subnet", "NAT gateway và private subnet", "Security group và network ACL", "VPC Flow Logs"],
    lab: {
      steps: [
        "Tạo một VPC có hai public subnet và hai private subnet ở hai AZ.",
        "Gắn internet gateway và sửa route table của public subnet.",
        "Đặt một máy ở private subnet, vào máy qua EC2 Instance Connect Endpoint, thử tải một trang web: chưa được. Tạo NAT gateway, sửa route table rồi thử lại.",
        "Dựng một web server ở public subnet, thêm luật chặn IP của mình trong network ACL để thấy trang hết mở được.",
      ],
      stop: "Xoá NAT gateway và trả Elastic IP ngay khi thử xong. NAT gateway tính tiền theo giờ kể cả khi không dùng.",
    },
    ask: [
      ["Điều gì làm một subnet thành public?", "Route table của nó có đường tới internet gateway."],
      ["Vì sao NAT gateway lại nằm ở public subnet?", "Vì chính nó phải đi ra qua internet gateway, rồi mang câu trả lời về cho máy private."],
      ["Muốn chặn đích danh một IP thì dùng gì?", "Network ACL, vì security group không có luật chặn."],
    ],
  },
  {
    title: "Nối mạng riêng: endpoint, peering, VPN",
    goal: "Đọc đề là chọn được cách nối: hai VPC, nhiều VPC, văn phòng với AWS, hay chỉ một dịch vụ.",
    learn: ["Gateway endpoint và interface endpoint (PrivateLink)", "VPC peering", "Transit Gateway", "Site-to-Site VPN và Client VPN", "Direct Connect"],
    lab: {
      steps: [
        "Tạo gateway endpoint cho S3, rồi từ máy private không có NAT chạy thử aws s3 ls.",
        "Tạo VPC thứ hai khác dải IP, nối peering, sửa route table hai bên rồi ping qua lại.",
        "Vẽ ra giấy một văn phòng và ba VPC, ghi các cách nối cùng ưu nhược của từng cách.",
      ],
      stop: "Gateway endpoint miễn phí. Transit Gateway, VPN và interface endpoint tính tiền theo giờ, chỉ xem trang tạo là đủ.",
    },
    ask: [
      ["A nối B, B nối C bằng peering. A tới C được không?", "Không. Phải nối thẳng A với C hoặc dùng Transit Gateway."],
      ["Gọi S3 từ private subnet rẻ nhất bằng cách nào?", "Gateway endpoint."],
      ["Cần đường riêng ổn định thì chọn gì? Cần nối ngay hôm nay thì chọn gì?", "Ổn định thì Direct Connect, nối ngay thì Site-to-Site VPN."],
    ],
  },
  {
    title: "Amazon S3",
    goal: "Chọn đúng lớp lưu trữ và biết khoá, chia sẻ, khôi phục một file.",
    learn: ["Bucket, object và các lớp lưu trữ", "Versioning, lifecycle, replication", "Bucket policy, Block Public Access, presigned URL", "Mã hoá SSE-S3 và SSE-KMS", "Object Lock, Transfer Acceleration, event notification"],
    lab: {
      steps: [
        "Tạo bucket, bật versioning, tải một file lên hai lần, xoá đi rồi lấy lại bản cũ.",
        "Đặt lifecycle: 30 ngày chuyển sang Standard-IA, xoá bản cũ sau 60 ngày.",
        "Tạo presigned URL 5 phút bằng CLI, mở trong cửa sổ ẩn danh, chờ hết giờ rồi mở lại.",
        "Dựng một website tĩnh trên một bucket riêng, chỉ để vào đó những file muốn công khai.",
      ],
      stop: "Xoá hết các phiên bản của file rồi xoá bucket. Bucket công khai thì xoá ngay khi thử xong.",
    },
    ask: [
      ["Không biết trước file nào mở nhiều, file nào mở ít thì để lớp nào?", "S3 Intelligent-Tiering."],
      ["Không ai được xoá file trong 7 năm, kể cả root?", "Object Lock ở chế độ compliance."],
      ["Cho người ngoài xem một file trong 1 giờ?", "Presigned URL."],
    ],
  },
  {
    title: "EFS, FSx, Storage Gateway và Backup",
    goal: "Phân biệt được ổ đĩa, thư mục chung và kho file.",
    learn: ["EFS và lớp Infrequent Access", "FSx for Windows File Server, FSx for Lustre", "Storage Gateway: S3 File, Volume, Tape Gateway", "AWS Backup"],
    lab: {
      steps: [
        "Tạo một EFS, gắn vào hai máy ở hai AZ, ghi file ở máy này rồi đọc ở máy kia.",
        "Dùng AWS Backup sao lưu ngay một ổ EBS, rồi dựng lại từ bản sao lưu.",
        "Kẻ bảng EBS, EFS, FSx, S3 theo ba cột: mấy máy dùng chung, hệ điều hành nào, dùng cho việc gì.",
      ],
      stop: "Xoá hai máy, EFS, ổ đĩa và recovery point trong AWS Backup.",
    },
    ask: [
      ["Các máy Windows cần thư mục chung thì dùng gì?", "FSx for Windows File Server."],
      ["Ứng dụng tại chỗ muốn để file trên S3 mà vẫn mở nhanh?", "S3 File Gateway của Storage Gateway."],
      ["Mười máy Linux ở ba AZ đọc ghi chung một bộ file?", "EFS. Ổ EBS không dùng chung cho các máy ở nhiều AZ được."],
    ],
  },
  {
    title: "RDS và Aurora",
    goal: "Không còn nhầm Multi-AZ với read replica.",
    learn: ["RDS: Multi-AZ, read replica, sao lưu tự động, point-in-time recovery", "Aurora: replica, Global Database, Serverless", "RDS Proxy", "Mã hoá và đăng nhập bằng IAM"],
    lab: {
      steps: [
        "Tạo RDS for MySQL cỡ nhỏ nhất ở private subnet, không cho truy cập công khai.",
        "Cho một máy EC2 kết nối vào, security group của database chỉ nhận từ security group của máy đó.",
        "Tạo snapshot rồi dựng một database mới từ snapshot.",
        "Trên trang tạo database, tìm chỗ bật Multi-AZ, read replica và mã hoá. Chưa cần bật.",
      ],
      stop: "Xoá cả hai database và các snapshot. Chỉ tắt thôi thì sau 7 ngày RDS tự bật lại, và lúc tắt vẫn tính tiền ổ đĩa.",
    },
    ask: [
      ["Multi-AZ khác read replica chỗ nào?", "Multi-AZ để chống sập, read replica để chia bớt việc đọc."],
      ["Cả một Region hỏng vẫn phải chạy tiếp, chỉ được mất khoảng 1 giây dữ liệu?", "Aurora Global Database."],
      ["Hàng nghìn hàm Lambda mở kết nối làm nghẽn database?", "RDS Proxy."],
    ],
  },
  {
    title: "DynamoDB, cache và các database khác",
    goal: "Nghe đề tả dữ liệu là biết nên để vào database nào.",
    learn: ["DynamoDB: partition key, sort key, index", "On-demand và provisioned", "DAX, global tables, TTL, point-in-time recovery", "ElastiCache", "Neptune, DocumentDB, Keyspaces: nhận mặt là đủ"],
    lab: {
      steps: [
        "Tạo bảng DynamoDB on-demand, thêm vài dòng, chạy thử Query rồi Scan.",
        "Tạo global secondary index theo email, rồi Query theo email.",
        "Bật TTL và point-in-time recovery, đọc xem mỗi cái làm gì.",
      ],
      stop: "Xoá bảng. ElastiCache và DAX tính tiền theo giờ, chỉ xem trang tạo là đủ.",
    },
    ask: [
      ["Query khác Scan chỗ nào?", "Query tìm theo khoá. Scan đọc cả bảng nên chậm và tốn."],
      ["Muốn đọc DynamoDB trong vài micro giây?", "DAX."],
      ["Khi nào chọn provisioned thay cho on-demand?", "Khi tải đều và đoán trước được."],
    ],
  },
  {
    title: "Lambda và ứng dụng không máy chủ",
    goal: "Tự làm được một API nhỏ không có máy chủ nào.",
    learn: ["Lambda: bộ nhớ, thời gian chạy, concurrency, chạy trong VPC", "API Gateway: throttling, usage plan, authorizer", "EventBridge: sự kiện và lịch", "Step Functions"],
    lab: {
      steps: [
        "Viết một hàm Lambda đọc và ghi bảng DynamoDB.",
        "Đặt API Gateway phía trước, gọi thử bằng trình duyệt hoặc curl.",
        "Cho file vào S3 để tự gọi một hàm Lambda.",
        "Đặt lịch EventBridge chạy một hàm mỗi ngày.",
      ],
      stop: "Dùng ít thì gần như không tốn. Vẫn nhớ xoá lịch, API, bảng và bucket thử.",
    },
    ask: [
      ["Việc chạy 2 giờ có để Lambda làm được không?", "Không, mỗi lần chạy tối đa 30 phút. Dùng Fargate hoặc Batch."],
      ["Lượt gọi đầu tiên bị chậm vì hàm phải khởi động?", "Provisioned concurrency."],
      ["Quy trình nhiều bước, có thử lại và chờ người duyệt?", "Step Functions."],
    ],
  },
  {
    title: "SQS, SNS và dữ liệu chảy về liên tục",
    goal: "Biết khi nào cho xếp hàng, khi nào phát ra nhiều nơi, khi nào cần đọc lại dữ liệu.",
    learn: ["SQS: standard, FIFO, visibility timeout, dead-letter queue, long polling", "SNS: fan-out, filter policy", "Kinesis Data Streams và Data Firehose", "Amazon MQ, MSK, AppFlow: nhận mặt là đủ"],
    lab: {
      steps: [
        "Tạo SNS topic gửi tới hai hàng đợi SQS, đăng một tin rồi xem cả hai cùng nhận.",
        "Cho Lambda đọc một hàng đợi, cố ý làm hàm lỗi để tin rơi vào dead-letter queue.",
        "Đặt visibility timeout thật ngắn, nhận một tin mà không xoá, xem tin hiện lại.",
      ],
      stop: "SQS và SNS dùng ít gần như không tốn. Có thử Kinesis Data Streams thì xoá ngay, nó tính tiền theo giờ.",
    },
    ask: [
      ["Một tin phải tới ba hệ thống?", "SNS phát ra ba hàng đợi SQS."],
      ["Tin bị xử lý hai lần vì làm lâu hơn visibility timeout?", "Tăng visibility timeout."],
      ["Cần đọc lại dữ liệu đã nhận hôm qua?", "Kinesis Data Streams. Với SQS, tin xử lý xong là bị xoá."],
    ],
  },
  {
    title: "Container, Beanstalk và Batch",
    goal: "Chạy được một container mà không đụng tới máy chủ nào.",
    learn: ["ECS: cluster, task definition, service, task role", "Fargate và EC2 launch type", "EKS và ECR", "Elastic Beanstalk và AWS Batch", "Outposts, Wavelength: nhận mặt là đủ"],
    lab: {
      steps: [
        "Đóng gói một web nhỏ thành image rồi đẩy lên ECR.",
        "Chạy image đó bằng ECS trên Fargate, một task, mở bằng IP công khai.",
        "Thử Elastic Beanstalk với ứng dụng mẫu, xem nó tạo ra những tài nguyên nào.",
      ],
      stop: "Đưa service về 0 task rồi xoá service, cluster và image. Với Beanstalk phải xoá cả môi trường, xoá lẻ máy thì nó tự dựng lại.",
    },
    ask: [
      ["Đề nhắc Kubernetes thì chọn gì? Không nhắc thì sao?", "Có thì EKS, không thì ECS."],
      ["Hai dịch vụ chung một cụm ECS mà quyền khác nhau?", "Mỗi dịch vụ một IAM task role."],
      ["Hàng nghìn việc, mỗi việc 3 giờ, dừng rồi chạy lại được?", "AWS Batch chạy trên Spot."],
    ],
  },
  {
    title: "Route 53, CloudFront và bảo vệ web",
    goal: "Đưa được nội dung tới người dùng nhanh hơn, và chặn được kẻ xấu ở ngoài cửa.",
    learn: ["Route 53: các kiểu routing và health check", "CloudFront: origin, cache, OAC, signed URL, signed cookies", "Global Accelerator", "WAF, Shield, Network Firewall, Firewall Manager"],
    lab: {
      steps: [
        "Đặt CloudFront trước một S3 bucket riêng tư bằng OAC, rồi thử mở thẳng file từ S3 để thấy bị từ chối.",
        "Thử giới hạn theo nước của CloudFront rồi bỏ ra.",
        "Mở trang tạo record của Route 53, xem đủ các kiểu routing. Chưa cần mua tên miền.",
      ],
      stop: "Tắt distribution, chờ xong rồi mới xoá được. Hosted zone của Route 53 và web ACL của WAF tính tiền theo tháng.",
    },
    ask: [
      ["Game dùng UDP và cần IP tĩnh?", "Global Accelerator."],
      ["Chặn SQL injection?", "AWS WAF."],
      ["Trang chính hỏng thì tự sang trang phụ?", "Failover routing kèm health check trong Route 53."],
    ],
  },
  {
    title: "Mã hoá, khoá và đăng nhập",
    goal: "Biết khoá nằm ở đâu, ai nắm khoá, và ai đăng nhập vào đâu.",
    learn: ["KMS: AWS managed key và customer managed key", "SSE-S3, SSE-KMS, SSE-C, mã hoá phía client", "Secrets Manager và Parameter Store", "ACM và HTTPS", "Cognito, IAM Identity Center, Directory Service", "CloudHSM: nhận mặt là đủ"],
    lab: {
      steps: [
        "Tạo customer managed key, dùng nó mã hoá một S3 bucket, rồi bỏ quyền dùng khoá của một user để thấy user đó không đọc được file.",
        "Cất một chuỗi trong Parameter Store rồi đọc bằng CLI.",
        "Tạo Cognito user pool và thử trang đăng nhập có sẵn.",
      ],
      stop: "Hẹn xoá khoá KMS, thời gian chờ ít nhất 7 ngày. Khoá tự tạo và secret đều tính tiền theo tháng.",
    },
    ask: [
      ["Muốn xem lại ai đã dùng khoá thì chọn kiểu mã hoá nào cho S3?", "SSE-KMS. CloudTrail ghi lại từng lần dùng khoá."],
      ["Khách đăng nhập vào app, nhân viên đăng nhập vào AWS, mỗi bên dùng gì?", "Khách dùng Cognito, nhân viên dùng IAM Identity Center."],
      ["Mật khẩu database phải tự đổi mỗi 30 ngày?", "Secrets Manager."],
    ],
  },
  {
    title: "Theo dõi và phát hiện",
    goal: "Có chuyện là biết hỏi đúng dịch vụ: chạy ra sao, ai làm, có đúng luật không.",
    learn: ["CloudWatch: metric, alarm, logs, agent", "CloudTrail", "AWS Config", "GuardDuty, Inspector, Macie, Security Hub, Detective"],
    lab: {
      steps: [
        "Đặt CloudWatch alarm cho CPU của một máy, gửi email qua SNS, rồi làm máy bận để alarm kêu.",
        "Vào Event history của CloudTrail, tìm xem ai vừa tạo máy đó.",
        "Bật GuardDuty bản dùng thử, tạo phát hiện mẫu để xem, rồi tắt.",
      ],
      stop: "Tắt GuardDuty trước khi hết hạn dùng thử. AWS Config tính tiền theo số lần ghi, có bật thì xem xong tắt đi.",
    },
    ask: [
      ["Ai xoá bucket? Máy có quá tải không? Ổ nào chưa mã hoá?", "Lần lượt là CloudTrail, CloudWatch, AWS Config."],
      ["Tìm số hộ chiếu nằm trong file ở S3?", "Macie."],
      ["Theo dõi mức dùng RAM của EC2?", "Cài CloudWatch agent."],
    ],
  },
  {
    title: "Nhiều tài khoản và vận hành",
    goal: "Quản được nhiều tài khoản, và dựng hạ tầng bằng file thay vì bấm tay.",
    learn: ["AWS Organizations và SCP", "Control Tower", "Resource Access Manager", "Systems Manager: Session Manager, Patch Manager", "CloudFormation và StackSets", "Service Catalog, License Manager, Health Dashboard: nhận mặt là đủ"],
    lab: {
      steps: [
        "Gắn role cho một máy EC2 rồi vào máy bằng Session Manager, không mở cổng 22.",
        "Viết template CloudFormation tạo một S3 bucket và một security group, chạy, sửa, rồi xoá.",
        "Đọc vài SCP mẫu trong tài liệu AWS và đoán xem từng cái cấm gì.",
      ],
      stop: "Xoá stack là xoá các tài nguyên stack đó tạo. Xem lại máy EC2 đã tắt và xoá chưa.",
    },
    ask: [
      ["SCP có cấp quyền cho ai không?", "Không, SCP chỉ đặt trần quyền."],
      ["Vào máy mà không mở cổng 22?", "Session Manager."],
      ["Một template cho 25 tài khoản?", "CloudFormation StackSets."],
    ],
  },
  {
    title: "Phân tích dữ liệu và AI",
    goal: "Mỗi tên dịch vụ nói được một câu nó làm gì.",
    learn: ["Athena, Glue, Lake Formation", "Redshift, EMR, OpenSearch, QuickSight", "Rekognition, Textract, Transcribe, Polly, Translate, Comprehend, Lex, SageMaker AI"],
    lab: {
      steps: [
        "Để một file CSV vào S3, khai bảng trong Athena rồi truy vấn bằng SQL.",
        "Thử trang demo của Rekognition, Textract, Polly và Translate ngay trong console.",
        "Kẻ hai cột tên dịch vụ và việc của nó, che một cột để tự đố.",
      ],
      stop: "Xoá bucket. Đừng bật Redshift, EMR, OpenSearch, những thứ này tính tiền theo giờ.",
    },
    ask: [
      ["Mỗi tuần truy vấn vài lần trên file trong S3?", "Athena."],
      ["Giảm tiền Athena bằng cách nào?", "Đổi file sang Parquet và chia partition."],
      ["Lấy chữ từ đơn đã quét?", "Textract."],
    ],
  },
  {
    title: "Chuyển lên AWS và khôi phục sau thảm hoạ",
    goal: "Nhìn RTO, RPO là chọn được kiểu khôi phục rẻ nhất mà vẫn kịp.",
    learn: ["DMS và Schema Conversion Tool", "DataSync, Transfer Family, Snow Family", "Application Migration Service", "RTO, RPO và bốn kiểu khôi phục"],
    lab: {
      steps: [
        "Chép một AMI sang Region khác rồi bật máy từ AMI đó.",
        "Lấy một ứng dụng web có RDS, viết ra bốn phương án khôi phục, ghi rõ thứ nào chạy sẵn, thứ nào tắt.",
      ],
      stop: "Xoá máy, AMI và snapshot ở cả hai Region. Rất hay quên Region thứ hai.",
    },
    ask: [
      ["Pilot light khác warm standby chỗ nào?", "Pilot light chỉ để dữ liệu chạy, máy chủ tắt. Warm standby có đủ mọi phần chạy ở cỡ nhỏ."],
      ["Chuyển Oracle sang Aurora PostgreSQL thì ngoài DMS cần thêm gì?", "Schema Conversion Tool để đổi cấu trúc database trước."],
      ["Đối tác gửi file bằng SFTP?", "AWS Transfer Family."],
    ],
  },
  {
    title: "Chi phí, và khép lại phạm vi đề",
    goal: "Hết tuần này là đã đi qua mọi phần có trong đề.",
    learn: ["On-Demand, Spot, Reserved Instances, Savings Plans, Dedicated Hosts", "Cost Explorer, Budgets, Cost and Usage Report, Compute Optimizer", "Cost allocation tag", "Chi phí truyền dữ liệu", "Sáu trụ của Well-Architected Framework"],
    lab: {
      steps: [
        "Mở Cost Explorer xem mấy tháng qua tiền đi vào đâu.",
        "Dùng AWS Pricing Calculator tính giá một hệ thống có hai máy EC2, load balancer, RDS Multi-AZ và NAT gateway.",
        "Rà từng Region đã dùng: máy, ổ EBS rời, snapshot, Elastic IP, NAT gateway, load balancer, RDS.",
      ],
      stop: "Đây là buổi dọn. Thứ gì không nhớ tạo ra để làm gì thì xem kỹ rồi xoá.",
    },
    ask: [
      ["Việc ngắt được, việc chạy đều 3 năm, việc 2 tuần không được ngắt: mua kiểu nào?", "Spot, Savings Plans, On-Demand."],
      ["Tiền NAT gateway cao vì máy gọi S3 nhiều?", "Dùng gateway endpoint."],
      ["Muốn biết mỗi phòng ban tốn bao nhiêu?", "Cost allocation tag và Cost Explorer."],
    ],
  },
  {
    title: "Ôn mảng Bảo mật",
    goal: "Mảng nặng nhất, chiếm 30% số câu tính điểm.",
    review: [1],
    todo: [
      "Đọc lại ghi chú các tuần 1, 4, 5, 14, 15 và 16.",
      "Làm lại các bảng so sánh về quyền, tường lửa, khoá, đăng nhập và canh bảo mật.",
      "Làm lại câu sai thuộc mảng này. Mỗi câu tự nói ra vì sao ba đáp án kia sai.",
    ],
  },
  {
    title: "Ôn mảng Chịu lỗi",
    goal: "Chiếm 26% số câu tính điểm.",
    review: [2],
    todo: [
      "Đọc lại ghi chú các tuần 3, 7, 8, 11, 13 và 18.",
      "Làm lại các bảng Multi-AZ hay read replica, SQS hay SNS, bốn kiểu khôi phục.",
      "Làm lại câu sai thuộc mảng này. Mỗi câu tự nói ra vì sao ba đáp án kia sai.",
    ],
  },
  {
    title: "Ôn mảng Hiệu năng và Chi phí",
    goal: "Chiếm 24% và 20% số câu tính điểm.",
    review: [3, 4],
    todo: [
      "Đọc lại ghi chú các tuần 2, 6, 9, 10, 12, 17 và 19.",
      "Làm lại các bảng về ổ EBS, lớp S3, database, chỗ đặt cache và cách mua EC2.",
      "Làm lại câu sai thuộc hai mảng này. Mỗi câu tự nói ra vì sao ba đáp án kia sai.",
    ],
  },
  {
    title: "Thi thử lần 1",
    goal: "Biết mình đang yếu mảng nào khi còn ba tuần để vá.",
    links: [["#/thi", "Vào phòng thi"]],
    todo: [
      "Làm đề số 1 trên trang này, ngồi đủ 130 phút, không tra gì.",
      "Làm bộ 20 câu miễn phí của AWS trên Skill Builder (Official Practice Question Set).",
      "Ghi lại mảng thấp điểm nhất để tuần sau học lại.",
      "Muốn xin thêm 30 phút vì tiếng Anh không phải tiếng mẹ đẻ (ESL +30) thì gửi yêu cầu trước khi đăng ký thi.",
    ],
  },
  {
    title: "Vá chỗ yếu",
    goal: "Mỗi câu sai phải biến thành một câu giải thích được.",
    links: [["#/luyen/sai", "Mở sổ câu sai"], ["#/thi", "Vào phòng thi"]],
    todo: [
      "Đọc lại từng câu sai của đề số 1, viết một dòng vì sao mình chọn nhầm.",
      "Học lại hai tuần có nhiều câu sai nhất.",
      "Làm đề số 2 trên trang này, ngồi đủ 130 phút. Câu của đề này dài như đề thật.",
    ],
  },
  {
    title: "Thi thử lần cuối, chốt ngày thi",
    goal: "Quyết định bằng điểm, không bằng cảm giác.",
    links: [["#/thi", "Vào phòng thi"], ["#/luyen", "Xem đã thi được chưa"]],
    todo: [
      "Làm đề số 3 trên trang này, đúng 130 phút, không tra gì.",
      "Hai đề lạ gần nhất đều từ 80% trở lên thì thi. Chưa tới thì dời ngày.",
      "Lịch thi đổi được tới 24 giờ trước giờ thi, tối đa hai lần.",
      "Còn thời gian thì làm thêm một đề từ nguồn khác để quen giọng văn khác, ghi điểm vào trang Luyện đề.",
    ],
  },
  {
    title: "Ôn nhẹ rồi thi",
    goal: "Không học thứ mới, chỉ giữ những gì đã có.",
    links: [["#/on", "Ôn thẻ"], ["#/luyen/sai", "Mở sổ câu sai"]],
    todo: [
      "Mỗi ngày chỉ ôn thẻ và đọc lại câu sai, khoảng 30 phút.",
      "Kiểm tra giấy tờ tuỳ thân và giờ thi. Thi tại nhà thì thử máy và phòng trước một ngày.",
      "Vào thi: đọc câu hỏi cuối trước, gạch đáp án phạm yêu cầu, câu khó thì đánh dấu rồi đi tiếp. Sai không bị trừ điểm, nên đừng bỏ trống câu nào.",
    ],
  },
];
