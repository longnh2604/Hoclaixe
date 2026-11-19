// ==========================================================================
// DU LIEU 11 BAI SA HINH (THI THUC HANH TRONG HINH) - DUNG CHO TAB MO PHONG 3D
// --------------------------------------------------------------------------
// LUU Y: Muc diem tru / nguong toc do duoi day la theo cac quy dinh pho bien
// (TT 38/2019, TT 12/2025, TT 108/2026 hieu luc 01/07/2026: toc do toi da
// 20 km/h tru bai thay doi so). Moi so lieu co ghi "(doi chieu)" nen hoi lai
// thay day / trung tam sat hach truoc ngay thi.
// Muc "bacHa" de trong de ban tu ghi moc rieng cua san Bac Ha (luu trong may).
// ==========================================================================

window.SAHINH_CONFIG = {
  passScore: 80,          // Diem dat (thang 100) (doi chieu)
  speedLimitKmh: 20,      // Toc do toi da trong san, tru bai thay doi so (TT 108/2026)
  overSpeedEverySec: 3,   // Qua toc do: cu moi N giay tru 1 diem
  gearUpKmh: 24,          // Bai thay doi so: 25m dau phai dat tren muc nay (doi chieu)
  gearDownKmh: 24,        // 25m sau phai giam xuong duoi muc nay (doi chieu)
  stopToleranceM: 0.5,    // Dung cach vach toi da 50 cm
  hillStartMaxSec: 30,    // Dung ngang doc: qua 30s chua khoi hanh -> truat quyen
  rollbackMaxM: 0.5,      // Tut doc qua 50 cm -> truat quyen
  parkingMaxSec: 120,     // Ghep xe: qua 2 phut tru diem
  hazardReactSec: 3       // Tinh huong nguy hiem: bat den khan cap trong 3s
};

window.SAHINH_DATA = [
  {
    id: 'xuatphat',
    no: 1,
    name: 'Xuất phát',
    yeuCau: [
      'Thắt dây an toàn trước khi xuất phát.',
      'Có lệnh: bật xi nhan TRÁI rồi mới cho xe chạy.',
      'Qua vạch xuất phát khoảng 5 m thì TẮT xi nhan trái.'
    ],
    loi: [
      'Không thắt dây an toàn: −5',
      'Không bật xi nhan trái khi xuất phát: −5',
      'Không tắt xi nhan trái sau khi qua vạch: −5',
      'Quá 20 s chưa qua vạch xuất phát: −5; quá 30 s: truất quyền (đối chiếu)'
    ],
    meo: [
      'Thứ tự thuộc lòng: Dây an toàn → Xi nhan trái → Nhả phanh tay → Đi.',
      'Xe số tự động: giữ phanh chân, cài D, nhả phanh từ từ cho xe tự trôi.'
    ]
  },
  {
    id: 'nguoidibo',
    no: 2,
    name: 'Dừng xe nhường đường cho người đi bộ',
    yeuCau: [
      'Dừng xe sao cho cản trước cách vạch dừng không quá 50 cm.',
      'Không để cản trước vượt qua vạch dừng.'
    ],
    loi: [
      'Không dừng xe ở vạch dừng: truất quyền',
      'Dừng cách vạch quá 50 cm (chưa tới vạch): −5',
      'Dừng xe vượt quá vạch dừng: −5'
    ],
    meo: [
      'Đi chậm từ xa, rà phanh sớm, đừng phanh gấp sát vạch.',
      'Mốc thường dùng: vạch dừng ngang mép dưới gương chiếu hậu bên phụ thì phanh (mốc tùy xe — hỏi thầy theo xe của sân).'
    ]
  },
  {
    id: 'doc',
    no: 3,
    name: 'Dừng và khởi hành xe ngang dốc',
    yeuCau: [
      'Dừng xe trên dốc, cản trước cách vạch dừng không quá 50 cm.',
      'Khởi hành trong vòng 30 giây, không để xe tụt dốc quá 50 cm.'
    ],
    loi: [
      'Không dừng ở vạch dừng: truất quyền',
      'Dừng chưa tới vạch / vượt vạch: −5',
      'Quá 30 s chưa khởi hành: truất quyền',
      'Xe tụt dốc quá 50 cm: truất quyền'
    ],
    meo: [
      'Trên dốc luôn giữ phanh chân; khi đi thì chuyển nhanh sang ga, đạp ga nhẹ.',
      'Có thể kéo phanh tay khi dừng, đạp ga rồi nhả phanh tay để không tụt dốc.',
      'Trong mô phỏng: nhả phanh là xe tụt — hãy giữ PHANH (Space / ↓) khi dừng.'
    ]
  },
  {
    id: 'vetbanh',
    no: 4,
    name: 'Qua vệt bánh xe và đường vuông góc',
    yeuCau: [
      'Bánh xe bên PHỤ (bên phải) đi lên vệt bánh xe.',
      'Qua đường vuông góc (chữ L): không để bánh xe đè lên vạch giới hạn.'
    ],
    loi: [
      'Bánh xe không đi qua vệt bánh xe: −5 (có trường hợp truất quyền — đối chiếu)',
      'Bánh xe đè vạch giới hạn: −5 mỗi lần'
    ],
    meo: [
      'Căn sớm từ xa, xe thẳng hàng với vệt trước khi lên.',
      'Mốc thường dùng: điểm 1/3 nắp capo bên phụ trùng vệt (tùy xe).',
      'Đường vuông góc: đi chậm, đầu xe gần hết góc mới đánh lái, đánh dứt khoát.'
    ]
  },
  {
    id: 'ngatu',
    no: 5,
    name: 'Qua ngã tư có đèn tín hiệu',
    yeuCau: [
      'Đèn đỏ: dừng trước vạch, cách vạch không quá 50 cm.',
      'Đèn xanh: đi qua; rẽ thì bật xi nhan đúng hướng trước vạch.',
      'Qua ngã tư trong thời gian quy định (thường 20 s sau đèn xanh).'
    ],
    loi: [
      'Vượt đèn đỏ: −10',
      'Dừng xe vượt vạch: −5',
      'Không bật xi nhan khi rẽ: −5',
      'Quá 20 s chưa qua ngã tư: −5 (đối chiếu)'
    ],
    meo: [
      'Nhìn đèn từ xa: đèn vàng/sắp đỏ thì giảm tốc chuẩn bị dừng.',
      'Bật xi nhan rẽ TRƯỚC vạch dừng, đợi đèn xanh mới đi.'
    ]
  },
  {
    id: 'cong',
    no: 6,
    name: 'Đường vòng quanh co (chữ S)',
    yeuCau: [
      'Đi qua đoạn chữ S không để bánh xe đè vạch giới hạn.',
      'Giữ tốc độ thấp, đều.'
    ],
    loi: [
      'Bánh xe đè vạch giới hạn: −5 mỗi lần',
      'Đi quá thời gian quy định: −5 (đối chiếu)'
    ],
    meo: [
      'Vào cua đi sát mép NGOÀI, ra cua về giữa — tránh bánh sau ăn vạch phía trong.',
      'Nhìn xa theo hướng cua, đánh lái từ từ, không phanh gấp.'
    ]
  },
  {
    id: 'ghepdoc',
    no: 7,
    name: 'Ghép xe dọc vào nơi đỗ (lùi chuồng)',
    yeuCau: [
      'Tiến qua chuồng rồi LÙI vào chuồng, toàn bộ xe nằm trong chuồng.',
      'Thực hiện trong 2 phút, không đè vạch.'
    ],
    loi: [
      'Không ghép được xe vào chuồng: truất quyền',
      'Bánh xe đè vạch: −5 mỗi lần',
      'Quá 2 phút: −5'
    ],
    meo: [
      'Tiến song song, cách mép đường phía chuồng ~1 m.',
      'Mốc thường dùng: vai / gương bên chuồng ngang mép xa của chuồng thì đánh hết lái về phía ngược chuồng, tiến tiếp rồi dừng.',
      'Đánh hết lái về phía chuồng, lùi chậm; nhìn gương 2 bên cân thì trả lái thẳng, lùi đến khi đèn/loa báo.',
      'Trong mô phỏng: phím R đổi số D ↔ R (chỉ khi xe đứng yên).'
    ]
  },
  {
    id: 'duongsat',
    no: 8,
    name: 'Tạm dừng ở chỗ có đường sắt chạy qua',
    yeuCau: [
      'Dừng trước vạch dừng, cản trước cách vạch không quá 50 cm.',
      'Quan sát rồi đi tiếp qua đường sắt.'
    ],
    loi: [
      'Không dừng ở vạch dừng: truất quyền',
      'Dừng chưa tới vạch / vượt vạch: −5'
    ],
    meo: [
      'Giống bài 2 — dùng cùng một mốc dừng.'
    ]
  },
  {
    id: 'tangtoc',
    no: 9,
    name: 'Thay đổi số / tăng tốc trên đường bằng',
    yeuCau: [
      '25 m đầu: tăng số (xe số sàn: số 1 → 2) và tốc độ vượt mức quy định.',
      '25 m sau: giảm số / giảm tốc về dưới mức quy định.',
      'Mô phỏng dùng ngưỡng 24 km/h (đối chiếu — có tài liệu ghi 20 km/h).'
    ],
    loi: [
      'Không tăng số / tốc độ đúng quy định: −5',
      'Không giảm số / tốc độ đúng quy định: −5'
    ],
    meo: [
      'Đạp ga dứt khoát ngay khi qua biển bắt đầu, nhìn đồng hồ tốc độ.',
      'Qua biển 25 m thì nhả ga, rà phanh ngay.'
    ]
  },
  {
    id: 'ghepngang',
    no: 10,
    name: 'Ghép xe ngang vào nơi đỗ (đỗ song song)',
    yeuCau: [
      'Tiến qua chuồng rồi LÙI ghép ngang vào chuồng bên phải.',
      'Toàn bộ xe nằm trong chuồng, trong 2 phút, không đè vạch.'
    ],
    loi: [
      'Không ghép được xe vào chuồng: truất quyền',
      'Bánh xe đè vạch: −5 mỗi lần',
      'Quá 2 phút: −5'
    ],
    meo: [
      'Tiến song song chuồng, cách mép ~50 cm; gương phải ngang mép cuối chuồng thì dừng.',
      'Đánh hết lái phải, lùi đến khi xe chéo ~45° (gương trái nhìn thấy góc trong chuồng).',
      'Trả thẳng lái lùi tiếp, rồi đánh hết lái trái để kéo đầu xe vào.'
    ]
  },
  {
    id: 'ketthuc',
    no: 11,
    name: 'Kết thúc',
    yeuCau: [
      'Bật xi nhan PHẢI trước khi qua vạch kết thúc.',
      'Đi qua vạch kết thúc.'
    ],
    loi: [
      'Không bật xi nhan phải: −5'
    ],
    meo: [
      'Đừng vội mừng — bật xi nhan phải là điểm hay bị quên nhất!'
    ]
  }
];

// Tinh huong nguy hiem (xuat hien ngau nhien tren duong di)
window.SAHINH_HAZARD = {
  name: 'Tình huống nguy hiểm (ngẫu nhiên)',
  yeuCau: [
    'Khi có còi/tín hiệu báo nguy hiểm: trong 3 giây phải phanh dừng xe và BẬT đèn cảnh báo nguy hiểm (H).',
    'Hết tín hiệu: TẮT đèn cảnh báo rồi mới đi tiếp.'
  ],
  loi: [
    'Không dừng + bật đèn cảnh báo trong 3 s: −10',
    'Không tắt đèn cảnh báo khi đi tiếp: −10'
  ]
};
