// Danh mục tra cứu Biển báo giao thông đường bộ (QCVN 41:2019/BGTVT)
window.TRAFFIC_SIGNS = [
  // 1. BIỂN BÁO CẤM (P)
  {
    code: "P.101",
    name: "Đường cấm",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo đường cấm tất cả các loại phương tiện (cơ giới và thô sơ) đi lại cả hai hướng, trừ các xe được ưu tiên theo quy định.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#d90429" stroke-width="12"/></svg>`,
    tips: "Thấy biển trắng viền đỏ trơn -> Cấm tất cả xe cơ giới & thô sơ (trừ xe ưu tiên)."
  },
  {
    code: "P.102",
    name: "Cấm đi ngược chiều",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo đường cấm tất cả các loại xe (cơ giới và thô sơ) đi vào theo chiều đặt biển, trừ các xe được ưu tiên theo quy định.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#d90429"/><rect x="18" y="42" width="64" height="16" fill="#fff" rx="2"/></svg>`,
    tips: "Nền đỏ vạch trắng ngang -> Cấm đi ngược chiều."
  },
  {
    code: "P.103a",
    name: "Cấm xe ô tô",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo đường cấm tất cả các loại xe cơ giới kể cả mô tô 3 bánh có thùng đi qua, trừ mô tô hai bánh, xe gắn máy và các xe được ưu tiên theo quy định.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#d90429" stroke-width="12"/><path d="M30 65 L28 48 L35 38 L65 38 L72 48 L70 65 Z" fill="#222"/><circle cx="36" cy="65" r="7" fill="#444"/><circle cx="64" cy="65" r="7" fill="#444"/><rect x="34" y="42" width="32" height="10" fill="#fff" rx="2"/></svg>`,
    tips: "Cấm xe con thì cấm luôn cả xe tải, máy kéo, rơ moóc; KHÔNG cấm mô tô 2 bánh và xe gắn máy."
  },
  {
    code: "P.104",
    name: "Cấm xe mô tô",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo đường cấm tất cả các loại xe mô tô đi qua, trừ các xe mô tô được ưu tiên theo quy định. Biển không có giá trị cấm xe gắn máy.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#d90429" stroke-width="12"/><circle cx="32" cy="60" r="10" stroke="#222" stroke-width="4" fill="none"/><circle cx="68" cy="60" r="10" stroke="#222" stroke-width="4" fill="none"/><path d="M32 60 L46 48 L56 48 L68 60 M46 48 L44 38 L52 38" stroke="#222" stroke-width="4" fill="none"/></svg>`,
    tips: "Biển cấm mô tô KHÔNG cấm xe gắn máy (dưới 50cm3)!"
  },
  {
    code: "P.106a",
    name: "Cấm xe ô tô tải",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo đường cấm các loại xe ô tô tải có khối lượng chuyên chở lớn hơn 1,5 tấn (hoặc theo trị số ghi trên biển), máy kéo, rơ moóc. KHÔNG cấm xe ô tô con.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#d90429" stroke-width="12"/><rect x="25" y="44" width="28" height="20" fill="#222"/><rect x="53" y="48" width="22" height="16" fill="#222"/><circle cx="35" cy="66" r="6" fill="#555"/><circle cx="67" cy="66" r="6" fill="#555"/></svg>`,
    tips: "Cấm xe tải thì KHÔNG cấm xe con, nhưng cấm máy kéo và rơ moóc."
  },
  {
    code: "P.123a",
    name: "Cấm rẽ trái",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo đường cấm các loại xe (cơ giới và thô sơ) rẽ trái ở những đoạn đường giao nhau, trừ các xe được ưu tiên. Biển này ĐƯỢC PHÉP quay đầu xe (theo QCVN 41:2019).",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#d90429" stroke-width="12"/><path d="M54 70 L54 48 Q54 42 46 42 L34 42 M40 34 L30 42 L40 50" stroke="#222" stroke-width="5" fill="none" stroke-linecap="round"/><line x1="22" y1="22" x2="78" y2="78" stroke="#d90429" stroke-width="9"/></svg>`,
    tips: "Theo luật mới, biển cấm rẽ trái KHÔNG cấm quay đầu xe!"
  },
  {
    code: "P.124a",
    name: "Cấm quay đầu xe",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo cấm các loại xe quay đầu (theo kiểu chữ U), trừ các xe được ưu tiên. Biển này ĐƯỢC PHÉP rẽ trái.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#d90429" stroke-width="12"/><path d="M62 68 L62 46 Q62 34 50 34 Q38 34 38 46 L38 68 M30 60 L38 68 L46 60" stroke="#222" stroke-width="5" fill="none" stroke-linecap="round"/><line x1="22" y1="22" x2="78" y2="78" stroke="#d90429" stroke-width="9"/></svg>`,
    tips: "Biển cấm quay đầu thì vẫn ĐƯỢC PHÉP rẽ trái."
  },
  {
    code: "P.125",
    name: "Cấm vượt",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo cấm tất cả các loại xe cơ giới vượt nhau (kể cả ô tô con, xe tải, máy kéo...), trừ mô tô hai bánh, xe gắn máy được phép vượt.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#d90429" stroke-width="12"/><path d="M24 58 L38 58 L38 48 L24 48 Z" fill="#d90429"/><path d="M48 58 L62 58 L62 48 L48 48 Z" fill="#222"/></svg>`,
    tips: "Hai ô tô con song song (một đỏ một đen) -> Cấm tất cả xe cơ giới vượt nhau."
  },
  {
    code: "P.127",
    name: "Tốc độ tối đa cho phép",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo tốc độ tối đa cho phép các xe cơ giới chạy (tính bằng km/h). Người lái xe không được phép chạy vượt quá con số ghi trên biển.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#d90429" stroke-width="12"/><text x="50" y="60" font-size="28" font-weight="900" text-anchor="middle" fill="#111">50</text></svg>`,
    tips: "Viền đỏ số đen ở giữa -> Tốc độ TỐI ĐA (không được chạy nhanh hơn con số này)."
  },
  {
    code: "P.130",
    name: "Cấm dừng xe và đỗ xe",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo nơi cấm tất cả các loại xe cơ giới và thô sơ dừng và đỗ lại theo chiều đường đặt biển, trừ các xe ưu tiên.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#1d3557" stroke="#d90429" stroke-width="12"/><line x1="20" y1="20" x2="80" y2="80" stroke="#d90429" stroke-width="10"/><line x1="80" y1="20" x2="20" y2="80" stroke="#d90429" stroke-width="10"/></svg>`,
    tips: "Hình tròn nền xanh có 2 vạch chéo đỏ (dấu X) -> CẤM CẢ DỪNG VÀ ĐỖ."
  },
  {
    code: "P.131a",
    name: "Cấm đỗ xe",
    category: "cam",
    categoryName: "Biển báo cấm",
    description: "Báo nơi cấm tất cả các loại xe cơ giới đỗ lại (nhưng VẪN ĐƯỢC DỪNG XE tạm thời để đón trả khách/xếp dỡ hàng).",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#1d3557" stroke="#d90429" stroke-width="12"/><line x1="80" y1="20" x2="20" y2="80" stroke="#d90429" stroke-width="10"/></svg>`,
    tips: "1 vạch chéo đỏ -> Cấm đỗ (được phép dừng xe tạm thời)."
  },

  // 2. BIỂN BÁO NGUY HIỂM (W)
  {
    code: "W.201a",
    name: "Chỗ ngoặt nguy hiểm vòng bên trái",
    category: "nguyhiem",
    categoryName: "Biển báo nguy hiểm",
    description: "Báo trước sắp đến một chỗ ngoặt nguy hiểm vòng về phía bên trái.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><polygon points="50,10 92,86 8,86" fill="#ffb703" stroke="#d90429" stroke-width="9" stroke-linejoin="round"/><path d="M58 72 L58 52 Q58 40 44 40 L36 40 M42 32 L34 40 L42 48" stroke="#111" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
    tips: "Tam giác vàng viền đỏ -> Nguy hiểm, cần giảm tốc độ."
  },
  {
    code: "W.205a",
    name: "Đường giao nhau cùng mức",
    category: "nguyhiem",
    categoryName: "Biển báo nguy hiểm",
    description: "Báo trước sắp đến nơi giao nhau cùng mức của các tuyến đường cùng cấp (ngã tư cùng cấp). Phải nhường đường theo quy tắc bên phải.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><polygon points="50,10 92,86 8,86" fill="#ffb703" stroke="#d90429" stroke-width="9" stroke-linejoin="round"/><line x1="50" y1="36" x2="50" y2="76" stroke="#111" stroke-width="6"/><line x1="30" y1="56" x2="70" y2="56" stroke="#111" stroke-width="6"/></svg>`,
    tips: "Dấu cộng đen ở giữa tam giác vàng -> Giao nhau các tuyến đường cùng cấp."
  },
  {
    code: "W.207a",
    name: "Giao nhau với đường không ưu tiên",
    category: "nguyhiem",
    categoryName: "Biển báo nguy hiểm",
    description: "Báo trước sắp đến nơi giao nhau với đường không ưu tiên (đường nhánh). Xe đi trên tuyến đường đặt biển này ĐƯỢC QUYỀN ƯU TIÊN qua nơi giao nhau.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><polygon points="50,10 92,86 8,86" fill="#ffb703" stroke="#d90429" stroke-width="9" stroke-linejoin="round"/><path d="M50 36 L50 76 M50 36 L44 44 M50 36 L56 44" stroke="#111" stroke-width="7" fill="none"/><line x1="32" y1="58" x2="68" y2="58" stroke="#111" stroke-width="3"/></svg>`,
    tips: "Mũi tên to có 2 gạch nhỏ hai bên -> Mình đang ở đường ưu tiên, sắp giao cắt với đường nhánh."
  },
  {
    code: "W.208",
    name: "Giao nhau với đường ưu tiên",
    category: "nguyhiem",
    categoryName: "Biển báo nguy hiểm",
    description: "Báo trước sắp đến nơi giao nhau với đường ưu tiên. Xe đi trên đường đặt biển này PHẢI NHƯỜNG ĐƯỜNG cho các xe đi trên đường ưu tiên từ bất kỳ hướng nào tới.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><polygon points="50,90 92,14 8,14" fill="#ffb703" stroke="#d90429" stroke-width="9" stroke-linejoin="round"/></svg>`,
    tips: "Tam giác ngược lộn đầu xuống đất -> Mình đang ở đường nhánh, BẮT BUỘC NHƯỜNG ĐƯỜNG cho xe khác!"
  },
  {
    code: "W.210",
    name: "Giao nhau với đường sắt có rào chắn",
    category: "nguyhiem",
    categoryName: "Biển báo nguy hiểm",
    description: "Báo trước sắp đến nơi giao nhau giữa đường bộ và đường sắt có rào chắn kín hoặc rào chắn nửa kín và có nhân viên gác.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><polygon points="50,10 92,86 8,86" fill="#ffb703" stroke="#d90429" stroke-width="9" stroke-linejoin="round"/><rect x="30" y="50" width="40" height="18" fill="none" stroke="#111" stroke-width="3"/><line x1="38" y1="50" x2="38" y2="68" stroke="#111" stroke-width="2"/><line x1="46" y1="50" x2="46" y2="68" stroke="#111" stroke-width="2"/><line x1="54" y1="50" x2="54" y2="68" stroke="#111" stroke-width="2"/><line x1="62" y1="50" x2="62" y2="68" stroke="#111" stroke-width="2"/></svg>`,
    tips: "Có hình hàng rào -> Giao nhau với đường sắt CÓ RÀO CHẮN."
  },
  {
    code: "W.211a",
    name: "Giao nhau với đường sắt không có rào chắn",
    category: "nguyhiem",
    categoryName: "Biển báo nguy hiểm",
    description: "Báo trước sắp đến nơi giao nhau giữa đường bộ và đường sắt không có rào chắn, không có người gác.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><polygon points="50,10 92,86 8,86" fill="#ffb703" stroke="#d90429" stroke-width="9" stroke-linejoin="round"/><path d="M35 68 L65 68 L60 48 L40 48 Z" fill="#111"/></svg>`,
    tips: "Có hình đầu tàu hỏa xả khói -> Giao nhau đường sắt KHÔNG CÓ rào chắn."
  },

  // 3. BIỂN HIỆU LỆNH (R)
  {
    code: "R.301a",
    name: "Hướng đi phải theo (Đi thẳng)",
    category: "hieulenh",
    categoryName: "Biển hiệu lệnh",
    description: "Các xe chỉ được đi thẳng (trừ xe được ưu tiên theo quy định). Bắt buộc phải chấp hành.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#1d3557"/><path d="M50 24 L36 40 H45 V76 H55 V40 H64 Z" fill="#fff"/></svg>`,
    tips: "Hình tròn xanh có mũi tên trắng chỉ thẳng -> Bắt buộc CHỈ ĐƯỢC ĐI THẲNG."
  },
  {
    code: "R.303",
    name: "Nơi giao nhau chạy theo vòng xuyến",
    category: "hieulenh",
    categoryName: "Biển hiệu lệnh",
    description: "Báo cho các loại xe phải chạy vòng quanh đảo an toàn ở nơi đường giao nhau (chạy theo hướng mũi tên ngược chiều kim đồng hồ).",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#1d3557"/><path d="M50 22 A28 28 0 0 1 78 50" fill="none" stroke="#fff" stroke-width="6"/><path d="M78 50 A28 28 0 0 1 50 78" fill="none" stroke="#fff" stroke-width="6"/><path d="M50 78 A28 28 0 0 1 22 50" fill="none" stroke="#fff" stroke-width="6"/></svg>`,
    tips: "3 mũi tên trắng xoay vòng tròn -> Có vòng xuyến -> Phải nhường đường cho xe bên TRÁI!"
  },
  {
    code: "R.306",
    name: "Tốc độ tối thiểu cho phép",
    category: "hieulenh",
    categoryName: "Biển hiệu lệnh",
    description: "Báo tốc độ tối thiểu cho phép các xe cơ giới chạy. Các xe cơ giới không được chạy chậm hơn trị số ghi trên biển trong điều kiện giao thông bình thường.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><circle cx="50" cy="50" r="46" fill="#1d3557"/><text x="50" y="60" font-size="28" font-weight="900" text-anchor="middle" fill="#fff">60</text></svg>`,
    tips: "Tròn xanh chữ số trắng -> Tốc độ TỐI THIỂU (không được chạy chậm hơn số này)."
  },

  // 4. BIỂN CHỈ DẪN (I)
  {
    code: "I.401",
    name: "Bắt đầu đường ưu tiên",
    category: "chidan",
    categoryName: "Biển chỉ dẫn",
    description: "Biểu thị ưu tiên cho các phương tiện trên tuyến đường này được quyền đi trước qua các nơi giao nhau cùng mức với các đường khác.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" fill="#fff" stroke="#333" stroke-width="4"/><rect x="25" y="25" width="50" height="50" transform="rotate(45 50 50)" fill="#ffb703"/></svg>`,
    tips: "Hình thoi viền trắng trong màu vàng -> BẮT ĐẦU ĐƯỜNG ƯU TIÊN."
  },
  {
    code: "I.402",
    name: "Hết đoạn đường ưu tiên",
    category: "chidan",
    categoryName: "Biển chỉ dẫn",
    description: "Báo hiệu hết đoạn đường được ưu tiên.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" fill="#fff" stroke="#333" stroke-width="4"/><rect x="25" y="25" width="50" height="50" transform="rotate(45 50 50)" fill="#ffb703"/><line x1="20" y1="50" x2="80" y2="50" stroke="#111" stroke-width="8" transform="rotate(-45 50 50)"/></svg>`,
    tips: "Hình thoi vàng có vạch đen gạch chéo -> HẾT đường ưu tiên."
  },
  {
    code: "I.407a",
    name: "Đường một chiều",
    category: "chidan",
    categoryName: "Biển chỉ dẫn",
    description: "Chỉ dẫn những đoạn đường chỉ cho phép các loại phương tiện đi vào theo một chiều nhất định. Cấm quay đầu xe (trừ xe ưu tiên).",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><rect x="10" y="10" width="80" height="80" rx="10" fill="#1d3557"/><path d="M50 20 L32 42 H44 V80 H56 V42 H68 Z" fill="#fff"/></svg>`,
    tips: "Hình chữ nhật xanh có mũi tên trắng đi thẳng -> Đường 1 chiều."
  },
  {
    code: "I.423a",
    name: "Vị trí người đi bộ sang ngang",
    category: "chidan",
    categoryName: "Biển chỉ dẫn",
    description: "Chỉ dẫn cho người đi bộ và người lái xe biết nơi dành cho người đi bộ sang đường.",
    svg: `<svg viewBox="0 0 100 100" class="sign-svg"><rect x="10" y="10" width="80" height="80" rx="8" fill="#1d3557"/><polygon points="50,22 80,78 20,78" fill="#fff"/><path d="M48 40 L54 55 M44 55 L58 55 M48 55 L42 70 M52 55 L58 70" stroke="#111" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="35" r="4" fill="#111"/></svg>`,
    tips: "Hình vuông xanh có tam giác trắng và người đi bộ -> Vị trí người đi bộ sang đường."
  }
];
