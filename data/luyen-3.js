// Câu luyện tuần 11 đến 15. Cách ghi: xem luyen-1.js và README.md
export default [
  /* Tuần 11: hàng đợi và dữ liệu dòng */
  {
    id: "11a", w: 11, d: 2,
    lines: [
      ["When a customer places an order, three systems must each receive a copy of the order.", "Khi khách đặt hàng, ba hệ thống đều phải nhận được một bản của đơn."],
      ["Each system works at its own speed, and no order can be lost.", "Mỗi hệ thống xử lý nhanh chậm khác nhau, và không được mất đơn nào."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Publish the order to an Amazon SNS topic that delivers it to three Amazon SQS queues.", "Đưa đơn vào một SNS topic, topic này gửi tới ba hàng đợi SQS.", "SNS phát ra ba bản, mỗi hệ thống có hàng đợi riêng để lấy theo tốc độ của mình."]],
    wrong: [
      ["Send the order to one SQS queue that all three systems read.", "Gửi đơn vào một hàng đợi SQS cho cả ba hệ thống đọc.", "Một hệ thống lấy tin rồi xoá thì hai hệ thống kia không nhận được."],
      ["Write the order to a file on an EC2 instance that the systems check every hour.", "Ghi đơn vào file trên một máy EC2, mỗi giờ các hệ thống vào xem.", "Máy hỏng là mất đơn, lại chậm cả giờ."],
      ["Call the three systems directly from the web server, one after another.", "Web server gọi thẳng từng hệ thống, hết cái này tới cái kia.", "Một hệ thống chậm hay hỏng là kéo theo cả web."],
    ],
    keys: [["three systems must each receive a copy", "một tin tới nhiều bên → SNS"], ["works at its own speed", "→ mỗi bên một hàng đợi SQS"]],
  },
  {
    id: "11b", w: 11, d: 2,
    lines: [
      ["Workers read messages from an Amazon SQS standard queue.", "Các worker đọc tin từ một hàng đợi SQS standard."],
      ["Each message takes about 5 minutes to process.", "Mỗi tin mất khoảng 5 phút để xử lý."],
      ["The queue uses the default visibility timeout of 30 seconds, and many messages are processed more than once.", "Hàng đợi dùng visibility timeout mặc định 30 giây, và nhiều tin bị xử lý hơn một lần."],
    ],
    ask: ["What should a solutions architect do to solve this problem?", "Nên làm gì để xử lý vấn đề này?"],
    right: [["Increase the visibility timeout to more than 5 minutes.", "Tăng visibility timeout lên hơn 5 phút.", "Lúc một worker đang làm, tin phải ẩn đủ lâu để worker khác không lấy trùng."]],
    wrong: [
      ["Decrease the message retention period.", "Giảm thời gian giữ tin.", "Tin bị xoá sớm hơn, có thể mất việc chưa làm."],
      ["Enable long polling on the queue.", "Bật long polling cho hàng đợi.", "Bớt những lần hỏi hàng đợi trống, không chống làm trùng."],
      ["Add more workers so that the messages leave the queue faster.", "Thêm worker để tin ra khỏi hàng đợi nhanh hơn.", "Tin hiện lại sớm thì càng nhiều worker càng dễ lấy trùng."],
    ],
    keys: [["visibility timeout of 30 seconds", "hết 30 giây là tin hiện lại cho worker khác"], ["about 5 minutes", "phải ẩn tin lâu hơn 5 phút"]],
  },
  {
    id: "11c", w: 11, d: 3,
    lines: [
      ["A company collects clickstream data from its website.", "Một công ty thu dữ liệu nhấp chuột từ website."],
      ["Several applications must read the same data in real time.", "Nhiều ứng dụng phải đọc cùng dữ liệu đó theo thời gian thực."],
      ["The company must be able to read the data again for 7 days.", "Trong 7 ngày, công ty phải đọc lại được dữ liệu."],
    ],
    ask: ["Which service will meet these requirements?", "Dịch vụ nào đáp ứng những yêu cầu này?"],
    right: [["Amazon Kinesis Data Streams", "Amazon Kinesis Data Streams", "Dữ liệu nằm lại trong luồng, nhiều ứng dụng cùng đọc và đọc lại được."]],
    wrong: [
      ["Amazon SQS with a longer retention period", "Amazon SQS với thời gian giữ tin dài hơn", "Tin đọc xong là xoá, không để nhiều ứng dụng đọc lại."],
      ["Amazon Data Firehose", "Amazon Data Firehose", "Chỉ đổ dữ liệu vào nơi chứa, ứng dụng không đọc lại từ đó được."],
      ["AWS Batch", "AWS Batch", "Chạy việc theo lô, không phải thời gian thực."],
    ],
    keys: [["Several applications must read the same data", "nhiều bên cùng đọc"], ["read the data again for 7 days", "đọc lại được → Kinesis Data Streams"]],
  },
  {
    id: "11d", w: 11, d: 2,
    lines: [
      ["A bank sends payment messages to a processing system.", "Một ngân hàng gửi tin thanh toán tới hệ thống xử lý."],
      ["The messages for each account must be processed in order, and no payment can be processed twice.", "Tin của từng tài khoản phải được xử lý đúng thứ tự, và không khoản nào được xử lý hai lần."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Use an Amazon SQS FIFO queue with the account number as the message group ID.", "Dùng hàng đợi SQS FIFO, lấy số tài khoản làm message group ID.", "FIFO giữ thứ tự trong từng nhóm và loại tin trùng."]],
    wrong: [
      ["Use an Amazon SQS standard queue.", "Dùng hàng đợi SQS standard.", "Có thể giao trùng và lệch thứ tự."],
      ["Use an Amazon SQS standard queue with a longer visibility timeout and a dead-letter queue.", "Dùng hàng đợi SQS standard với visibility timeout dài hơn và một dead-letter queue.", "Bớt trùng thôi, vẫn không giữ được thứ tự."],
      ["Use an Amazon SNS standard topic with email subscriptions.", "Dùng SNS topic standard gửi qua email.", "Email không bảo đảm thứ tự, hệ thống cũng không lấy việc từ email."],
    ],
    keys: [["in order", "đúng thứ tự → FIFO"], ["no payment can be processed twice", "không trùng → FIFO"]],
  },

  /* Tuần 12: container và các cách chạy ứng dụng */
  {
    id: "12a", w: 12, d: 3,
    lines: [
      ["A company runs its applications on Kubernetes in its own data center.", "Một công ty chạy ứng dụng trên Kubernetes trong trung tâm dữ liệu riêng."],
      ["The company wants to move to AWS and keep using the same Kubernetes tools and configuration files.", "Công ty muốn chuyển lên AWS mà vẫn dùng công cụ và file cấu hình Kubernetes cũ."],
      ["The team does not want to manage the control plane.", "Nhóm không muốn tự quản control plane."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Amazon EKS", "Amazon EKS", "Kubernetes do AWS lo phần control plane, file cấu hình cũ dùng tiếp được."]],
    wrong: [
      ["Amazon ECS", "Amazon ECS", "Cách quản lý container riêng của AWS, phải viết lại cấu hình."],
      ["Kubernetes installed on Amazon EC2 instances", "Tự cài Kubernetes trên các máy EC2", "Chạy được, nhưng phải tự lo control plane."],
      ["AWS Elastic Beanstalk", "AWS Elastic Beanstalk", "Không dùng được file cấu hình Kubernetes."],
    ],
    keys: [["the same Kubernetes tools", "→ EKS"], ["does not want to manage the control plane", "→ loại cách tự cài trên EC2"]],
  },
  {
    id: "12b", w: 12, d: 4,
    lines: [
      ["A company must process thousands of video files each week.", "Mỗi tuần, một công ty phải xử lý hàng nghìn file video."],
      ["Each job takes about 3 hours, runs in a container, and can be restarted if it stops.", "Mỗi việc mất khoảng 3 giờ, chạy trong container, bị dừng thì chạy lại được."],
    ],
    ask: ["Which solution will process the files MOST cost-effectively?", "Giải pháp nào xử lý các file này tiết kiệm nhất?"],
    right: [["Run the jobs with AWS Batch on Spot Instances.", "Chạy các việc bằng AWS Batch trên Spot Instances.", "Batch tự thuê đủ máy, Spot rẻ nhất vì việc này chạy lại được."]],
    wrong: [
      ["Run the jobs in AWS Lambda functions.", "Chạy các việc trong hàm Lambda.", "Lambda chạy tối đa 30 phút, việc này mất 3 giờ."],
      ["Run the jobs with AWS Batch on On-Demand Instances.", "Chạy các việc bằng AWS Batch trên On-Demand Instances.", "Chạy được, nhưng đắt hơn Spot nhiều."],
      ["Keep a fleet of Reserved Instances running all week.", "Giữ một đội Reserved Instances chạy cả tuần.", "Trả tiền cả tuần dù việc chỉ có từng lúc."],
    ],
    keys: [["about 3 hours", "quá lâu → loại Lambda"], ["can be restarted if it stops", "chạy lại được → Spot"]],
  },
  {
    id: "12c", w: 12, d: 3,
    lines: [
      ["A small team has a web application written in Python.", "Một nhóm nhỏ có ứng dụng web viết bằng Python."],
      ["The team wants to upload the code and let AWS handle the servers, load balancing, and scaling.", "Nhóm muốn chỉ đưa code lên, còn máy chủ, chia tải và co giãn để AWS lo."],
      ["The team still wants to be able to change the settings of the EC2 instances.", "Nhóm vẫn muốn chỉnh được cấu hình của các máy EC2."],
    ],
    ask: ["Which service will meet these requirements?", "Dịch vụ nào đáp ứng những yêu cầu này?"],
    right: [["AWS Elastic Beanstalk", "AWS Elastic Beanstalk", "Đưa code lên là có đủ hệ thống, mà vẫn chỉnh được các máy bên dưới."]],
    wrong: [
      ["AWS CloudFormation", "AWS CloudFormation", "Phải tự khai báo từng tài nguyên trong template."],
      ["Amazon ECR", "Amazon ECR", "Chỉ là kho chứa image của container."],
      ["AWS Lambda", "AWS Lambda", "Không có máy EC2 nào để chỉnh."],
    ],
    keys: [["upload the code", "chỉ đưa code lên → Elastic Beanstalk"], ["change the settings of the EC2 instances", "→ loại Lambda"]],
  },
  {
    id: "12d", w: 12, d: 1,
    lines: [
      ["A company runs two services on the same Amazon ECS cluster.", "Một công ty chạy hai dịch vụ trên cùng một cụm Amazon ECS."],
      ["The first service needs access to an S3 bucket, and the second service must not have this access.", "Dịch vụ thứ nhất cần vào một S3 bucket, dịch vụ thứ hai thì không được."],
    ],
    ask: ["Which solution is the MOST secure?", "Giải pháp nào an toàn nhất?"],
    right: [["Create a separate IAM task role for each service and give S3 access only to the first role.", "Tạo IAM task role riêng cho từng dịch vụ và chỉ cho role thứ nhất vào S3.", "Quyền đi theo từng task, chung máy vẫn không dùng ké được."]],
    wrong: [
      ["Add the S3 permissions to the IAM role that is attached to all EC2 instances of the ECS cluster.", "Thêm quyền S3 vào IAM role gắn cho mọi máy EC2 của cụm ECS.", "Container nào trên máy cũng dùng được quyền này."],
      ["Store access keys in the container image of the first service.", "Để access key trong container image của dịch vụ thứ nhất.", "Ai lấy được image là có khoá dùng lâu dài."],
      ["Make the bucket public and do not tell the second team its name.", "Để bucket công khai và không cho nhóm thứ hai biết tên.", "Công khai là ai cũng đọc được."],
    ],
    keys: [["on the same Amazon ECS cluster", "chung cụm nhưng khác quyền → task role"], ["must not have this access", "quyền phải tách theo từng dịch vụ"]],
  },

  /* Tuần 13: Route 53, CloudFront, bảo vệ web */
  {
    id: "13a", w: 13, d: 1,
    lines: [
      ["A company delivers a website from an Amazon S3 bucket through Amazon CloudFront.", "Một công ty đưa website từ S3 bucket tới người dùng qua Amazon CloudFront."],
      ["Users must not be able to open the files directly from the S3 bucket.", "Người dùng không được mở file thẳng từ S3 bucket."],
    ],
    ask: ["What should a solutions architect do to meet this requirement?", "Nên làm gì để đáp ứng yêu cầu này?"],
    right: [["Configure origin access control (OAC) and allow only the distribution in the bucket policy.", "Cấu hình origin access control (OAC) và chỉ cho distribution này trong bucket policy.", "Bucket vẫn riêng tư, chỉ CloudFront lấy được file."]],
    wrong: [
      ["Make the bucket public, keep its name secret, and use only the CloudFront URL on the website.", "Để bucket công khai, giữ kín tên bucket và chỉ dùng địa chỉ CloudFront trên website.", "Ai biết địa chỉ bucket là vào thẳng được."],
      ["Create a security group for the S3 bucket.", "Tạo security group cho S3 bucket.", "S3 bucket không gắn được security group."],
      ["Enable S3 Transfer Acceleration.", "Bật S3 Transfer Acceleration.", "Để truyền file nhanh hơn, không chặn ai."],
    ],
    keys: [["directly from the S3 bucket", "chỉ cho đi qua CloudFront → origin access control"]],
  },
  {
    id: "13b", w: 13, d: 3,
    lines: [
      ["A company runs a multiplayer game in two AWS Regions.", "Một công ty chạy game nhiều người chơi ở hai AWS Region."],
      ["The game uses UDP, and players around the world experience high latency.", "Game dùng UDP, người chơi khắp thế giới bị trễ cao."],
      ["The company needs static IP addresses for the game.", "Công ty cần địa chỉ IP tĩnh cho game."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Create an AWS Global Accelerator with endpoints in both Regions.", "Tạo AWS Global Accelerator có endpoint ở cả hai Region.", "Người chơi vào mạng riêng của AWS ở điểm gần nhất, có sẵn IP tĩnh và nhận cả UDP."]],
    wrong: [
      ["Create an Amazon CloudFront distribution with the game servers as the origin.", "Tạo Amazon CloudFront distribution, lấy máy chủ game làm origin.", "CloudFront dành cho HTTP, không chuyển traffic UDP của game."],
      ["Use only Amazon Route 53 latency routing.", "Chỉ dùng latency routing của Amazon Route 53.", "Chọn được Region gần, nhưng không có IP tĩnh và vẫn đi qua internet."],
      ["Create an Application Load Balancer in each Region.", "Tạo Application Load Balancer ở từng Region.", "ALB chỉ nhận HTTP, HTTPS."],
    ],
    keys: [["uses UDP", "→ loại CloudFront và ALB"], ["static IP addresses", "→ Global Accelerator"]],
  },
  {
    id: "13c", w: 13, d: 2,
    lines: [
      ["A company runs its main website in one AWS Region.", "Một công ty chạy website chính ở một AWS Region."],
      ["A simple backup website is hosted in Amazon S3.", "Một trang dự phòng đơn giản nằm trong Amazon S3."],
      ["Users must reach the backup website automatically when the main website is down.", "Khi trang chính ngừng, người dùng phải tự được đưa sang trang dự phòng."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Create Amazon Route 53 failover records with a health check on the main website.", "Tạo failover record trong Amazon Route 53, có health check cho trang chính.", "Health check báo trang chính hỏng là Route 53 trả địa chỉ của trang dự phòng."]],
    wrong: [
      ["Create Route 53 weighted records with 50% for each website.", "Tạo weighted record, mỗi trang 50%.", "Lúc nào cũng có nửa số người vào trang dự phòng."],
      ["Create Route 53 geolocation records that send each country to one of the two websites.", "Tạo geolocation record đưa mỗi nước tới một trong hai trang.", "Chia theo nước của người dùng, không theo trang nào còn sống."],
      ["Change the DNS record by hand when the main website is down.", "Khi trang chính ngừng thì sửa DNS bằng tay.", "Làm tay, phạm chữ automatically."],
    ],
    keys: [["automatically when the main website is down", "chính hỏng thì sang phụ → failover routing"]],
  },
  {
    id: "13d", w: 13, d: 1,
    lines: [
      ["A video company delivers its content through Amazon CloudFront.", "Một công ty video đưa nội dung tới người xem qua Amazon CloudFront."],
      ["The company has the rights to show the videos in only two countries.", "Công ty chỉ có bản quyền chiếu ở hai nước."],
      ["Users in all other countries must be blocked.", "Người dùng ở mọi nước khác phải bị chặn."],
    ],
    ask: ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Configure CloudFront geographic restrictions to allow only the two countries.", "Cấu hình giới hạn theo nước của CloudFront, chỉ cho hai nước đó.", "Tính năng có sẵn, chỉ cần chọn tên nước."]],
    wrong: [
      ["Add deny rules for the IP addresses of all other countries to a network ACL.", "Thêm luật chặn IP của mọi nước khác vào network ACL.", "Quá nhiều dải IP, lại luôn thay đổi."],
      ["Use Route 53 latency routing.", "Dùng latency routing của Route 53.", "Chọn nơi phản hồi nhanh, không chặn ai."],
      ["Create a signed URL for every user in the two countries.", "Tạo signed URL cho từng người dùng ở hai nước.", "Phải tự tìm ra từng người ở nước nào rồi tự phát link."],
    ],
    keys: [["only two countries", "chặn theo nước → geographic restrictions"], ["LEAST operational overhead", "→ dùng tính năng có sẵn"]],
  },

  /* Tuần 14: mã hoá và đăng nhập */
  {
    id: "14a", w: 14, d: 1,
    lines: [
      ["A company encrypts its data in Amazon S3.", "Một công ty mã hoá dữ liệu trong Amazon S3."],
      ["The security team must control who can use the encryption key, rotate the key every year, and see every use of the key.", "Đội bảo mật phải quyết được ai dùng khoá, xoay khoá mỗi năm và xem lại từng lần dùng khoá."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Use server-side encryption with a customer managed key in AWS KMS (SSE-KMS).", "Dùng mã hoá phía máy chủ với customer managed key trong AWS KMS (SSE-KMS).", "Tự đặt quyền dùng khoá, bật xoay khoá, và CloudTrail ghi lại từng lần dùng."]],
    wrong: [
      ["Use server-side encryption with Amazon S3 managed keys (SSE-S3).", "Dùng mã hoá phía máy chủ với khoá do S3 quản lý (SSE-S3).", "S3 tự lo khoá, không đặt quyền và không xem được ai đã dùng."],
      ["Use server-side encryption with customer-provided keys (SSE-C) and store the keys on a server.", "Dùng mã hoá phía máy chủ với khoá khách tự giữ (SSE-C) và cất khoá trên một máy chủ.", "Phải tự giữ khoá, tự xoay và gửi kèm trong từng request."],
      ["Enable versioning on the bucket.", "Bật versioning cho bucket.", "Để giữ bản cũ của file, không phải mã hoá."],
    ],
    keys: [["control who can use the encryption key", "tự quản quyền dùng khoá → customer managed key"], ["see every use of the key", "KMS ghi vào CloudTrail"]],
  },
  {
    id: "14b", w: 14, d: 1,
    lines: [
      ["A startup builds a mobile app for customers.", "Một công ty khởi nghiệp làm app di động cho khách hàng."],
      ["Customers must be able to sign up, sign in with Google, and reset their passwords.", "Khách phải đăng ký được, đăng nhập bằng Google được và đặt lại mật khẩu được."],
      ["The team does not want to build its own login system.", "Nhóm không muốn tự làm hệ thống đăng nhập."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Amazon Cognito user pools", "Amazon Cognito user pools", "Có sẵn đăng ký, đăng nhập bằng mạng xã hội và quên mật khẩu."]],
    wrong: [
      ["IAM users", "IAM user", "Dành cho người làm việc với tài khoản AWS, không dành cho khách hàng."],
      ["AWS IAM Identity Center", "AWS IAM Identity Center", "Dành cho nhân viên công ty vào nhiều tài khoản AWS."],
      ["AWS Directory Service", "AWS Directory Service", "Microsoft Active Directory cho hệ thống nội bộ."],
    ],
    keys: [["sign up, sign in with Google", "khách hàng của ứng dụng → Cognito"]],
  },
  {
    id: "14c", w: 14, d: 1,
    lines: [
      ["A website runs behind an Application Load Balancer.", "Một website chạy sau Application Load Balancer."],
      ["The company must encrypt the traffic between users and the load balancer.", "Công ty phải mã hoá traffic giữa người dùng và load balancer."],
      ["The certificate must renew automatically.", "Chứng chỉ phải tự gia hạn."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Request a public certificate from AWS Certificate Manager (ACM) and attach it to an HTTPS listener.", "Xin chứng chỉ công khai từ AWS Certificate Manager (ACM) và gắn vào HTTPS listener.", "ACM cấp miễn phí và tự gia hạn."]],
    wrong: [
      ["Install a self-signed certificate on each EC2 instance.", "Cài chứng chỉ tự ký trên từng máy EC2.", "Trình duyệt không tin, và hết hạn phải tự thay."],
      ["Create a customer managed key in AWS KMS and attach it to the load balancer.", "Tạo customer managed key trong AWS KMS rồi gắn vào load balancer.", "KMS giữ khoá mã hoá dữ liệu, không phải chứng chỉ web."],
      ["Import a certificate that was bought from another provider into ACM and attach it to an HTTPS listener.", "Nhập vào ACM một chứng chỉ mua của hãng khác rồi gắn vào HTTPS listener.", "Mã hoá được, nhưng ACM không tự gia hạn chứng chỉ nhập từ ngoài."],
    ],
    keys: [["encrypt the traffic between users and the load balancer", "mã hoá đường truyền → HTTPS, cần chứng chỉ"], ["renew automatically", "→ ACM"]],
  },
  {
    id: "14d", w: 14, d: 1,
    lines: [
      ["A company has 30 AWS accounts in AWS Organizations.", "Một công ty có 30 tài khoản AWS trong AWS Organizations."],
      ["Employees already have user names and passwords in Microsoft Active Directory.", "Nhân viên đã có tên và mật khẩu trong Microsoft Active Directory."],
      ["Employees need one login for all AWS accounts.", "Nhân viên cần đăng nhập một lần cho mọi tài khoản AWS."],
    ],
    ask: ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Connect AWS IAM Identity Center to Active Directory and assign permission sets.", "Nối AWS IAM Identity Center với Active Directory rồi gán permission set.", "Nhân viên dùng lại mật khẩu cũ, vào một chỗ là chọn được tài khoản."]],
    wrong: [
      ["Create an IAM user for each employee in each account and use the same password everywhere.", "Tạo IAM user cho từng nhân viên ở từng tài khoản và dùng chung một mật khẩu.", "Mỗi người 30 user, đổi mật khẩu một lần là phải sửa 30 chỗ."],
      ["Create an Amazon Cognito user pool for the employees.", "Tạo Amazon Cognito user pool cho nhân viên.", "Cognito dành cho người dùng của ứng dụng."],
      ["Share the root user password of each account with the employees.", "Đưa mật khẩu root của từng tài khoản cho nhân viên.", "Không bao giờ chia sẻ root."],
    ],
    keys: [["one login for all AWS accounts", "đăng nhập một lần → IAM Identity Center"], ["Microsoft Active Directory", "dùng lại tài khoản có sẵn"]],
  },

  /* Tuần 15: canh gác và theo dõi */
  {
    id: "15a", w: 15, d: 1,
    lines: [
      ["A company stores millions of files in Amazon S3.", "Một công ty lưu hàng triệu file trong Amazon S3."],
      ["The company must find the files that contain personal data, such as passport numbers.", "Công ty phải tìm ra file nào có dữ liệu cá nhân, như số hộ chiếu."],
    ],
    ask: ["Which service will meet this requirement with the LEAST operational overhead?", "Dịch vụ nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Amazon Macie", "Amazon Macie", "Macie đọc nội dung file trong S3 và chỉ ra chỗ có dữ liệu nhạy cảm."]],
    wrong: [
      ["Amazon GuardDuty", "Amazon GuardDuty", "Tìm dấu hiệu tấn công, không tìm dữ liệu cá nhân trong file."],
      ["Amazon Inspector", "Amazon Inspector", "Tìm lỗ hổng phần mềm trên máy và container."],
      ["AWS Config", "AWS Config", "Kiểm tra cấu hình của bucket, không đọc nội dung file."],
    ],
    keys: [["personal data", "dữ liệu cá nhân trong S3 → Macie"]],
  },
  {
    id: "15b", w: 15, d: 1,
    lines: [
      ["A security policy requires encryption on all Amazon EBS volumes.", "Quy định bảo mật bắt mọi ổ Amazon EBS phải mã hoá."],
      ["The company needs to check all volumes continuously and get a list of the volumes that do not follow the policy.", "Công ty cần kiểm tra liên tục mọi ổ và có danh sách những ổ không theo quy định."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Turn on an AWS Config managed rule that checks for encrypted volumes.", "Bật một luật có sẵn của AWS Config để kiểm tra ổ đã mã hoá chưa.", "Config so cấu hình với luật và liệt kê tài nguyên nào sai."]],
    wrong: [
      ["Review the AWS CloudTrail logs every week and write down the volumes that are not encrypted.", "Mỗi tuần xem log của AWS CloudTrail rồi ghi lại các ổ chưa mã hoá.", "Làm tay, mỗi tuần một lần, không phải kiểm tra liên tục."],
      ["Create an Amazon CloudWatch alarm for each volume.", "Tạo cảnh báo CloudWatch cho từng ổ.", "CloudWatch theo dõi chỉ số, không xem ổ có mã hoá không."],
      ["Scan the volumes with Amazon Macie.", "Quét các ổ bằng Amazon Macie.", "Macie tìm dữ liệu nhạy cảm trong S3."],
    ],
    keys: [["do not follow the policy", "cấu hình có đúng luật không → AWS Config"], ["continuously", "kiểm tra liên tục, không làm tay"]],
  },
  {
    id: "15c", w: 15, d: 3,
    lines: [
      ["A company monitors its EC2 instances with Amazon CloudWatch.", "Một công ty theo dõi các máy EC2 bằng Amazon CloudWatch."],
      ["The team can see CPU usage but cannot see memory usage.", "Nhóm xem được mức dùng CPU nhưng không thấy mức dùng RAM."],
    ],
    ask: ["What should a solutions architect do to collect memory usage?", "Nên làm gì để thu được mức dùng RAM?"],
    right: [["Install the CloudWatch agent on the instances.", "Cài CloudWatch agent trên các máy.", "AWS không nhìn vào bên trong hệ điều hành, nên RAM phải do agent gửi lên."]],
    wrong: [
      ["Enable detailed monitoring for the instances.", "Bật detailed monitoring cho các máy.", "Gửi chỉ số dày hơn, mỗi phút một lần, nhưng vẫn không có RAM."],
      ["Enable AWS CloudTrail.", "Bật AWS CloudTrail.", "Ghi lệnh gọi API, không đo RAM."],
      ["Create a CloudWatch dashboard.", "Tạo một CloudWatch dashboard.", "Chỉ vẽ ra những số đã có."],
    ],
    keys: [["cannot see memory usage", "RAM và chỗ trống trên đĩa → phải cài CloudWatch agent"]],
  },
  {
    id: "15d", w: 15, d: 1,
    lines: [
      ["A company is worried that someone may use stolen credentials in its AWS account.", "Một công ty lo có người dùng thông tin đăng nhập bị lộ trong tài khoản AWS."],
      ["The company wants to detect unusual API activity and traffic to known malicious IP addresses.", "Công ty muốn phát hiện các lệnh gọi API bất thường và traffic tới những IP độc hại đã biết."],
      ["The company does not want to install or manage any software.", "Công ty không muốn cài hay quản phần mềm nào."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Enable Amazon GuardDuty.", "Bật Amazon GuardDuty.", "Bật lên là nó tự soi log và báo dấu hiệu bất thường."]],
    wrong: [
      ["Subscribe to AWS Shield Advanced.", "Đăng ký AWS Shield Advanced.", "Chống DDoS, không canh chuyện lộ thông tin đăng nhập."],
      ["Enable Amazon Macie.", "Bật Amazon Macie.", "Tìm dữ liệu nhạy cảm trong S3."],
      ["Install an intrusion detection tool on every EC2 instance.", "Cài công cụ phát hiện xâm nhập trên mọi máy EC2.", "Phải cài và tự quản, đúng thứ đề không muốn."],
    ],
    keys: [["detect unusual API activity", "phát hiện mối đe doạ → GuardDuty"], ["does not want to install", "→ dịch vụ bật lên là chạy"]],
  },
];
