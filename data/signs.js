// Danh mục tra cứu Biển báo giao thông đường bộ (QCVN 41:2019/BGTVT - Hình ảnh chuẩn thật)
window.TRAFFIC_SIGNS = [
  {
    "code": "P.101",
    "name": "Đường cấm",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_101.png",
    "description": "Báo đường cấm tất cả các loại phương tiện (cơ giới và thô sơ) đi lại cả hai hướng, trừ các xe được ưu tiên theo quy định.",
    "tips": "Biển viền đỏ nền trắng trơn: Cấm mọi phương tiện cơ giới & thô sơ đi vào (trừ xe ưu tiên)."
  },
  {
    "code": "P.102",
    "name": "Cấm đi ngược chiều",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_102.png",
    "description": "Báo đường cấm tất cả các loại xe (cơ giới và thô sơ) đi vào theo chiều đặt biển, trừ các xe được ưu tiên theo quy định.",
    "tips": "Hình tròn đỏ có gạch ngang trắng ở giữa: Cấm tuyệt đối đi ngược chiều."
  },
  {
    "code": "P.103a",
    "name": "Cấm xe ô tô",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_103a.png",
    "description": "Báo đường cấm tất cả các loại xe cơ giới kể cả mô tô 3 bánh có thùng đi qua, trừ mô tô hai bánh, xe gắn máy và các xe được ưu tiên.",
    "tips": "Cấm xe con thì cấm cả xe tải, máy kéo, rơ-moóc; KHÔNG cấm mô tô 2 bánh và xe gắn máy."
  },
  {
    "code": "P.103b",
    "name": "Cấm ô tô rẽ phải",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_103b.png",
    "description": "Báo đường cấm các loại xe cơ giới kể cả mô tô 3 bánh có thùng rẽ phải, trừ mô tô hai bánh, xe gắn máy và xe ưu tiên.",
    "tips": "Chỉ cấm ô tô rẽ phải, xe máy 2 bánh vẫn được rẽ phải."
  },
  {
    "code": "P.103c",
    "name": "Cấm ô tô rẽ trái",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_103c.png",
    "description": "Báo đường cấm các loại xe cơ giới kể cả mô tô 3 bánh có thùng rẽ trái, trừ mô tô hai bánh, xe gắn máy và xe ưu tiên.",
    "tips": "Cấm ô tô rẽ trái nhưng ĐƯỢC PHÉP quay đầu xe (theo QCVN 41:2019)."
  },
  {
    "code": "P.104",
    "name": "Cấm xe mô tô",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_104.png",
    "description": "Báo đường cấm tất cả các loại xe mô tô đi qua, trừ các xe mô tô được ưu tiên. Biển không có giá trị cấm xe gắn máy (dưới 50cm3).",
    "tips": "Cấm xe mô tô (trên 50cm3) thì KHÔNG cấm xe gắn máy (dưới 50cm3)."
  },
  {
    "code": "P.105",
    "name": "Cấm ô tô và mô tô",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_105.png",
    "description": "Báo đường cấm tất cả các loại xe cơ giới và xe mô tô đi qua trừ xe gắn máy và các xe được ưu tiên theo quy định.",
    "tips": "Hình cả ô tô con và mô tô: Cấm cả ô tô lẫn mô tô đi vào."
  },
  {
    "code": "P.106a",
    "name": "Cấm xe ô tô tải",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_106a.png",
    "description": "Báo đường cấm các loại xe ô tô tải trừ các xe ưu tiên. Biển này cấm cả máy kéo và xe máy chuyên dùng.",
    "tips": "Cấm xe tải thì KHÔNG cấm xe con, nhưng cấm máy kéo và rơ moóc."
  },
  {
    "code": "P.106b",
    "name": "Cấm xe ô tô tải có trọng tải cụ thể",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_106b.png",
    "description": "Cấm các loại xe ô tô tải có khối lượng chuyên chở lớn hơn giá trị chữ số ghi trên biển (ví dụ: 2,5 tấn).",
    "tips": "Có số tấn ghi trên thùng xe: Xe tải chở hàng vượt quá số tấn đó thì bị cấm."
  },
  {
    "code": "P.107",
    "name": "Cấm ô tô khách và ô tô tải",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_107.png",
    "description": "Báo đường cấm xe ô tô chở khách và các loại xe ô tô tải kể cả các loại máy kéo và xe máy chuyên dùng.",
    "tips": "Cấm cả xe khách lẫn xe tải, nhưng ô tô con vẫn được đi vào."
  },
  {
    "code": "P.108",
    "name": "Cấm xe kéo rơ-moóc",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_108.png",
    "description": "Báo đường cấm các loại xe cơ giới kéo theo rơ-moóc kể cả mô tô, máy kéo, ô tô khách kéo theo rơ-moóc.",
    "tips": "Cấm rơ moóc thì KHÔNG cấm xe con và xe tải không kéo moóc."
  },
  {
    "code": "P.112",
    "name": "Cấm người đi bộ",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_112.png",
    "description": "Báo đường cấm người đi bộ qua lại (thường đặt ở đầu đường cao tốc hoặc cầu vượt xe cơ giới).",
    "tips": "Thấy hình người đi bộ gạch chéo đỏ -> Tuyệt đối cấm người đi bộ."
  },
  {
    "code": "P.115",
    "name": "Hạn chế tải trọng toàn bộ xe",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_115.png",
    "description": "Báo đường cấm các loại xe (cơ giới và thô sơ) kể cả các xe được ưu tiên có tổng trọng lượng (xe + hàng) vượt quá trị số ghi trên biển.",
    "tips": "Ghi số kèm chữ 't' (VD: 10t): Xe có tải trọng toàn bộ vượt quá 10 tấn thì bị cấm."
  },
  {
    "code": "P.117",
    "name": "Hạn chế chiều cao",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_117.png",
    "description": "Báo đường cấm các xe (cơ giới và thô sơ) có chiều cao kể cả xe và hàng hóa vượt quá trị số ghi trên biển (đo từ mặt đường).",
    "tips": "Có 2 mũi tên trên dưới chỉ vào số (VD: 3.5m): Cấm xe có chiều cao vượt quá con số này."
  },
  {
    "code": "P.123a",
    "name": "Cấm rẽ trái",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_123a.png",
    "description": "Báo cấm các loại xe rẽ trái ở nơi đường giao nhau (trừ xe ưu tiên). Biển này ĐƯỢC PHÉP quay đầu xe (theo QCVN 41:2019).",
    "tips": "Theo luật mới QCVN 41:2019, Cấm rẽ trái KHÔNG cấm quay đầu xe!"
  },
  {
    "code": "P.123b",
    "name": "Cấm rẽ phải",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_123b.png",
    "description": "Báo cấm các loại xe rẽ phải ở nơi đường giao nhau (trừ xe ưu tiên).",
    "tips": "Mũi tên rẽ phải gạch chéo đỏ: Cấm rẽ phải."
  },
  {
    "code": "P.124a",
    "name": "Cấm quay đầu xe",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_124a.png",
    "description": "Báo cấm các loại xe quay đầu (theo kiểu chữ U), trừ các xe được ưu tiên. Biển này ĐƯỢC PHÉP rẽ trái.",
    "tips": "Biển cấm quay đầu xe thì vẫn ĐƯỢC PHÉP rẽ trái."
  },
  {
    "code": "P.124b",
    "name": "Cấm ô tô quay đầu xe",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_124b.png",
    "description": "Báo cấm xe ô tô và mô tô 3 bánh quay đầu xe (kiểu chữ U). Mô tô 2 bánh vẫn được phép quay đầu.",
    "tips": "Có hình ô tô con và mũi tên chữ U gạch chéo: Chỉ cấm ô tô quay đầu."
  },
  {
    "code": "P.124c",
    "name": "Cấm rẽ trái và quay đầu xe",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_124c.png",
    "description": "Báo cấm các loại xe vừa rẽ trái vừa quay đầu xe tại nơi đặt biển.",
    "tips": "Biển gộp cả rẽ trái và chữ U: Cấm cả rẽ trái và cấm cả quay đầu."
  },
  {
    "code": "P.125",
    "name": "Cấm vượt",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_125.png",
    "description": "Báo cấm tất cả các loại xe cơ giới vượt nhau, kể cả xe con, xe tải, máy kéo... (trừ mô tô 2 bánh, xe gắn máy được vượt).",
    "tips": "Hai ô tô con song song (xe đỏ vượt xe đen): Cấm mọi xe cơ giới vượt nhau."
  },
  {
    "code": "P.126",
    "name": "Cấm xe ô tô tải vượt",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_126.png",
    "description": "Báo cấm các loại ô tô tải có khối lượng chuyên chở lớn hơn 3,5 tấn vượt các xe cơ giới khác. Ô tô con và xe tải nhỏ dưới 3,5 tấn vẫn ĐƯỢC PHÉP vượt.",
    "tips": "Hình xe tải đỏ vượt xe con đen: Chỉ cấm xe tải vượt, ô tô con vẫn ĐƯỢC vượt."
  },
  {
    "code": "P.127",
    "name": "Tốc độ tối đa cho phép",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_127.png",
    "description": "Báo tốc độ tối đa cho phép các xe cơ giới chạy (km/h). Tuyệt đối không được vượt quá số ghi trên biển.",
    "tips": "Viền đỏ số đen ở giữa: Tốc độ TỐI ĐA (không được vượt quá số này)."
  },
  {
    "code": "P.128",
    "name": "Cấm sử dụng còi",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_128.png",
    "description": "Báo cấm các loại xe sử dụng còi hơi, còi điện khi qua khu vực đặt biển (thường đặt gần bệnh viện, trường học).",
    "tips": "Hình chiếc còi gạch chéo: Tuyệt đối không được bóp còi."
  },
  {
    "code": "P.130",
    "name": "Cấm dừng xe và đỗ xe",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_130.png",
    "description": "Báo nơi cấm tất cả các loại xe cơ giới và thô sơ dừng và đỗ lại theo chiều đặt biển, trừ xe ưu tiên.",
    "tips": "Dấu X màu đỏ trên nền xanh: CẤM CẢ DỪNG VÀ ĐỖ XE."
  },
  {
    "code": "P.131a",
    "name": "Cấm đỗ xe",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_131a.png",
    "description": "Báo nơi cấm các phương tiện đỗ xe (nhưng VẪN ĐƯỢC DỪNG XE tạm thời để đón trả khách, bốc dỡ hàng).",
    "tips": "1 gạch chéo đỏ: CẤM ĐỖ (nhưng được dừng xe tạm thời)."
  },
  {
    "code": "P.131b",
    "name": "Cấm đỗ xe ngày lẻ",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_131b.png",
    "description": "Báo cấm các loại xe cơ giới đỗ lại vào các ngày lẻ trong tháng (ngày 1, 3, 5, 7, 9...).",
    "tips": "1 gạch trắng ở giữa: Cấm đỗ vào ngày LẺ (1 gạch = lẻ)."
  },
  {
    "code": "P.131c",
    "name": "Cấm đỗ xe ngày chẵn",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_131c.png",
    "description": "Báo cấm các loại xe cơ giới đỗ lại vào các ngày chẵn trong tháng (ngày 2, 4, 6, 8, 10...).",
    "tips": "2 gạch trắng ở giữa: Cấm đỗ vào ngày CHẴN (2 gạch = chẵn)."
  },
  {
    "code": "P.132",
    "name": "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp",
    "category": "cam",
    "categoryName": "Biển báo cấm",
    "image": "images/signs/P_132.png",
    "description": "Báo các xe cơ giới phải nhường đường cho các xe cơ giới đang đi theo chiều ngược lại qua đoạn đường hẹp.",
    "tips": "Mũi tên đỏ đi tới, mũi tên đen đi ngược lại: Mình đi tới gặp mũi tên đỏ -> PHẢI NHƯỜNG ĐƯỜNG."
  },
  {
    "code": "W.201a",
    "name": "Chỗ ngoặt nguy hiểm vòng bên trái",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_201a.png",
    "description": "Báo trước sắp đến một chỗ ngoặt nguy hiểm vòng về phía bên trái. Cần giảm tốc độ.",
    "tips": "Mũi tên uốn vòng sang trái: Khúc cua gắt về bên trái."
  },
  {
    "code": "W.201b",
    "name": "Chỗ ngoặt nguy hiểm vòng bên phải",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_201b.png",
    "description": "Báo trước sắp đến một chỗ ngoặt nguy hiểm vòng về phía bên phải. Cần giảm tốc độ.",
    "tips": "Mũi tên uốn vòng sang phải: Khúc cua gắt về bên phải."
  },
  {
    "code": "W.202a",
    "name": "Nhiều chỗ ngoặt nguy hiểm liên tiếp",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_202a.png",
    "description": "Báo trước sắp đến nhiều chỗ ngoặt nguy hiểm liên tiếp, chỗ ngoặt đầu tiên vòng sang trái.",
    "tips": "Hình chữ Z hoặc zíc zắc: Cua liên tục, cực kỳ cẩn thận trơn trượt."
  },
  {
    "code": "W.203a",
    "name": "Đường hẹp cả hai bên",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_203a.png",
    "description": "Báo trước sắp đến đoạn đường bị thu hẹp đột ngột cả hai phía.",
    "tips": "Hai vạch thu hẹp từ hai phía: Đường hẹp cả hai bên."
  },
  {
    "code": "W.203b",
    "name": "Đường hẹp bên trái",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_203b.png",
    "description": "Báo trước sắp đến đoạn đường bị hẹp về phía bên trái.",
    "tips": "Vạch bên trái thu hẹp vào trong: Đường hẹp bên trái."
  },
  {
    "code": "W.203c",
    "name": "Đường hẹp bên phải",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_203c.png",
    "description": "Báo trước sắp đến đoạn đường bị hẹp về phía bên phải.",
    "tips": "Vạch bên phải thu hẹp vào trong: Đường hẹp bên phải."
  },
  {
    "code": "W.204",
    "name": "Đường hai chiều",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_204.png",
    "description": "Báo trước sắp đến đoạn đường do sửa chữa hoặc có trở ngại phải đi chung cả hai chiều xe chạy trên cùng một phần đường.",
    "tips": "Hai mũi tên song song ngược chiều nhau (một lên một xuống): Sắp vào đường hai chiều."
  },
  {
    "code": "W.205a",
    "name": "Đường giao nhau cùng cấp",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_205a.png",
    "description": "Báo trước sắp đến nơi giao nhau cùng cấp của các tuyến đường cùng mức. Phải nhường đường theo quy tắc tay phải.",
    "tips": "Dấu cộng đen ở giữa: Ngã tư cùng cấp, nhường xe bên phải."
  },
  {
    "code": "W.205b",
    "name": "Đường giao nhau cùng cấp chữ Y",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_205b.png",
    "description": "Báo trước sắp đến ngã ba giao nhau cùng cấp hình chữ Y.",
    "tips": "Hình chữ Y đen: Ngã ba chữ Y cùng cấp."
  },
  {
    "code": "W.205c",
    "name": "Đường giao nhau cùng cấp chữ T",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_205c.png",
    "description": "Báo trước sắp đến ngã ba giao nhau cùng cấp hình chữ T.",
    "tips": "Hình chữ T đen: Ngã ba chữ T cùng cấp."
  },
  {
    "code": "W.207a",
    "name": "Giao nhau với đường không ưu tiên",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_207a.png",
    "description": "Báo trước sắp đến nơi giao nhau với đường không ưu tiên (đường nhánh). Xe đi trên đường đặt biển này ĐƯỢC QUYỀN ƯU TIÊN qua ngã tư.",
    "tips": "Mũi tên to thẳng đứng có gạch ngang nhỏ: Mình đang ở đường ưu tiên, xe từ đường nhánh phải nhường."
  },
  {
    "code": "W.207b",
    "name": "Giao nhau với đường không ưu tiên bên phải",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_207b.png",
    "description": "Báo sắp giao nhau với đường nhánh không ưu tiên ở phía bên phải.",
    "tips": "Đoạn nhánh nhỏ chìa ra bên phải: Giao với đường nhánh bên phải."
  },
  {
    "code": "W.207c",
    "name": "Giao nhau với đường không ưu tiên bên trái",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_207c.png",
    "description": "Báo sắp giao nhau với đường nhánh không ưu tiên ở phía bên trái.",
    "tips": "Đoạn nhánh nhỏ chìa ra bên trái: Giao với đường nhánh bên trái."
  },
  {
    "code": "W.208",
    "name": "Giao nhau với đường ưu tiên",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_208.png",
    "description": "Báo trước sắp đến nơi giao nhau với đường ưu tiên. Xe đi trên đường đặt biển này PHẢI NHƯỜNG ĐƯỜNG cho các xe đi trên đường ưu tiên từ bất kỳ hướng nào tới.",
    "tips": "Tam giác ngược lộn đáy lên trên: Mình ở đường nhánh, BẮT BUỘC PHẢI NHƯỜNG ĐƯỜNG!"
  },
  {
    "code": "W.209",
    "name": "Giao nhau có tín hiệu đèn",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_209.png",
    "description": "Báo trước nơi giao nhau có đèn tín hiệu điều khiển giao thông (đèn xanh, đỏ, vàng).",
    "tips": "Có hình cột đèn giao thông: Sắp đến ngã tư có đèn tín hiệu."
  },
  {
    "code": "W.210",
    "name": "Giao nhau với đường sắt có rào chắn",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_210.png",
    "description": "Báo trước sắp đến nơi giao nhau giữa đường bộ và đường sắt có rào chắn và có nhân viên gác chắn.",
    "tips": "Có hình hàng rào: Đường sắt CÓ RÀO CHẮN."
  },
  {
    "code": "W.211a",
    "name": "Giao nhau với đường sắt không có rào chắn",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_211a.png",
    "description": "Báo trước sắp đến nơi giao nhau giữa đường bộ và đường sắt không có rào chắn, không có người gác.",
    "tips": "Có hình đầu tàu hỏa xả khói: Đường sắt KHÔNG CÓ rào chắn."
  },
  {
    "code": "W.221a",
    "name": "Đường có ổ gà, lồi lõm",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_221a.png",
    "description": "Báo trước sắp đến đoạn đường có mặt đường lồi lõm, ổ gà, lượn sóng.",
    "tips": "Mặt đường gồ ghề nhấp nhô: Đường xấu, giảm tốc độ."
  },
  {
    "code": "W.222a",
    "name": "Đường trơn trượt",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_222a.png",
    "description": "Báo trước sắp đến đoạn đường trơn trượt (mưa, dầu mỡ, cát sỏi), dễ xảy ra lật xe, rê bánh.",
    "tips": "Hình xe ô tô trượt bánh ngoằn ngoèo: Đường trơn, cấm phanh gấp."
  },
  {
    "code": "W.224",
    "name": "Người đi bộ cắt ngang",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_224.png",
    "description": "Báo trước sắp đến nơi có người đi bộ sang đường trên vạch kẻ đường dành cho người đi bộ.",
    "tips": "Hình người đi bộ trên vạch kẻ: Nhường đường cho người đi bộ."
  },
  {
    "code": "W.225",
    "name": "Trẻ em",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_225.png",
    "description": "Báo trước sắp đến đoạn đường thường có trẻ em đi lại hoặc tụ tập (gần trường học, công viên).",
    "tips": "Hình hai trẻ em dắt tay nhau: Gần trường học, trẻ em, phải giảm tốc độ."
  },
  {
    "code": "W.227",
    "name": "Công trường",
    "category": "nguyhiem",
    "categoryName": "Biển báo nguy hiểm",
    "image": "images/signs/W_227.png",
    "description": "Báo trước sắp đến đoạn đường đang có công trường thi công, sửa chữa mặt đường.",
    "tips": "Hình người đang xúc đất: Có công trường thi công."
  },
  {
    "code": "R.301a",
    "name": "Hướng đi phải theo (Đi thẳng)",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_301a.png",
    "description": "Các xe chỉ được đi thẳng (trừ xe được quyền ưu tiên). Bắt buộc phải chấp hành.",
    "tips": "Mũi tên trắng chỉ thẳng trên nền xanh tròn: CHỈ ĐƯỢC ĐI THẲNG."
  },
  {
    "code": "R.301b",
    "name": "Hướng đi phải theo (Rẽ phải)",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_301b.png",
    "description": "Các xe chỉ được rẽ phải (trừ xe ưu tiên). Phải rẽ phải trước hoặc tại nơi đặt biển.",
    "tips": "Mũi tên trắng rẽ phải: CHỈ ĐƯỢC RẼ PHẢI."
  },
  {
    "code": "R.301c",
    "name": "Hướng đi phải theo (Rẽ trái)",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_301c.png",
    "description": "Các xe chỉ được rẽ trái (trừ xe ưu tiên). Biển này cho phép quay đầu xe.",
    "tips": "Mũi tên trắng rẽ trái: CHỈ ĐƯỢC RẼ TRÁI (và được quay đầu)."
  },
  {
    "code": "R.301d",
    "name": "Hướng đi phải theo (Đi thẳng và rẽ phải)",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_301d.png",
    "description": "Các xe chỉ được đi thẳng hoặc rẽ phải (trừ xe ưu tiên). Cấm rẽ trái và cấm quay đầu.",
    "tips": "Mũi tên phân hai nhánh thẳng và phải: Được đi thẳng hoặc rẽ phải."
  },
  {
    "code": "R.301e",
    "name": "Hướng đi phải theo (Đi thẳng và rẽ trái)",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_301e.png",
    "description": "Các xe chỉ được đi thẳng hoặc rẽ trái (được phép quay đầu xe, trừ xe ưu tiên).",
    "tips": "Mũi tên phân hai nhánh thẳng và trái: Được đi thẳng hoặc rẽ trái."
  },
  {
    "code": "R.302a",
    "name": "Hướng phải đi vòng chướng ngại vật (Sang phải)",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_302a.png",
    "description": "Báo cho các loại xe phải đi vòng sang phía bên phải để tránh chướng ngại vật.",
    "tips": "Mũi tên chéo xuống bên phải: Vòng sang phải tránh chướng ngại vật."
  },
  {
    "code": "R.302b",
    "name": "Hướng phải đi vòng chướng ngại vật (Sang trái)",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_302b.png",
    "description": "Báo cho các loại xe phải đi vòng sang phía bên trái để tránh chướng ngại vật.",
    "tips": "Mũi tên chéo xuống bên trái: Vòng sang trái tránh chướng ngại vật."
  },
  {
    "code": "R.303",
    "name": "Nơi giao nhau chạy theo vòng xuyến",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_303.png",
    "description": "Báo cho các loại xe phải chạy vòng quanh đảo an toàn ở nơi đường giao nhau (theo hướng ngược chiều kim đồng hồ).",
    "tips": "3 mũi tên trắng xoay tròn: Giao nhau vòng xuyến -> Phải nhường đường cho xe bên TRÁI!"
  },
  {
    "code": "R.304",
    "name": "Đường dành cho xe thô sơ",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_304.png",
    "description": "Báo đường dành riêng cho xe thô sơ (kể cả xe người khuyết tật) và người đi bộ. Các xe cơ giới cấm đi vào.",
    "tips": "Hình xe đạp và người gánh: Dành riêng cho xe thô sơ."
  },
  {
    "code": "R.305",
    "name": "Đường dành cho người đi bộ",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_305.png",
    "description": "Báo đường dành riêng cho người đi bộ. Các loại xe cơ giới và thô sơ (kể cả xe đạp) cấm đi vào.",
    "tips": "Tròn xanh hình người đi bộ: Đường phố đi bộ, cấm mọi loại xe."
  },
  {
    "code": "R.306",
    "name": "Tốc độ tối thiểu cho phép",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_306.png",
    "description": "Báo tốc độ tối thiểu cho phép các xe cơ giới chạy. Cấm chạy chậm hơn con số này trong điều kiện giao thông bình thường.",
    "tips": "Tròn xanh số trắng: Tốc độ TỐI THIỂU (không được chạy chậm hơn số này)."
  },
  {
    "code": "R.307",
    "name": "Hết hạn chế tốc độ tối thiểu",
    "category": "hieulenh",
    "categoryName": "Biển hiệu lệnh",
    "image": "images/signs/R_307.png",
    "description": "Báo hiệu hết đoạn đường hạn chế tốc độ tối thiểu.",
    "tips": "Tròn xanh có vạch đỏ gạch chéo qua số: HẾT hạn chế tốc độ tối thiểu."
  },
  {
    "code": "I.401",
    "name": "Bắt đầu đường ưu tiên",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_401.png",
    "description": "Biểu thị ưu tiên cho các phương tiện trên tuyến đường này được quyền đi trước qua nơi giao nhau cùng mức.",
    "tips": "Hình thoi vàng viền trắng: BẮT ĐẦU ĐƯỜNG ƯU TIÊN."
  },
  {
    "code": "I.402",
    "name": "Hết đoạn đường ưu tiên",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_402.png",
    "description": "Báo hiệu hết đoạn đường được ưu tiên qua các nơi giao nhau.",
    "tips": "Hình thoi vàng có vạch đen gạch chéo: HẾT đường ưu tiên."
  },
  {
    "code": "I.406",
    "name": "Được ưu tiên qua đường hẹp",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_406.png",
    "description": "Chỉ dẫn cho người lái xe biết mình được quyền ưu tiên đi trước qua đoạn đường hẹp khi gặp xe ngược chiều.",
    "tips": "Hình vuông xanh có mũi tên trắng đi tới, mũi tên đỏ ngược lại: Mình được đi trước qua đường hẹp."
  },
  {
    "code": "I.407a",
    "name": "Đường một chiều",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_407a.png",
    "description": "Chỉ dẫn đoạn đường chỉ cho phép các loại phương tiện đi vào theo một chiều nhất định. Cấm quay đầu xe.",
    "tips": "Hình vuông/chữ nhật xanh có mũi tên trắng chỉ thẳng: ĐƯỜNG 1 CHIỀU."
  },
  {
    "code": "I.408",
    "name": "Nơi đỗ xe",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_408.png",
    "description": "Chỉ dẫn những nơi được phép đỗ xe (bãi đỗ xe công cộng, vị trí đỗ xe trên phố).",
    "tips": "Chữ 'P' trắng trên nền xanh vuông: NƠI ĐỖ XE (Parking)."
  },
  {
    "code": "I.409",
    "name": "Chỗ quay xe",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_409.png",
    "description": "Chỉ dẫn vị trí được phép quay đầu xe kiểu chữ U. Biển này không cho phép rẽ trái (trừ xe ưu tiên).",
    "tips": "Hình mũi tên chữ U quay đầu trên nền xanh: Nơi được phép quay đầu xe."
  },
  {
    "code": "I.410",
    "name": "Khu vực quay xe",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_410.png",
    "description": "Chỉ dẫn khu vực được phép quay đầu xe, có bố trí chỗ quay xe rộng rãi cho các loại xe.",
    "tips": "Có 2 mũi tên chữ U xoay vòng: KHU VỰC QUAY XE."
  },
  {
    "code": "I.423a",
    "name": "Vị trí người đi bộ sang ngang",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_423a.png",
    "description": "Chỉ dẫn cho người đi bộ và người lái xe biết vị trí dành riêng cho người đi bộ sang đường.",
    "tips": "Hình vuông xanh có tam giác trắng và người đi bộ: Vị trí người đi bộ sang ngang."
  },
  {
    "code": "I.424a",
    "name": "Cầu vượt qua đường cho người đi bộ",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_424a.png",
    "description": "Chỉ dẫn cho người đi bộ sử dụng cầu vượt để sang đường an toàn.",
    "tips": "Hình người đi bước lên bậc thang: Cầu vượt cho người đi bộ."
  },
  {
    "code": "I.424c",
    "name": "Hầm chui qua đường cho người đi bộ",
    "category": "chidan",
    "categoryName": "Biển chỉ dẫn",
    "image": "images/signs/I_424c.png",
    "description": "Chỉ dẫn cho người đi bộ sử dụng đường hầm chui để sang đường an toàn.",
    "tips": "Hình người đi bước xuống bậc thang: Hầm chui cho người đi bộ."
  },
  {
    "code": "S.501",
    "name": "Phạm vi tác dụng của biển",
    "category": "phu",
    "categoryName": "Biển phụ",
    "image": "images/signs/S_501.png",
    "description": "Thông báo chiều dài đoạn đường nguy hiểm hoặc đoạn đường áp dụng hiệu lực của biển chính (VD: 500m kèm hai mũi tên).",
    "tips": "Có 2 mũi tên thẳng đứng kẹp giữa con số: Chiều dài đoạn đường áp dụng biển báo."
  },
  {
    "code": "S.502",
    "name": "Khoảng cách đến đối tượng báo hiệu",
    "category": "phu",
    "categoryName": "Biển phụ",
    "image": "images/signs/S_502.png",
    "description": "Thông báo khoảng cách từ vị trí đặt biển đến vị trí bắt đầu áp dụng hiệu lực hoặc vị trí nguy hiểm (VD: 300m).",
    "tips": "Chỉ có con số mét (không có mũi tên kẹp): Khoảng cách từ biển tới vị trí bắt đầu hiệu lực."
  },
  {
    "code": "S.503a",
    "name": "Hướng tác dụng của biển",
    "category": "phu",
    "categoryName": "Biển phụ",
    "image": "images/signs/S_503a.png",
    "description": "Chỉ hướng tác dụng của biển chính (chỉ sang trái, sang phải hoặc cả hai phía).",
    "tips": "Mũi tên đen chỉ hướng: Hiệu lực biển áp dụng theo hướng mũi tên chỉ."
  },
  {
    "code": "S.504",
    "name": "Làn đường áp dụng",
    "category": "phu",
    "categoryName": "Biển phụ",
    "image": "images/signs/S_504.png",
    "description": "Biển đặt trên từng làn đường để chỉ rõ biển chính chỉ có hiệu lực đối với riêng làn đường đó.",
    "tips": "Mũi tên đen chỉ thẳng xuống: Biển chính chỉ áp dụng cho làn đường này."
  }
];
