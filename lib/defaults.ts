// Default content. Used to seed the database on first run and as a fallback
// when the database is unreachable (e.g. during a build without MySQL).
import type { Education, L, ListId, Profile, Seo, UiStrings } from './types';

export const DEFAULT_PROFILE: Profile = {
  nickname: 'Genta',
  fullName: { vi: 'Phạm Huỳnh Ngọc Hiếu', en: 'Pham Huynh Ngoc Hieu' },
  birthDate: '1998-10-20',
  role: { vi: 'Web Developer · Vận hành Game', en: 'Web Developer · Game Operations' },
  roleShort: { vi: 'Web Dev · Game Ops', en: 'Web Dev · Game Ops' },
  location: { vi: 'TP. Hồ Chí Minh', en: 'Ho Chi Minh City' },
  tagline: {
    vi: 'Tôi xây dựng website và hệ thống, đồng thời mong muốn phát triển sự nghiệp ở vị trí Vận hành Game. Tôi luôn nỗ lực học hỏi mỗi ngày để làm tốt công việc được giao và đóng góp nhiều hơn cho tập thể.',
    en: 'I build websites and systems, and I am looking to grow my career in Game Operations. I make an effort to learn every day so that I can do my work well and contribute more to the team.',
  },
  mainGame: 'Counter-Strike 2',
  status: { vi: 'Đang online', en: 'Online' },
  avatar: '/media/seed-avatar.webp',
};

export const DEFAULT_EDUCATION: Education = {
  school: { vi: 'Trường Cao đẳng Công nghệ Thủ Đức', en: 'Thu Duc College of Technology' },
  degree: { vi: 'Cao đẳng', en: 'College diploma' },
  faculty: { vi: 'Công nghệ Thông tin', en: 'Information Technology' },
  major: { vi: 'Lập trình Web', en: 'Web Programming' },
  period: '2016 - 2019',
};

export const DEFAULT_SEO: Seo = {
  siteUrl: 'https://genta.click',
  siteName: 'Genta Phạm',
  title: { vi: 'Genta Phạm — Vận hành Game & Web Developer', en: 'Genta Pham — Game Operations & Web Developer' },
  description: {
    vi: 'Portfolio của Genta (Phạm Huỳnh Ngọc Hiếu): kinh nghiệm vận hành game tại KKSoft, GOSU, DzoGame, VNG, kỹ năng, học vấn và thông tin liên hệ.',
    en: 'Portfolio of Genta (Pham Huynh Ngoc Hieu): game operations experience at KKSoft, GOSU, DzoGame and VNG, skills, education and contact details.',
  },
  keywords: {
    vi: 'Genta, Genta Phạm, Phạm Huỳnh Ngọc Hiếu, vận hành game, game operations, web developer, portfolio',
    en: 'Genta, Genta Pham, Pham Huynh Ngoc Hieu, game operations, web developer, portfolio',
  },
  ogImage: '/media/seed-og.jpg',
  ogImageAlt: { vi: 'Genta — Phạm Huỳnh Ngọc Hiếu', en: 'Genta — Pham Huynh Ngoc Hieu' },
  facebookAppId: '',
  googleVerification: '',
  indexable: true,
};

export const DEFAULT_UI: UiStrings = {
  'nav.profile': { vi: 'Hồ sơ', en: 'Profile' },
  'nav.career': { vi: 'Kinh nghiệm', en: 'Experience' },
  'nav.loadout': { vi: 'Sở thích', en: 'Loadout' },
  'nav.partners': { vi: 'Đối tác', en: 'Partners' },
  'nav.contact': { vi: 'Liên hệ', en: 'Contact' },
  'a11y.theme': { vi: 'Đổi giao diện sáng / tối', en: 'Toggle light / dark mode' },
  'a11y.sound': { vi: 'Bật / tắt nhạc nền và âm thanh', en: 'Turn music and sounds on / off' },
  'a11y.motion': { vi: 'Bật / tắt hiệu ứng chuyển động', en: 'Turn motion effects on / off' },
  'a11y.lang': { vi: 'Chọn ngôn ngữ', en: 'Choose language' },
  'a11y.skip': { vi: 'Bỏ qua đến nội dung', en: 'Skip to content' },

  'hero.ready': { vi: 'Player 1 đã sẵn sàng', en: 'Player 1 ready' },
  'hero.greeting': { vi: 'Xin chào, tôi là', en: "Hi, I'm" },
  'hero.cta.profile': { vi: 'Xem hồ sơ', en: 'View profile' },
  'hero.cta.contact': { vi: 'Liên hệ với tôi', en: 'Contact me' },

  'card.class': { vi: 'Class', en: 'Class' },
  'card.level': { vi: 'Cấp', en: 'Level' },
  'card.levelUp': { vi: 'Lên cấp {level} sau {days} ngày', en: 'Level {level} in {days} days' },
  'card.base': { vi: 'Căn cứ', en: 'Base' },
  'card.main': { vi: 'Main game', en: 'Main game' },
  'card.status': { vi: 'Trạng thái', en: 'Status' },

  'profile.kicker': { vi: '01 // Hồ sơ', en: '01 // Profile' },
  'profile.title': { vi: 'Hồ sơ nhân vật', en: 'Character Sheet' },
  'profile.lead': {
    vi: 'Đôi nét về con người tôi: tôi là ai, tính cách ra sao và điều gì thúc đẩy tôi tiến lên mỗi ngày.',
    en: 'A little about me: who I am, what I am like, and what drives me forward every day.',
  },
  'profile.about': { vi: 'Giới thiệu', en: 'About' },
  'profile.info': { vi: 'Thông tin', en: 'Info' },
  'profile.perks': { vi: 'Đặc điểm', en: 'Perks' },
  'perk.buff': { vi: 'Buff', en: 'Buff' },
  'perk.debuff': { vi: 'Debuff', en: 'Debuff' },

  'career.kicker': { vi: '02 // Kinh nghiệm', en: '02 // Experience' },
  'career.title': { vi: 'Kinh nghiệm & Kỹ năng', en: 'Experience & Skills' },
  'career.lead': {
    vi: 'Hành trình làm việc của tôi trong ngành game và công nghệ, cùng những kỹ năng tôi tích lũy được qua từng vị trí.',
    en: 'My journey working in the game and technology industry, along with the skills I have built up in each role.',
  },
  'career.experience': { vi: 'Kinh nghiệm làm việc', en: 'Work experience' },
  'career.skills': { vi: 'Kỹ năng', en: 'Skills' },
  'career.education': { vi: 'Trình độ học vấn', en: 'Education' },
  'career.present': { vi: 'Hiện tại', en: 'Present' },
  'career.game': { vi: 'Game', en: 'Game' },
  'edu.degree': { vi: 'Hệ đào tạo', en: 'Degree' },
  'edu.faculty': { vi: 'Khoa', en: 'Faculty' },
  'edu.major': { vi: 'Chuyên ngành', en: 'Major' },

  'loadout.kicker': { vi: '03 // Loadout', en: '03 // Loadout' },
  'loadout.title': { vi: 'Game & Sở thích', en: 'Games & Hobbies' },
  'loadout.lead': {
    vi: 'Những tựa game và thói quen giúp tôi thư giãn, nạp lại năng lượng và giữ lửa đam mê sau giờ làm việc.',
    en: 'The games and habits that help me relax, recharge and keep the passion burning after work.',
  },
  'loadout.games': { vi: 'Game yêu thích', en: 'Favorite games' },
  'loadout.hobbies': { vi: 'Sở thích', en: 'Hobbies' },

  'partners.kicker': { vi: '04 // Đối tác', en: '04 // Partners' },
  'partners.title': { vi: 'Dịch vụ tôi đề xuất', en: 'Services I Recommend' },
  'partners.lead': {
    vi: 'Đây là bộ công cụ tôi đề xuất cho những ai muốn tự triển khai và vận hành website: từ thuê máy chủ, đăng ký tên miền, quản lý server cho đến tích hợp thanh toán tự động. Mỗi dịch vụ đảm nhận một mắt xích, kết hợp lại thành một hệ thống hoàn chỉnh.',
    en: 'This is the toolkit I recommend to anyone who wants to deploy and run their own website: from renting a server and registering a domain to managing the server and integrating automated payments. Each service covers one link in the chain, and together they form a complete system.',
  },
  'partners.visit': { vi: 'Ghé thăm', en: 'Visit' },
  'partners.slot': { vi: 'Slot', en: 'Slot' },
  'partners.disclosure': {
    vi: 'Lưu ý: đây là các liên kết tiếp thị (affiliate). Khi bạn đăng ký qua liên kết, tôi có thể nhận hoa hồng mà bạn không phải trả thêm chi phí.',
    en: 'Note: these are affiliate links. If you sign up through them, I may earn a commission at no extra cost to you.',
  },

  'contact.kicker': { vi: '05 // Liên hệ', en: '05 // Contact' },
  'contact.title': { vi: 'Kết nối với tôi', en: 'Get in Touch' },
  'contact.lead': {
    vi: 'Bạn là nhà tuyển dụng đang tìm ứng viên, hay khách hàng cần tư vấn về website và các dịch vụ ở trên? Hãy gọi điện, gửi email hoặc nhắn tin qua Facebook, Steam cho tôi, tôi sẽ phản hồi trong thời gian sớm nhất.',
    en: "Are you a recruiter looking for a candidate, or a customer who needs advice on websites and the services above? Call, email or message me on Facebook or Steam and I'll get back to you as soon as I can.",
  },
  'contact.copy': { vi: 'Sao chép', en: 'Copy' },
  'contact.copied': { vi: 'Đã chép!', en: 'Copied!' },

  'footer.tagline': { vi: 'GG WP — cảm ơn bạn đã ghé thăm!', en: 'GG WP — thanks for stopping by!' },
  'footer.top': { vi: 'Lên đầu trang', en: 'Back to top' },
};

const l = (vi: string, en: string): L => ({ vi, en });

/** Seed rows per collection, in display order. */
export const DEFAULT_LISTS: Record<ListId, Record<string, unknown>[]> = {
  info: [
    { label: l('Họ và tên', 'Full name'), value: l('Phạm Huỳnh Ngọc Hiếu', 'Pham Huynh Ngoc Hieu') },
    { label: l('Biệt danh', 'Nickname'), value: l('Genta', 'Genta') },
    { label: l('Ngày sinh', 'Date of birth'), value: l('20/10/1998', 'October 20, 1998') },
    { label: l('Nơi sinh sống', 'Location'), value: l('TP. Hồ Chí Minh', 'Ho Chi Minh City') },
    { label: l('Quốc tịch', 'Nationality'), value: l('Việt Nam', 'Vietnamese') },
    { label: l('Dân tộc', 'Ethnicity'), value: l('Kinh', 'Kinh') },
    { label: l('Tôn giáo', 'Religion'), value: l('Phật giáo', 'Buddhism') },
    { label: l('Vị trí ứng tuyển', 'Applying for'), value: l('Vận hành Game', 'Game Operations') },
  ],
  bio: [
    {
      title: l('Về tôi', 'About me'),
      text: l(
        'Tôi là Phạm Huỳnh Ngọc Hiếu, thường được mọi người gọi là Genta. Tôi sinh năm 1998 và hiện đang sinh sống tại TP. Hồ Chí Minh. Tôi là người ham học hỏi, luôn chủ động trau dồi kiến thức mới để hoàn thiện bản thân và làm tốt hơn công việc của mình mỗi ngày.',
        'My name is Pham Huynh Ngoc Hieu, and most people know me as Genta. I was born in 1998 and currently live in Ho Chi Minh City. I enjoy learning and actively seek out new knowledge so that I can keep improving and do my work a little better every day.',
      ),
    },
    {
      title: l('Phong cách làm việc', 'How I work'),
      text: l(
        'Tôi có thiên hướng hướng nội nên thường lắng nghe và quan sát kỹ trước khi đưa ra ý kiến. Trong công việc, tôi chú trọng sự tập trung, cẩn thận và tinh thần trách nhiệm. Tôi cũng luôn sẵn lòng hỗ trợ đồng nghiệp trong khả năng của mình, vì tôi tin rằng một tập thể chỉ phát triển khi mọi người cùng giúp nhau tiến bộ.',
        'I am naturally introverted, so I tend to listen and observe carefully before sharing my view. At work, I value focus, care and a strong sense of responsibility. I am also always glad to support my colleagues as best I can, because I believe a team only grows when its members help each other improve.',
      ),
    },
    {
      title: l('Mục tiêu', 'Career objective'),
      text: l(
        'Tôi mong muốn phát triển sâu hơn về chuyên môn trong lĩnh vực vận hành sản phẩm game, kiểm thử và phân tích dữ liệu nhằm tối ưu trải nghiệm người dùng. Tôi không ngừng học hỏi, cập nhật công nghệ mới và nâng cao kỹ năng để đóng góp hiệu quả vào quá trình phát triển sản phẩm.',
        'I want to deepen my expertise in game product operations, testing and data analysis in order to optimize the user experience. I keep learning, stay up to date with new technology and sharpen my skills so that I can contribute effectively to product development.',
      ),
    },
  ],
  perks: [
    {
      kind: 'buff',
      name: l('Ham học hỏi', 'Lifelong Learner'),
      desc: l(
        'Luôn chủ động nâng cao bản thân và cập nhật kiến thức mới. Gặp điều chưa biết, tôi xem đó là cơ hội để học thêm.',
        'Always proactively improving and picking up new knowledge. When I meet something unfamiliar, I see it as a chance to learn.',
      ),
    },
    {
      kind: 'buff',
      name: l('Hỗ trợ đồng đội', 'Team Support'),
      desc: l(
        'Sẵn sàng giúp đỡ mọi người trong khả năng của mình, không ngại chia sẻ những gì mình biết với đồng đội.',
        'Ready to help others as best I can, and happy to share what I know with teammates.',
      ),
    },
    {
      kind: 'buff',
      name: l('Hướng nội', 'Introvert'),
      desc: l(
        'Ít nói nhưng chịu lắng nghe và quan sát. Tôi làm việc tập trung, tỉ mỉ và giữ được sự điềm tĩnh.',
        'Quiet, but a good listener and observer. I work with focus, attention to detail and a calm head.',
      ),
    },
    {
      kind: 'debuff',
      name: l('Chịu nóng kém', 'Heat Sensitive'),
      desc: l(
        'Không chịu được thời tiết nóng bức. Hiệu suất cao nhất là khi ngồi trong phòng máy lạnh mát mẻ.',
        "Can't stand hot weather. Peak performance happens in a cool, air-conditioned room.",
      ),
    },
  ],
  experiences: [
    {
      company: l('Công ty TNHH Phần mềm KKSoft', 'KKSoft Software Co., Ltd.'),
      title: l('Vận hành Game', 'Game Operations'),
      from: '06/2026',
      to: '11/2026',
      game: 'TS3 Chiến Thần Ký',
    },
    {
      company: l('Công ty Kỹ thuật Công nghệ Blue Dream', 'Blue Dream Technology Engineering Company'),
      title: l('Tester & Web Dev', 'Tester & Web Developer'),
      from: '09/2025',
      to: '05/2026',
      game: '',
    },
    {
      company: l('Công ty Cổ phần Trực tuyến GOSU', 'GOSU Online Corporation'),
      title: l('Vận hành Game', 'Game Operations'),
      from: '07/2024',
      to: '08/2025',
      game: 'Huyền Thoại Nhẫn Giả, Đỉnh Phong Tam Quốc',
    },
    {
      company: l('Công ty TNHH DzoGame', 'DzoGame Co., Ltd.'),
      title: l('Hỗ trợ Vận hành & Tester', 'Operations Support & Tester'),
      from: '09/2020',
      to: '06/2024',
      game: 'Tam Quốc Chí 2D',
    },
    {
      company: l('Công ty Cổ phần Tập đoàn VNG', 'VNG Corporation'),
      title: l('Cộng tác viên (GS5)', 'Collaborator (GS5)'),
      from: '04/2017',
      to: '04/2019',
      game: 'Crossfire Legends',
    },
  ],
  skills: [
    { name: l('Áp dụng AI vào công việc', 'Applying AI at work'), level: 88 },
    { name: l('Tin học văn phòng', 'Office software'), level: 83 },
    { name: l('Làm việc độc lập & nhóm', 'Independent & team work'), level: 88 },
    { name: l('Chịu được áp lực cao', 'Working under pressure'), level: 70 },
    { name: l('Tổ chức sự kiện game', 'Game event planning'), level: 80 },
    { name: l('Sáng tạo nội dung', 'Content creation'), level: 88 },
  ],
  games: [
    {
      name: 'Counter-Strike 2',
      genre: l('FPS chiến thuật', 'Tactical FPS'),
      note: l(
        'Tựa game tôi gắn bó nhiều nhất. Mỗi round đấu là một bài toán về kỹ năng ngắm bắn, phối hợp đồng đội và đọc chiến thuật của đối thủ.',
        "The game I've stuck with the most. Every round is a puzzle of aim, teamwork and reading the opponent's tactics.",
      ),
    },
    {
      name: 'Delta Force',
      genre: l('Bắn súng chiến thuật', 'Tactical Shooter'),
      note: l(
        'Chiến trường quy mô lớn với nhịp độ cao. Tôi thích cảm giác phối hợp cùng đồng đội và phải xoay chuyển chiến thuật liên tục.',
        'Large-scale, fast-paced battlefields. I enjoy coordinating with the squad and constantly adapting tactics.',
      ),
    },
    {
      name: 'Anime Games',
      genre: l('Phong cách Anime', 'Anime Style'),
      note: l(
        'Là fan anime nên tôi rất mê các tựa game có đồ họa và cốt truyện mang phong cách anime, nơi nhân vật và thế giới được chăm chút kỹ lưỡng.',
        'As an anime fan, I love games with anime-style art and storytelling, where characters and worlds are crafted with care.',
      ),
    },
  ],
  hobbies: [
    {
      icon: 'anime',
      label: l('Xem anime', 'Watching anime'),
      desc: l(
        'Cách tôi thư giãn sau giờ làm việc. Tôi yêu thích những bộ như One Piece, Naruto, Fairy Tail với các câu chuyện về sự nỗ lực và tình đồng đội.',
        'How I unwind after work. I love series such as One Piece, Naruto and Fairy Tail, with their stories of perseverance and friendship.',
      ),
    },
    {
      icon: 'music',
      label: l('Nghe nhạc', 'Listening to music'),
      desc: l(
        'Âm nhạc đi cùng tôi khi làm việc lẫn khi nghỉ ngơi, giúp tôi tập trung và giữ tinh thần thoải mái.',
        'Music keeps me company at work and at rest, helping me focus and stay relaxed.',
      ),
    },
    {
      icon: 'game',
      label: l('Chơi game', 'Gaming'),
      desc: l(
        'Vừa là sở thích, vừa là cách tôi rèn phản xạ, tư duy chiến thuật và tinh thần đồng đội.',
        'Both a hobby and a way to sharpen my reflexes, tactical thinking and team spirit.',
      ),
    },
  ],
  partners: [
    {
      name: 'BNIX',
      url: 'https://my.bnix.one/aff.php?aff=72',
      category: l('Mua VPS / Domain', 'VPS / Domain'),
      desc: l(
        'Nơi đăng ký VPS và tên miền để đưa website của bạn lên Internet. Phù hợp khi bạn cần máy chủ riêng cho website, dự án cá nhân, công cụ nội bộ hoặc hệ thống của doanh nghiệp.',
        'A place to get a VPS and domain name to put your website online. A good fit when you need your own server for a website, personal project, internal tool or business system.',
      ),
      tags: 'VPS, Domain, Hosting',
    },
    {
      name: 'FlashPanel',
      url: 'https://flashpanel.io?ref=CTBCKC',
      category: l('Panel quản lý VPS', 'VPS Control Panel'),
      desc: l(
        'Bảng điều khiển giúp bạn quản lý VPS, cài đặt và vận hành website ngay trên giao diện web. Phù hợp khi bạn muốn tiết kiệm thời gian và không muốn thao tác nhiều với dòng lệnh phức tạp.',
        'A control panel for managing your VPS, setting up and running websites right from a web UI. A good fit when you want to save time and avoid complex command-line work.',
      ),
      tags: 'Server, Panel, Deploy',
    },
    {
      name: 'Pay2S',
      url: 'https://pay2s.vn/?aff=2007',
      category: l('API Ngân hàng', 'Banking API'),
      desc: l(
        'Dịch vụ API ngân hàng để tích hợp vào website hoặc ứng dụng, giúp tự động xác nhận giao dịch chuyển khoản. Phù hợp cho shop online và các hệ thống cần xử lý thanh toán tự động.',
        'A banking API service to integrate into your website or app, confirming bank transfers automatically. A good fit for online shops and systems that need automated payment handling.',
      ),
      tags: 'API, Payment, Banking',
    },
  ],
  contacts: [
    {
      type: 'phone',
      label: l('Số điện thoại', 'Phone'),
      display: '0777.66.1179',
      href: 'tel:+84777661179',
      action: l('Gọi ngay', 'Call now'),
      copy: '0777.66.1179',
    },
    {
      type: 'email',
      label: l('Email', 'Email'),
      display: 'gentapham@gmail.com',
      href: 'mailto:gentapham@gmail.com',
      action: l('Gửi email', 'Send email'),
      copy: 'gentapham@gmail.com',
    },
    {
      type: 'facebook',
      label: l('Facebook', 'Facebook'),
      display: 'mynameisgenta',
      href: 'https://www.facebook.com/mynameisgenta/',
      action: l('Mở Facebook', 'Open Facebook'),
      copy: 'https://www.facebook.com/mynameisgenta/',
    },
    {
      type: 'steam',
      label: l('Steam', 'Steam'),
      display: 'mynameisgenta',
      href: 'https://steamcommunity.com/id/mynameisgenta',
      action: l('Xem hồ sơ Steam', 'View Steam profile'),
      copy: 'https://steamcommunity.com/id/mynameisgenta',
    },
  ],
};
