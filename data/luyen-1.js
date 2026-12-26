// Câu luyện tuần 1 đến 5. w: tuần, d: mảng trong đề (1 bảo mật, 2 chịu lỗi, 3 hiệu năng, 4 chi phí).
// Phần còn lại ghi giống câu đọc đề của mỗi buổi: xem README.md
export default [
  /* Tuần 1: tài khoản và IAM */
  {
    id: "1a", w: 1, d: 1,
    lines: [
      ["A company has just created its first AWS account.", "Một công ty vừa tạo tài khoản AWS đầu tiên."],
      ["An administrator signs in with the root user for all daily tasks.", "Người quản trị đăng nhập bằng root user cho mọi việc hằng ngày."],
    ],
    ask: ["Which combination of actions will improve the security of the account? (Choose two.)", "Kết hợp những việc nào giúp tài khoản an toàn hơn? (Chọn hai.)"],
    right: [
      ["Enable multi-factor authentication (MFA) for the root user.", "Bật xác thực nhiều bước (MFA) cho root user.", "Lộ mật khẩu root thì kẻ gian vẫn thiếu mã trên điện thoại."],
      ["Create a separate administrator identity for daily tasks and stop using the root user.", "Tạo một danh tính quản trị riêng cho việc hằng ngày và thôi dùng root user.", "Root làm được mọi thứ, nên chỉ dùng khi bắt buộc."],
    ],
    wrong: [
      ["Create access keys for the root user, store them in a password manager, and use them for daily tasks.", "Tạo access key cho root user, cất trong trình quản lý mật khẩu rồi dùng cho việc hằng ngày.", "AWS khuyên không tạo access key cho root, đã có thì nên xoá."],
      ["Share the root user password with two other administrators.", "Đưa mật khẩu root cho hai quản trị viên khác.", "Dùng chung thì không biết ai đã làm gì."],
      ["Create a billing alarm for the account.", "Tạo cảnh báo chi phí cho tài khoản.", "Nên có, nhưng nó chỉ báo tiền, không chặn được ai đăng nhập."],
    ],
    keys: [["signs in with the root user for all daily tasks", "đây là lỗi: root chỉ dùng khi bắt buộc"], ["Choose two", "phải chọn đủ hai đáp án"]],
  },
  {
    id: "1b", w: 1, d: 1,
    lines: [
      ["An external auditor has a separate AWS account.", "Một kiểm toán viên bên ngoài có tài khoản AWS riêng."],
      ["The auditor must read the configuration of resources in the company's account for two weeks.", "Người này cần xem cấu hình tài nguyên trong tài khoản của công ty trong hai tuần."],
    ],
    ask: ["What is the MOST secure way to give the auditor access?", "Cách nào an toàn nhất để cấp quyền cho kiểm toán viên?"],
    right: [["Create an IAM role with read-only permissions and allow the auditor's account to assume it.", "Tạo IAM role chỉ có quyền đọc và cho tài khoản của kiểm toán viên mượn role đó.", "Kiểm toán viên mượn quyền tạm thời, hết việc thì xoá role, không phải đưa mật khẩu nào."]],
    wrong: [
      ["Create an IAM user with read-only permissions and send its password to the auditor in an encrypted email.", "Tạo IAM user chỉ có quyền đọc rồi gửi mật khẩu cho kiểm toán viên qua email đã mã hoá.", "Vẫn là mật khẩu dùng lâu dài, phải gửi đi và phải nhớ xoá."],
      ["Give the auditor the access keys of an administrator.", "Đưa cho kiểm toán viên access key của một quản trị viên.", "Quyền quá rộng, và là khoá dùng lâu dài."],
      ["Make the resources public for two weeks.", "Để các tài nguyên công khai trong hai tuần.", "Ai cũng xem được, không riêng gì kiểm toán viên."],
    ],
    keys: [["separate AWS account", "tài khoản khác cần quyền → cho mượn IAM role"], ["for two weeks", "chỉ cần tạm thời → đừng tạo user lâu dài"]],
  },
  {
    id: "1c", w: 1, d: 1,
    lines: [
      ["A user belongs to an IAM group that allows all Amazon S3 actions.", "Một user nằm trong IAM group được phép làm mọi thao tác S3."],
      ["A second policy on the user explicitly denies the s3:DeleteObject action.", "Một policy khác gắn vào user này cấm rõ thao tác s3:DeleteObject."],
    ],
    ask: ["What happens when the user tries to delete an object?", "Chuyện gì xảy ra khi user này thử xoá một object?"],
    right: [["The request is denied because an explicit deny always overrides an allow.", "Request bị từ chối vì lệnh cấm ghi rõ luôn thắng lệnh cho phép.", "Có một chữ Deny khớp là cấm, bao nhiêu Allow cũng không gỡ được."]],
    wrong: [
      ["The request is allowed because the group policy allows all actions.", "Request được phép vì policy của group cho mọi thao tác.", "Allow của group không thắng được Deny."],
      ["The request is allowed because the group policy was created first.", "Request được phép vì policy của group được tạo trước.", "Policy tạo trước hay sau không có ý nghĩa gì."],
      ["The request is denied because a user cannot have two policies.", "Request bị từ chối vì một user không được có hai policy.", "Một user gắn được nhiều policy."],
    ],
    keys: [["explicitly denies", "Deny ghi rõ thì luôn thắng Allow"]],
  },
  {
    id: "1d", w: 1, d: 1,
    lines: [
      ["A company has 80 developers who need the same permissions.", "Một công ty có 80 lập trình viên cần quyền giống nhau."],
      ["New developers join every month.", "Tháng nào cũng có người mới."],
    ],
    ask: ["Which solution will manage these permissions with the LEAST operational overhead?", "Giải pháp nào quản lý các quyền này mà tốn ít công vận hành nhất?"],
    right: [["Create an IAM group, attach the policy to the group, and add the developers to it.", "Tạo IAM group, gắn policy vào group rồi thêm các lập trình viên vào.", "Sửa quyền một chỗ là cả nhóm đổi theo, người mới chỉ cần thêm vào nhóm."]],
    wrong: [
      ["Write a script that attaches the policy to the IAM user of each new developer every month.", "Viết script để mỗi tháng gắn policy vào IAM user của từng người mới.", "Đúng quyền, nhưng phải tự viết và chạy script, đổi quyền là phải sửa từng người."],
      ["Let all developers share one IAM user.", "Cho mọi lập trình viên dùng chung một IAM user.", "Không biết ai đã làm gì, lộ một chỗ là lộ hết."],
      ["Attach a service control policy (SCP) to each developer.", "Gắn một SCP cho từng lập trình viên.", "SCP đặt trần cho cả tài khoản, không gắn cho từng người và không cấp quyền."],
    ],
    keys: [["need the same permissions", "nhiều người cùng quyền → một IAM group"], ["LEAST operational overhead", "→ loại cách làm tay từng người"]],
  },

  /* Tuần 2: EC2 và EBS */
  {
    id: "2a", w: 2, d: 3,
    lines: [
      ["A company runs a critical database on an Amazon EC2 instance.", "Một công ty chạy database quan trọng trên một máy EC2."],
      ["The database needs the highest possible durability and consistent, very high IOPS.", "Database cần độ bền cao nhất có thể và IOPS rất cao, ổn định."],
    ],
    ask: ["Which Amazon EBS volume type should a solutions architect choose?", "Nên chọn loại ổ Amazon EBS nào?"],
    right: [["Provisioned IOPS SSD (io2)", "SSD đặt trước IOPS (io2)", "io2 cho đặt trước mức IOPS và giữ đúng mức đó, độ bền cũng cao nhất trong các loại EBS."]],
    wrong: [
      ["General Purpose SSD (gp3)", "SSD đa dụng (gp3)", "Đủ cho hầu hết công việc, nhưng không bền và ổn định bằng io2."],
      ["Throughput Optimized HDD (st1)", "HDD tối ưu thông lượng (st1)", "Hợp với file lớn đọc liền mạch, IOPS thấp."],
      ["Cold HDD (sc1)", "HDD lạnh (sc1)", "Rẻ nhất và chậm nhất, cho dữ liệu ít khi mở."],
    ],
    keys: [["critical database", "database thì cần ổ SSD"], ["consistent, very high IOPS", "→ io2"]],
  },
  {
    id: "2b", w: 2, d: 3,
    lines: [
      ["An Auto Scaling group launches EC2 instances that install software when they start.", "Một Auto Scaling group tạo các máy EC2, máy nào bật lên cũng phải cài phần mềm."],
      ["The installation takes 20 minutes, so new instances are ready too late.", "Cài mất 20 phút nên máy mới sẵn sàng quá trễ."],
    ],
    ask: ["What should a solutions architect do to make new instances ready faster?", "Nên làm gì để máy mới sẵn sàng nhanh hơn?"],
    right: [["Create a custom AMI with the software already installed and use it in the launch template.", "Tạo AMI riêng đã cài sẵn phần mềm rồi dùng trong launch template.", "Phần mềm nằm sẵn trong AMI, máy bật lên là dùng được."]],
    wrong: [
      ["Increase the health check grace period of the Auto Scaling group so that it is longer than 20 minutes.", "Tăng thời gian chờ trước khi kiểm tra sức khoẻ của Auto Scaling group lên hơn 20 phút.", "Chỉ hoãn việc kiểm tra, máy vẫn chậm y như cũ."],
      ["Launch the instances in a spread placement group.", "Tạo máy trong một spread placement group.", "Chỉ rải máy ra các phần cứng khác nhau."],
      ["Create a snapshot of the instances every night.", "Mỗi đêm tạo snapshot của các máy.", "Snapshot để sao lưu, máy mới vẫn phải cài lại từ đầu."],
    ],
    keys: [["install software when they start", "việc lặp lại mỗi lần bật máy → làm sẵn trong AMI"]],
  },
  {
    id: "2c", w: 2, d: 2,
    lines: [
      ["An EC2 instance stores data on an Amazon EBS volume that exists in one Availability Zone.", "Một máy EC2 lưu dữ liệu trên một ổ EBS nằm ở một Availability Zone."],
      ["The company must move the data to an instance in a different Availability Zone.", "Công ty phải chuyển dữ liệu sang một máy ở Availability Zone khác."],
    ],
    ask: ["What should a solutions architect do to meet this requirement?", "Nên làm gì để đáp ứng yêu cầu này?"],
    right: [["Create a snapshot of the volume, and create a new volume from it in the other Availability Zone.", "Tạo snapshot của ổ, rồi từ đó tạo ổ mới ở Availability Zone kia.", "Ổ này chỉ nằm trong một AZ, còn snapshot dùng được ở mọi AZ trong Region."]],
    wrong: [
      ["Stop the instance, detach the volume, and attach it to the instance in the other Availability Zone.", "Tắt máy, tháo ổ ra rồi gắn vào máy ở Availability Zone kia.", "Ổ nằm ở AZ nào chỉ gắn được vào máy ở AZ đó."],
      ["Change the Availability Zone setting of the volume.", "Đổi cài đặt Availability Zone của ổ.", "Không có cài đặt này. Ổ tạo ở AZ nào thì nằm mãi ở AZ đó."],
      ["Move the volume with a VPC peering connection.", "Chuyển ổ qua kết nối VPC peering.", "Peering nối mạng giữa hai VPC, không chuyển ổ đĩa."],
    ],
    keys: [["different Availability Zone", "muốn mang ổ sang AZ khác → đi qua snapshot"]],
  },
  {
    id: "2d", w: 2, d: 3,
    lines: [
      ["A research team runs a simulation on 20 EC2 instances.", "Một nhóm nghiên cứu chạy mô phỏng trên 20 máy EC2."],
      ["The instances exchange data constantly and need the lowest possible network latency between them.", "Các máy trao đổi dữ liệu liên tục và cần độ trễ mạng giữa chúng thấp nhất có thể."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Launch the instances in a cluster placement group in one Availability Zone.", "Tạo các máy trong một cluster placement group ở một Availability Zone.", "Các máy nằm sát nhau nên nói chuyện với nhau nhanh nhất."]],
    wrong: [
      ["Launch the instances in a spread placement group.", "Tạo các máy trong một spread placement group.", "Rải máy ra phần cứng khác nhau cho an toàn, không phải cho nhanh."],
      ["Launch the instances in an Auto Scaling group that spans three Availability Zones.", "Tạo các máy trong Auto Scaling group trải ra ba Availability Zone.", "Sang AZ khác là xa hơn, độ trễ cao hơn."],
      ["Place the instances behind a Network Load Balancer.", "Đặt các máy sau một Network Load Balancer.", "Load balancer chia request từ ngoài vào, không giúp các máy nói chuyện nhanh hơn."],
    ],
    keys: [["lowest possible network latency between them", "máy phải nằm sát nhau → cluster placement group"]],
  },

  /* Tuần 3: load balancer và Auto Scaling */
  {
    id: "3a", w: 3, d: 2,
    lines: [
      ["An Auto Scaling group runs web servers behind an Application Load Balancer.", "Một Auto Scaling group chạy các web server sau Application Load Balancer."],
      ["Sometimes the web application crashes, but the EC2 instance keeps running.", "Đôi khi ứng dụng web bị sập nhưng máy EC2 vẫn chạy."],
      ["The Auto Scaling group does not replace these instances.", "Auto Scaling group không thay các máy này."],
    ],
    ask: ["What should a solutions architect do to solve this problem?", "Nên làm gì để xử lý vấn đề này?"],
    right: [["Configure the Auto Scaling group to use the load balancer health checks.", "Cho Auto Scaling group dùng health check của load balancer.", "Mặc định nhóm chỉ xem máy còn chạy không. Dùng health check của load balancer thì ứng dụng chết là máy bị thay."]],
    wrong: [
      ["Increase the minimum size of the Auto Scaling group.", "Tăng số máy tối thiểu của nhóm.", "Thêm máy thì máy hỏng vẫn nằm đó."],
      ["Turn on scale-in protection for the instances.", "Bật bảo vệ để máy không bị bớt đi.", "Giữ máy hỏng lại, ngược với điều cần."],
      ["Create a CloudWatch alarm that sends an email when CPU usage is high.", "Tạo cảnh báo gửi email khi CPU cao.", "Chỉ báo tin, không thay máy. Ứng dụng chết thì CPU thường còn thấp."],
    ],
    keys: [["the EC2 instance keeps running", "máy sống mà ứng dụng chết → phải kiểm tra tới tận ứng dụng"], ["does not replace these instances", "nhóm chưa biết ứng dụng đã hỏng"]],
  },
  {
    id: "3b", w: 3, d: 3,
    lines: [
      ["A company runs a trading application that uses TCP on a custom port.", "Một công ty chạy ứng dụng giao dịch dùng TCP trên một cổng riêng."],
      ["The application must handle millions of requests per second with very low latency.", "Ứng dụng phải nhận hàng triệu request mỗi giây với độ trễ rất thấp."],
      ["Partners need static IP addresses to add to their firewalls.", "Đối tác cần địa chỉ IP tĩnh để khai trong tường lửa của họ."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Use a Network Load Balancer with an Elastic IP address in each Availability Zone.", "Dùng Network Load Balancer với một Elastic IP ở mỗi Availability Zone.", "NLB nhận TCP ở cổng bất kỳ, rất nhanh và gắn được IP tĩnh."]],
    wrong: [
      ["Use an Application Load Balancer and give the partners the IP addresses of its network interfaces.", "Dùng Application Load Balancer và đưa cho đối tác địa chỉ IP trên các card mạng của nó.", "ALB chỉ nhận HTTP, HTTPS, và địa chỉ IP của nó có thể đổi."],
      ["Use a Gateway Load Balancer.", "Dùng Gateway Load Balancer.", "Loại này để đưa traffic qua dàn thiết bị bảo mật."],
      ["Use Amazon CloudFront in front of the instances.", "Đặt Amazon CloudFront trước các máy.", "CloudFront dành cho HTTP, không nhận TCP ở cổng riêng."],
    ],
    keys: [["TCP on a custom port", "không phải HTTP → NLB"], ["static IP addresses", "NLB gắn được Elastic IP"]],
  },
  {
    id: "3c", w: 3, d: 3,
    lines: [
      ["The load on a web application changes during the day without a clear pattern.", "Tải của một ứng dụng web thay đổi trong ngày, không theo quy luật rõ ràng."],
      ["The company wants to keep the average CPU utilization of its Auto Scaling group near 50%.", "Công ty muốn giữ mức dùng CPU trung bình của Auto Scaling group quanh 50%."],
    ],
    ask: ["Which solution will meet these requirements with the LEAST operational overhead?", "Giải pháp nào đáp ứng yêu cầu mà tốn ít công vận hành nhất?"],
    right: [["Create a target tracking scaling policy with a target of 50% average CPU utilization.", "Tạo target tracking policy với mức CPU trung bình là 50%.", "Chỉ cần đặt một mức, AWS tự tính thêm hay bớt bao nhiêu máy."]],
    wrong: [
      ["Create scheduled actions for each hour of the day.", "Đặt lịch co giãn cho từng giờ trong ngày.", "Tải không theo giờ giấc nên đặt lịch không khớp."],
      ["Create a CloudWatch alarm that asks an administrator to add or remove instances when CPU usage changes.", "Tạo cảnh báo CloudWatch để nhắc quản trị viên thêm hoặc bớt máy khi CPU thay đổi.", "Làm tay, vừa chậm vừa tốn công."],
      ["Set the minimum, desired, and maximum capacity to the same number.", "Đặt số máy tối thiểu, mong muốn và tối đa bằng nhau.", "Ba số bằng nhau thì nhóm không co giãn nữa."],
    ],
    keys: [["without a clear pattern", "không đoán được giờ → loại scheduled scaling"], ["near 50%", "giữ quanh một mức → target tracking"]],
  },
  {
    id: "3d", w: 3, d: 1,
    lines: [
      ["A company must inspect all traffic that enters its VPC.", "Một công ty phải soi mọi traffic đi vào VPC."],
      ["The inspection must use firewall appliances from a third-party vendor.", "Việc soi phải dùng thiết bị tường lửa của một hãng thứ ba."],
      ["The number of appliances must grow with the traffic.", "Số thiết bị phải tăng theo lượng traffic."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Deploy the appliances behind a Gateway Load Balancer and route the traffic through it.", "Đặt các thiết bị sau Gateway Load Balancer và dẫn traffic đi qua đó.", "GWLB sinh ra để chia traffic cho dàn tường lửa của hãng khác."]],
    wrong: [
      ["Register the appliances with an Application Load Balancer.", "Đăng ký các thiết bị vào Application Load Balancer.", "ALB chỉ hiểu HTTP, không đưa mọi loại traffic qua tường lửa được."],
      ["Use security groups to inspect the content of the traffic.", "Dùng security group để soi nội dung traffic.", "Security group chỉ cho phép theo cổng và IP, không soi nội dung."],
      ["Use AWS Shield Standard.", "Dùng AWS Shield Standard.", "Chống DDoS cơ bản, không dùng được tường lửa của hãng khác."],
    ],
    keys: [["firewall appliances from a third-party vendor", "→ Gateway Load Balancer"], ["all traffic", "không riêng gì HTTP"]],
  },

  /* Tuần 4: VPC */
  {
    id: "4a", w: 4, d: 1,
    lines: [
      ["A web application in a public subnet receives attacks from one IP address.", "Một ứng dụng web ở public subnet bị tấn công từ một địa chỉ IP."],
      ["The company must block this IP address from the whole subnet.", "Công ty phải chặn địa chỉ IP này khỏi cả subnet."],
    ],
    ask: ["What should a solutions architect do to meet this requirement?", "Nên làm gì để đáp ứng yêu cầu này?"],
    right: [["Add an inbound deny rule for the IP address to the network ACL of the subnet.", "Thêm luật chặn chiều vào cho IP này trong network ACL của subnet.", "Network ACL có luật chặn và áp cho cả subnet."]],
    wrong: [
      ["Add an inbound deny rule for the IP address to the security group of the web servers.", "Thêm luật chặn chiều vào cho IP này trong security group của web server.", "Security group chỉ có luật cho phép, không có luật chặn."],
      ["Remove the route to the internet gateway from the route table.", "Bỏ đường đi tới internet gateway trong route table.", "Chặn luôn mọi người dùng, không riêng kẻ tấn công."],
      ["Create a NAT gateway in the public subnet.", "Tạo NAT gateway trong public subnet.", "NAT gateway để máy riêng tư đi ra ngoài, không chặn ai đi vào."],
    ],
    keys: [["block this IP address", "chặn đích danh một IP → network ACL"], ["the whole subnet", "network ACL gắn vào cả subnet"]],
  },
  {
    id: "4b", w: 4, d: 3,
    lines: [
      ["A company launches an EC2 web server in a new subnet.", "Một công ty tạo web server EC2 trong một subnet mới."],
      ["The server has a public IP address, and its security group and network ACL allow HTTP.", "Máy có IP công khai, security group và network ACL đều cho HTTP."],
      ["However, users on the internet cannot reach the server.", "Tuy nhiên, người dùng trên internet không vào được máy này."],
    ],
    ask: ["What is the MOST likely cause?", "Nguyên nhân dễ xảy ra nhất là gì?"],
    right: [["The route table of the subnet has no route to an internet gateway.", "Route table của subnet không có đường tới internet gateway.", "Có IP công khai mà thiếu đường ra internet gateway thì subnet đó vẫn là private."]],
    wrong: [
      ["The subnet has no NAT gateway, so the server cannot send responses to the users.", "Subnet không có NAT gateway nên máy không gửi được câu trả lời cho người dùng.", "Máy có IP công khai thì đi qua internet gateway, không cần NAT gateway."],
      ["The VPC has no gateway endpoint for Amazon S3.", "VPC không có gateway endpoint cho Amazon S3.", "Endpoint này chỉ phục vụ việc gọi S3."],
      ["The instance has no IAM role.", "Máy không có IAM role.", "IAM role để máy gọi dịch vụ AWS, không liên quan tới người vào web."],
    ],
    keys: [["security group and network ACL allow HTTP", "hai chỗ này đúng rồi, còn lại là route table"], ["cannot reach the server", "thiếu đường đi"]],
  },
  {
    id: "4c", w: 4, d: 1,
    lines: [
      ["EC2 instances in a VPC use IPv6 addresses.", "Các máy EC2 trong một VPC dùng địa chỉ IPv6."],
      ["The instances must download updates from the internet, but the internet must not be able to start connections to them.", "Các máy phải tải được bản cập nhật từ internet, nhưng bên ngoài không được mở kết nối tới chúng."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Create an egress-only internet gateway and add a route for IPv6 traffic.", "Tạo egress-only internet gateway và thêm đường đi cho traffic IPv6.", "Cổng này chỉ cho IPv6 đi ra, bên ngoài không mở kết nối vào được."]],
    wrong: [
      ["Create an internet gateway and add a route for IPv6 traffic.", "Tạo internet gateway và thêm đường đi cho traffic IPv6.", "Mở cả hai chiều, bên ngoài cũng tìm vào được."],
      ["Create a gateway VPC endpoint.", "Tạo gateway VPC endpoint.", "Chỉ để gọi S3 và DynamoDB."],
      ["Create a VPC peering connection.", "Tạo kết nối VPC peering.", "Nối hai VPC với nhau, không ra internet."],
    ],
    keys: [["IPv6", "chỉ đi ra với IPv6 → egress-only internet gateway"], ["must not be able to start connections", "một chiều: chỉ từ trong ra"]],
  },
  {
    id: "4d", w: 4, d: 1,
    lines: [
      ["A company adds a custom network ACL to a subnet with web servers.", "Một công ty gắn network ACL tự tạo vào subnet chứa web server."],
      ["The network ACL allows inbound HTTPS traffic on port 443 and has no other allow rules.", "Network ACL cho HTTPS đi vào ở cổng 443 và không có luật cho phép nào khác."],
      ["Users cannot load the website.", "Người dùng không mở được website."],
    ],
    ask: ["What should a solutions architect do to solve this problem?", "Nên làm gì để xử lý vấn đề này?"],
    right: [["Add an outbound rule to the network ACL that allows the ephemeral ports 1024-65535.", "Thêm luật chiều ra trong network ACL, cho phép các cổng tạm 1024-65535.", "Network ACL không nhớ kết nối, nên phải mở cả chiều trả lời đi ra."]],
    wrong: [
      ["Add an outbound rule to the security group of the web servers that allows the ephemeral ports 1024-65535.", "Thêm luật chiều ra vào security group của web server, cho phép các cổng tạm 1024-65535.", "Security group tự cho câu trả lời đi ra, không cần thêm luật."],
      ["Add an inbound rule for port 22 to the network ACL.", "Thêm luật chiều vào cổng 22 trong network ACL.", "Cổng 22 để SSH, không liên quan tới website."],
      ["Attach a second security group to the web servers.", "Gắn thêm security group thứ hai cho web server.", "Lỗi nằm ở network ACL, thêm security group không đổi được gì."],
    ],
    keys: [["custom network ACL", "network ACL là stateless: phải mở cả chiều vào lẫn chiều ra"], ["no other allow rules", "chiều ra đang bị chặn hết"]],
  },

  /* Tuần 5: nối mạng riêng */
  {
    id: "5a", w: 5, d: 3,
    lines: [
      ["A company has 40 VPCs and one on-premises data center.", "Một công ty có 40 VPC và một trung tâm dữ liệu tại chỗ."],
      ["All VPCs must communicate with each other and with the data center.", "Mọi VPC phải nói chuyện được với nhau và với trung tâm dữ liệu."],
      ["The network team wants to manage the connections in one place.", "Nhóm mạng muốn quản lý các kết nối ở một chỗ."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Attach the VPCs and the data center connection to an AWS Transit Gateway.", "Nối các VPC và đường tới trung tâm dữ liệu vào một AWS Transit Gateway.", "Mỗi bên chỉ cần một đường tới trạm trung tâm."]],
    wrong: [
      ["Create VPC peering connections between all VPCs.", "Tạo VPC peering giữa mọi VPC.", "40 VPC cần tới 780 đường nối, và peering không nối được trung tâm dữ liệu."],
      ["Create an interface VPC endpoint in each VPC.", "Tạo interface endpoint trong từng VPC.", "Endpoint chỉ mở từng dịch vụ, không nối cả mạng."],
      ["Create an internet gateway in each VPC and use public IP addresses.", "Tạo internet gateway trong từng VPC và dùng IP công khai.", "Traffic nội bộ phải đi ra internet, vừa hở vừa khó quản."],
    ],
    keys: [["40 VPCs", "nhiều VPC → Transit Gateway"], ["in one place", "một trạm trung tâm"]],
  },
  {
    id: "5b", w: 5, d: 2,
    lines: [
      ["A company connects its data center to AWS with one AWS Direct Connect connection.", "Một công ty nối trung tâm dữ liệu với AWS bằng một đường Direct Connect."],
      ["The company needs a backup connection that is encrypted and costs as little as possible.", "Công ty cần một đường dự phòng có mã hoá và rẻ nhất có thể."],
      ["Slower performance during an outage is acceptable.", "Lúc có sự cố mà chậm hơn thì chấp nhận được."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Create an AWS Site-to-Site VPN connection as the backup.", "Tạo kết nối AWS Site-to-Site VPN làm đường dự phòng.", "Đi qua internet nên rẻ, dựng nhanh và có sẵn mã hoá."]],
    wrong: [
      ["Order a second Direct Connect connection.", "Đặt thêm một đường Direct Connect.", "Dự phòng tốt nhưng đắt, và tự nó không mã hoá."],
      ["Create a VPC peering connection to the data center.", "Tạo VPC peering tới trung tâm dữ liệu.", "Peering chỉ nối VPC với VPC."],
      ["Install AWS Client VPN on the data center routers.", "Cài AWS Client VPN trên router của trung tâm dữ liệu.", "Client VPN dành cho từng người dùng, không nối cả mạng."],
    ],
    keys: [["costs as little as possible", "→ loại đường Direct Connect thứ hai"], ["Slower performance during an outage is acceptable", "chấp nhận chậm → VPN qua internet là đủ"]],
  },
  {
    id: "5c", w: 5, d: 1,
    lines: [
      ["A software company runs a payment service in its VPC.", "Một công ty phần mềm chạy dịch vụ thanh toán trong VPC của mình."],
      ["Customers must use the service privately from their own VPCs.", "Khách hàng phải dùng dịch vụ này qua đường riêng, từ VPC của họ."],
      ["Some customer VPCs have the same IP address range as the company's VPC.", "Một số VPC của khách trùng dải IP với VPC của công ty."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Publish the service with AWS PrivateLink behind a Network Load Balancer.", "Đưa dịch vụ ra bằng AWS PrivateLink, đứng sau một Network Load Balancer.", "Khách tạo endpoint trong VPC của họ, trùng dải IP cũng không sao."]],
    wrong: [
      ["Create a VPC peering connection with each customer.", "Tạo VPC peering với từng khách hàng.", "Trùng dải IP thì không peering được, lại mở cả mạng cho khách."],
      ["Attach all customer VPCs to a transit gateway.", "Nối mọi VPC của khách vào một transit gateway.", "Trùng dải IP thì không dẫn đường được."],
      ["Make the service public and allow only the IP addresses of the customers in the security group.", "Để dịch vụ công khai và chỉ cho IP của khách trong security group.", "Traffic vẫn đi qua internet, phạm chữ privately."],
    ],
    keys: [["privately", "không đi qua internet"], ["the same IP address range", "trùng dải IP → loại peering và Transit Gateway"]],
  },
  {
    id: "5d", w: 5, d: 1,
    lines: [
      ["An application in a private subnet must read passwords from AWS Secrets Manager.", "Một ứng dụng ở private subnet phải đọc mật khẩu từ AWS Secrets Manager."],
      ["The subnet has no route to the internet, and the security team does not want to add one.", "Subnet này không có đường ra internet, và đội bảo mật không muốn thêm."],
    ],
    ask: ["Which solution will meet these requirements?", "Giải pháp nào đáp ứng những yêu cầu này?"],
    right: [["Create an interface VPC endpoint for Secrets Manager.", "Tạo interface VPC endpoint cho Secrets Manager.", "Endpoint cho dịch vụ một địa chỉ IP riêng ngay trong VPC."]],
    wrong: [
      ["Create a gateway VPC endpoint for Secrets Manager.", "Tạo gateway VPC endpoint cho Secrets Manager.", "Gateway endpoint chỉ có cho S3 và DynamoDB."],
      ["Create a NAT gateway in a public subnet.", "Tạo NAT gateway trong public subnet.", "NAT gateway là đường ra internet, đúng thứ đội bảo mật không muốn."],
      ["Copy the passwords into the application code.", "Chép mật khẩu vào code của ứng dụng.", "Ai đọc được code là có mật khẩu."],
    ],
    keys: [["no route to the internet", "gọi dịch vụ AWS mà không ra internet → VPC endpoint"], ["AWS Secrets Manager", "không phải S3, DynamoDB → interface endpoint"]],
  },
];
