// Ảnh & video kỷ niệm các chuyến đi (tối ưu dạng WebP / WebM).
// Bạn có thể chỉnh sửa lời nhắn (note) hoặc thêm/bớt ảnh trong mảng media của từng địa điểm.
window.travelMemories = [
  {
    name: "Pattaya",
    image: "picture/travel/pattaya.webp",
    note: "Những ngày đầu tiên cùng nhau đặt chân đến Thái Lan — khởi đầu cho hành trình đi muôn nơi.",
    sample: false,
    media: [
      { type: "image", src: "picture/travel/pattaya.webp", caption: "Kỷ niệm chuyến đi Pattaya cùng nhau" }
    ]
  },
  {
    name: "Băng Cốc",
    image: "picture/travel/bang-coc.webp",
    note: "Khoảnh khắc đáng nhớ trên chuyến tàu ở Băng Cốc — rộn ràng và đầy ắp kỷ niệm.",
    sample: false,
    media: [
      { type: "video", src: "picture/travel/bang-coc.webm", poster: "picture/travel/bang-coc.webp", caption: "Video kỷ niệm tại Băng Cốc" }
    ]
  },
  {
    name: "Tam Đảo",
    image: "picture/travel/tam-dao.webp",
    note: "Một buổi chiều se lạnh ở Tam Đảo, chỉ cần đứng cạnh nhau là thấy ấm áp.",
    sample: false,
    media: [
      { type: "image", src: "picture/travel/tam-dao.webp", caption: "Chiều mây gió ở Tam Đảo" }
    ]
  },
  {
    name: "Ninh Bình",
    image: "picture/travel/ninh-binh.webp",
    note: "Xuôi thuyền giữa non nước Ninh Bình — bình yên đến lạ khi có người thương ngồi bên cạnh.",
    sample: false,
    media: [
      { type: "image", src: "picture/travel/ninh-binh.webp", caption: "Du ngoạn non nước Ninh Bình" }
    ]
  },
  {
    name: "Đà Nẵng · Hội An",
    image: "picture/travel/da-nang.webp",
    note: "Từ biển xanh Đà Nẵng, đêm Cầu Rồng rực rỡ đến ly nước Mót giữa phố cổ Hội An — chuyến đi ngập tràn kỷ niệm.",
    sample: false,
    media: [
      { type: "image", src: "picture/travel/da-nang.webp", caption: "Khoảnh khắc ngọt ngào bên biển Đà Nẵng" },
      { type: "image", src: "picture/travel/da-nang-2.webp", caption: "Nắng gió trên bãi biển Đà Nẵng" },
      { type: "image", src: "picture/travel/da-nang-3.webp", caption: "Cầu Rồng lung linh về đêm" },
      { type: "image", src: "picture/travel/da-nang-4.webp", caption: "Dạo bước bên bờ sông Hàn" },
      { type: "image", src: "picture/travel/hoi-an.webp", caption: "Thưởng thức trà Mót giữa phố cổ Hội An" }
    ]
  },
  {
    name: "Quy Nhơn",
    image: "picture/travel/quy-nhon.webp",
    note: "Hoàng hôn rực rỡ và làn nước biển trong xanh ở Quy Nhơn — một trong những chuyến đi đẹp nhất của hai đứa.",
    sample: false,
    media: [
      { type: "image", src: "picture/travel/quy-nhon.webp", caption: "Hoàng hôn trên biển Quy Nhơn" },
      { type: "video", src: "picture/travel/quy-nhon-video.webm", poster: "picture/travel/quy-nhon-video-poster.webp", caption: "Video nắm tay nhau bước xuống biển Quy Nhơn" },
      { type: "image", src: "picture/travel/quy-nhon-2.webp", caption: "Vui đùa giữa làn nước biển xanh mát" }
    ]
  },
  {
    name: "Huế",
    image: "picture/travel/hue.webp",
    note: "Huế mộng mơ và dịu dàng — một miền thương để mỗi lần nhắc lại, chúng mình đều mỉm cười.",
    sample: false,
    media: [
      { type: "image", src: "picture/travel/hue.webp", caption: "Kỷ niệm tại Cố đô Huế" }
    ]
  },
  {
    name: "Hạ Long",
    image: "picture/travel/ha-long.webp",
    note: "Biển xanh, trời rộng và những ngày nghỉ trọn vẹn tiếng cười ở Hạ Long.",
    sample: false,
    media: [
      { type: "image", src: "picture/travel/ha-long.webp", caption: "Chuyến đi biển Hạ Long" }
    ]
  },
  {
    name: "Hà Nội",
    image: "picture/travel/ha-noi.webp",
    note: "Hà Nội — nơi lưu giữ bao buổi hẹn hò dịu dàng và cũng là nơi chúng mình viết tiếp chương mới.",
    sample: false,
    media: [
      { type: "image", src: "picture/travel/ha-noi.webp", caption: "Bó hoa hồng và nụ hôn ngọt ngào ở Hà Nội" },
      { type: "image", src: "picture/travel/ha-noi-2.webp", caption: "Một buổi tối hẹn hò tại Hà Nội" }
    ]
  }
];
