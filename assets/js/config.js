/**
 * NEXTGEN DIGITAL SANCTUARY — CẤU HÌNH TẬP TRUNG
 * Mọi thông tin profile, ảnh, danh sách nhạc và liên kết được khai báo tại đây.
 */
window.NEXTGEN_CONFIG = Object.freeze({
  brand: {
    name: "NextGen",
    username: "@nextgen",
    role: "Digital Creator / Developer / Automation",
    sanctuaryName: "NEXTGEN DIGITAL SANCTUARY",
    bio: "Xây dựng các hệ thống tự động hóa, công cụ tùy biến hiệu năng cao và không gian âm nhạc cá nhân.",
    timezone: "Asia/Ho_Chi_Minh"
  },

  media: {
    // 3A. Ảnh trang trí / cover image riêng biệt (không dùng làm background toàn trang)
    coverUrl: "https://github.com/NextGenSudo/Image/raw/refs/heads/main/8efcde91a7c0b19e339ded046ff70c95.jpg",

    // 3B. Avatar chính
    avatarUrl: "https://github.com/NextGenSudo/Image/raw/refs/heads/main/6f667156c9b89129284dcbb1f2b7a749.jpg",

    // 3C. Đúng 6 ảnh background xoay vòng toàn trang
    backgrounds: [
      "https://github.com/NextGenSudo/Image/raw/refs/heads/main/24d0d0f64e1c0149a43a76954b9b0e84.jpg",
      "https://github.com/NextGenSudo/Image/raw/refs/heads/main/5ff0cdf57e9de18842ba0e3f4f42cd46.jpg",
      "https://github.com/NextGenSudo/Image/raw/refs/heads/main/abc3d13e7b2064a876a9639777907076.jpg",
      "https://github.com/NextGenSudo/Image/raw/refs/heads/main/bb2b9ada14d82dd1553edaec1a89c25c.jpg",
      "https://github.com/NextGenSudo/Image/raw/refs/heads/main/e31ebf36d7ef26213061e0c5198898b1.jpg",
      "https://github.com/NextGenSudo/Image/raw/refs/heads/main/ff53b342a58caf7c9d3396a09daa06a9.jpg"
    ],

    backgroundIntervalMs: 60000
  },

  // 3D. Đúng 5 file .m4a (metadata hiển thị định dạng từ tên file, dễ chỉnh sửa)
  playlist: [
    {
      id: "track-1",
      displayName: "2 The Gioi X Giay Cao Got Mau Do",
      sourceLabel: "2thegioixgiaycaogotmaudo.m4a",
      url: "https://github.com/NextGenSudo/Music/raw/refs/heads/main/2thegioixgiaycaogotmaudo.m4a"
    },
    {
      id: "track-2",
      displayName: "Duyen Am",
      sourceLabel: "duyenam.m4a",
      url: "https://github.com/NextGenSudo/Music/raw/refs/heads/main/duyenam.m4a"
    },
    {
      id: "track-3",
      displayName: "Gai Tay Goc Viet",
      sourceLabel: "gaitaygocviet.m4a",
      url: "https://github.com/NextGenSudo/Music/raw/refs/heads/main/gaitaygocviet.m4a"
    },
    {
      id: "track-4",
      displayName: "Lo Thuong 1 Nguoi",
      sourceLabel: "lothuong1nguoi.m4a",
      url: "https://github.com/NextGenSudo/Music/raw/refs/heads/main/lothuong1nguoi.m4a"
    },
    {
      id: "track-5",
      displayName: "Nang X Gio",
      sourceLabel: "nangxgio.m4a",
      url: "https://github.com/NextGenSudo/Music/raw/refs/heads/main/nangxgio.m4a"
    }
  ],

  discord: {
    label: "DISCORD // nextgen",
    statusText: "Online / Available",
    note: "Trạng thái hiển thị tĩnh cấu hình tại site (chưa kết nối Discord Gateway/API realtime)."
  },

  dossier: {
    summary:
      "NextGen phát triển các luồng tự động hóa, tiện ích gọn nhẹ và giao diện web hướng đến sự rõ ràng, tốc độ phản hồi ổn định và trải nghiệm sử dụng thực tế trên cả thiết bị di động lẫn máy tính.",
    metadata: [
      { term: "Focus", detail: "Automation pipelines, custom utilities & interactive digital spaces" },
      { term: "Expertise", detail: "Workflow automation, backend services, web interfaces & scripting" },
      { term: "Philosophy", detail: "Ưu tiên sự tinh gọn, tính ứng dụng cao và chi tiết hoàn thiện trước hiệu ứng dư thừa" }
    ]
  },

  expertise: [
    {
      glyph: "⌁",
      title: "Automation & Tools",
      description: "Thiết kế quy trình tự động hóa và công cụ hỗ trợ thao tác lặp lại một cách nhất quán.",
      meta: "WORKFLOWS & UTILITIES"
    },
    {
      glyph: "⌬",
      title: "Backend Systems",
      description: "Xây dựng dịch vụ nền, xử lý dữ liệu và kết nối luồng thông tin ổn định.",
      meta: "SERVICES & LOGIC"
    },
    {
      glyph: "◈",
      title: "Web Development",
      description: "Phát triển giao diện web responsive, tối ưu khả năng đọc và tốc độ tải trên trình duyệt.",
      meta: "RESPONSIVE INTERFACE"
    },
    {
      glyph: "⟡",
      title: "Scripting",
      description: "Viết script tùy chỉnh linh hoạt giúp kết nối tác vụ và điều khiển quy trình nhanh chóng.",
      meta: "CUSTOM SCRIPTS"
    },
    {
      glyph: "✦",
      title: "Digital Experience",
      description: "Định hình nhận diện số có chiều sâu, chuyển động có chừng mực và tương tác trực quan.",
      meta: "IDENTITY & MOTION"
    }
  ],

  // Thay thế các placeholder dưới đây bằng liên kết thực tế của bạn trước khi xuất bản
  connections: [
    {
      name: "GitHub",
      handle: "@nextgen",
      description: "Open-source repositories & scripts.",
      url: "YOUR_GITHUB_URL"
    },
    {
      name: "Discord",
      handle: "nextgen",
      description: "Direct communication & community.",
      url: "YOUR_DISCORD_INVITE"
    },
    {
      name: "Digital Sanctuary",
      handle: "nextgen.dev",
      description: "Personal hub & interactive archive.",
      url: "YOUR_WEBSITE_URL"
    }
  ],

  storageKeys: {
    volume: "nextgen_sanctuary_volume_v1",
    trackIndex: "nextgen_sanctuary_track_index_v1"
  }
});
