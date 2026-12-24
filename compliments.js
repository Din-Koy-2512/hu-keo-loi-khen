/**
 * ============================================================
 *  HŨ KẸO LỜI KHEN — Dữ liệu cấu hình & danh sách lời khen
 *  Bạn có thể chỉnh sửa tên, biệt danh hoặc thêm lời khen mới
 *  trực tiếp trong file này rất dễ dàng nhé!
 * ============================================================
 */

window.CANDY_JAR_CONFIG = {
  // Tiêu đề trên trang và nhãn treo trên hũ kẹo
  title: "Hũ Kẹo Lời Khen",
  subtitle: "Mỗi khi mệt, buồn hay chỉ muốn nghe điều ngọt ngào — hãy lắc hũ lấy một viên nhé ♡",
  jarTag: "Dành tặng Em ♡",
  recipientName: "Em",       // Tên / biệt danh người yêu (vd: "Bé Mèo", "Linh")
  senderName: "Anh",         // Tên / cách xưng của bạn (vd: "Anh", "Anh béo")
  signature: "— Anh của em ♡",

  // Lá thư bí mật sẽ mở khóa khi rút đủ số viên kẹo yêu cầu
  secretUnlockCount: 5,
  secretLetter: {
    title: "Bức thư nhỏ giấu dưới đáy hũ",
    body: [
      "Em à, nếu em đã mở đến tận đây thì chắc hẳn em đã đọc kha khá lời ngọt ngào rồi đúng không?",
      "Thật ra có bao nhiêu viên kẹo trong hũ này cũng không đủ để kể hết những điều anh thích ở em đâu. Cảm ơn em vì đã xuất hiện, vì đã kiên nhẫn với anh và vì luôn là phiên bản dịu dàng, đáng yêu nhất trong thế giới của anh.",
      "Dù hôm nay là một ngày nắng đẹp hay hơi nhiều mây một chút, nhớ là lúc nào cũng có anh ở đây, sẵn sàng ôm em một cái thật chặt nhé."
    ],
    closing: "Thương em nhiều hơn hôm qua, và ít hơn ngày mai một chút ♡"
  },

  // 4 loại kẹo theo 4 cung bậc cảm xúc (tông hồng pastel ngọt ngào)
  categories: {
    sweet: {
      id: "sweet",
      label: "Ngọt ngào",
      candyName: "Kẹo Dâu Hồng",
      emoji: "🍓",
      color: "#FF8FAB",
      lightColor: "#FFE5EC",
      accentColor: "#E05780",
      shape: "wrapper" // Kẹo gói 2 đầu
    },
    warm: {
      id: "warm",
      label: "Ấm áp",
      candyName: "Kẹo Đào Sữa",
      emoji: "🍑",
      color: "#FFB396",
      lightColor: "#FFF0E8",
      accentColor: "#D97553",
      shape: "heart" // Kẹo trái tim
    },
    playful: {
      id: "playful",
      label: "Dễ thương",
      candyName: "Kẹo Bơ Kem",
      emoji: "✨",
      color: "#FFD166",
      lightColor: "#FFF8DF",
      accentColor: "#C9931B",
      shape: "star" // Sao giấy / kẹo sao
    },
    comfort: {
      id: "comfort",
      label: "Dỗ dành",
      candyName: "Kẹo Oải Hương",
      emoji: "🌸",
      color: "#CDB4DB",
      lightColor: "#F5EEFA",
      accentColor: "#8A63A8",
      shape: "bonbon" // Viên kẹo tròn ánh đường
    }
  },

  // Danh sách 36 viên kẹo lời khen (Anh gửi Em)
  compliments: [
    // --- NGỌT NGÀO (sweet) ---
    {
      id: 1,
      category: "sweet",
      text: "Nụ cười của em có năng lực siêu nhiên thật đấy — chỉ cần nhìn thấy thôi là mọi mệt mỏi trong ngày của anh tự động tan biến hết."
    },
    {
      id: 2,
      category: "sweet",
      text: "Em không cần phải trang điểm hay ăn diện cầu kỳ đâu, ngay cả lúc em ngái ngủ hay tóc hơi rối một chút, anh vẫn thấy em xinh đến lạ."
    },
    {
      id: 3,
      category: "sweet",
      text: "Đôi mắt em lúc kể về những thứ em thích sáng lấp lánh như có cả bầu trời sao trong đó vậy. Anh có thể ngồi nghe em kể cả ngày không chán."
    },
    {
      id: 4,
      category: "sweet",
      text: "Giọng nói của em là âm thanh anh thích nghe nhất, nhất là những lúc em gọi tên anh thật nhẹ nhàng."
    },
    {
      id: 5,
      category: "sweet",
      text: "Giữa hàng tỷ người trên thế giới này, anh vẫn không hiểu mình đã làm điều gì tốt để may mắn gặp được em."
    },
    {
      id: 6,
      category: "sweet",
      text: "Mỗi lần em cười tít mắt, tim anh lại lỡ mất một nhịp — dù đã quen nhau bao lâu rồi đi nữa."
    },
    {
      id: 7,
      category: "sweet",
      text: "Em là lý do khiến anh luôn mong chờ ngày mai, chỉ để lại được nhắn tin, được gặp và được thương em thêm một ngày nữa."
    },
    {
      id: 8,
      category: "sweet",
      text: "Anh thích cách em luôn để ý đến những điều nhỏ xíu xung quanh. Trái tim tinh tế của em làm thế giới này đẹp lên rất nhiều."
    },
    {
      id: 9,
      category: "sweet",
      text: "Nếu phải chọn lại từ đầu một trăm lần nữa, anh vẫn sẽ đi tìm em và thích em ngay từ ánh nhìn đầu tiên."
    },

    // --- ẤM ÁP (warm) ---
    {
      id: 10,
      category: "warm",
      text: "Ở bên cạnh em, anh không cần phải gồng mình hay tỏ ra hoàn hảo. Em là nơi duy nhất anh thấy bình yên tuyệt đối."
    },
    {
      id: 11,
      category: "warm",
      text: "Cảm ơn em vì lúc nào cũng lắng nghe anh nói đủ thứ chuyện trên trời dưới biển mà chưa từng thấy phiền."
    },
    {
      id: 12,
      category: "warm",
      text: "Từ ngày có em, ngay cả những việc bình thường nhất như đi dạo, ăn tối hay kẹt xe ngoài đường cũng trở thành kỷ niệm anh muốn giữ mãi."
    },
    {
      id: 13,
      category: "warm",
      text: "Anh rất tự hào về em — về sự cố gắng âm thầm mỗi ngày của em, ngay cả những lúc em nghĩ mình chưa làm đủ tốt."
    },
    {
      id: 14,
      category: "warm",
      text: "Em dịu dàng hơn em tưởng rất nhiều. Sự ấm áp của em đã sưởi ấm những góc nhỏ nhất trong lòng anh."
    },
    {
      id: 15,
      category: "warm",
      text: "Mỗi khi anh nhìn thấy một món ngon, một bầu trời đẹp hay một chú mèo dễ thương, người đầu tiên hiện lên trong đầu anh luôn là em."
    },
    {
      id: 16,
      category: "warm",
      text: "Cảm ơn em vì đã luôn tin tưởng và chọn đi cùng anh. Anh hứa sẽ luôn trân trọng bàn tay nhỏ bé này."
    },
    {
      id: 17,
      category: "warm",
      text: "Chỉ cần tin nhắn hiện tên em trên màn hình điện thoại thôi là ngày hôm đó của anh đã được tính là một ngày đẹp trời rồi."
    },
    {
      id: 18,
      category: "warm",
      text: "Em làm anh muốn trở thành một phiên bản tốt hơn mỗi ngày, để xứng đáng với tất cả sự dịu dàng mà em trao cho anh."
    },

    // --- DỄ THƯƠNG / LẦY NHẸ (playful) ---
    {
      id: 19,
      category: "playful",
      text: "Cảnh báo: Em đang vượt quá mức độ đáng yêu cho phép. Đề nghị nộp phạt cho anh một cái ôm ngay lập tức!"
    },
    {
      id: 20,
      category: "playful",
      text: "Em có biết lúc em phồng má hơi dỗi nhìn giống hệt một cục mochi dâu không? Muốn nựng một cái ghê luôn ấy."
    },
    {
      id: 21,
      category: "playful",
      text: "Hũ kẹo này ngọt lắm đúng không? Nhưng vẫn thua độ ngọt của em tới 1000 lần nha!"
    },
    {
      id: 22,
      category: "playful",
      text: "Anh chính thức tuyên bố: Từ hôm nay, mọi món ngon em thích đều thuộc quyền ưu tiên số 1 của anh."
    },
    {
      id: 23,
      category: "playful",
      text: "Đừng hỏi anh thích em ở điểm nào nữa, vì danh sách đó dài quá, sợ bộ nhớ trình duyệt cũng không chứa hết mất."
    },
    {
      id: 24,
      category: "playful",
      text: "Phiếu quyền lợi bí mật: Chụp màn hình viên kẹo này gửi cho anh để đổi ngay 1 ly trà sữa (hoặc món em thèm) full topping nhé!"
    },
    {
      id: 25,
      category: "playful",
      text: "Em là bông hoa đẹp nhất, cục kẹo ngọt nhất, và cũng là \"em bé\" số 1 trong lòng anh (không chấp nhận phản đối!)."
    },
    {
      id: 26,
      category: "playful",
      text: "Khoa học chưa chứng minh được, nhưng anh chắc chắn 100% rằng chỉ cần nghĩ tới em là IQ hạnh phúc của anh tăng vọt."
    },
    {
      id: 27,
      category: "playful",
      text: "Hôm nay em đã uống đủ nước chưa, đã ăn ngon chưa, và đã biết là anh đang nhớ em rất nhiều chưa?"
    },

    // --- DỖ DÀNH / ÔM ẤP (comfort) ---
    {
      id: 28,
      category: "comfort",
      text: "Hôm nay em đã cố gắng rất nhiều rồi. Nếu thấy mệt quá thì tạm dừng lại một chút, có anh ở đây ôm em rồi nè."
    },
    {
      id: 29,
      category: "comfort",
      text: "Em không cần lúc nào cũng phải mạnh mẽ đâu. Những lúc yếu lòng hay muốn khóc, cứ tựa vào vai anh nhé, anh lúc nào cũng sẵn sàng."
    },
    {
      id: 30,
      category: "comfort",
      text: "Dù chuyện hôm nay có hơi không như ý một chút, em vẫn là người tuyệt vời nhất trong mắt anh. Mọi chuyện rồi sẽ ổn thôi."
    },
    {
      id: 31,
      category: "comfort",
      text: "Đừng tự trách bản thân vì những chuyện nhỏ nhặt nhé em. Em xứng đáng được đối xử dịu dàng — đặc biệt là từ chính em."
    },
    {
      id: 32,
      category: "comfort",
      text: "Nếu ngoài kia có ai làm em buồn, cứ kể anh nghe. Anh không chỉ nghe đâu, anh còn bênh em vô điều kiện luôn."
    },
    {
      id: 33,
      category: "comfort",
      text: "Hít một hơi thật sâu, thả lỏng vai ra nào. Em đã làm rất tốt rồi, giờ hãy tự thưởng cho mình một giấc ngủ thật ngon hoặc một buổi tối thật chill nhé."
    },
    {
      id: 34,
      category: "comfort",
      text: "Dù em có đang ở tâm trạng nào — vui vẻ, cáu kỉnh hay chỉ muốn im lặng — anh vẫn luôn thương em trọn vẹn như vậy."
    },
    {
      id: 35,
      category: "comfort",
      text: "Những ngày mưa chỉ làm cầu vồng sau đó thêm rực rỡ thôi. Còn trong lúc chờ trời tạnh, để anh che ô cho em nhé."
    },
    {
      id: 36,
      category: "comfort",
      text: "Nhắn cho anh một chữ thôi bất cứ khi nào em cần: \"Anh ơi\". Anh sẽ có mặt nhanh nhất có thể."
    }
  ]
};
