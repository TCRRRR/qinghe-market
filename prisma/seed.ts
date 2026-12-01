/**
 * 青禾集市 · 种子数据
 * 运行：pnpm db:seed（或在 prisma db push 之后执行）
 *
 * 演示账号（密码均为 123456，管理员为 admin123）：
 *   admin@qinghe.edu   管理员 🛡️
 *   linfan@qinghe.edu  林小满 🌻
 *   chenyu@qinghe.edu  陈屿 🐳
 *   suqing@qinghe.edu  苏晴 🍃
 *   zhouye@qinghe.edu  周野 🦊
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const daysAgo = (days: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 30, 0, 0);
  return d;
};

async function main() {
  console.log("🌱 清理旧数据…");
  await prisma.comment.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log("👤 创建用户…");
  const admin = await prisma.user.create({
    data: {
      email: "admin@qinghe.edu",
      name: "青禾管理员",
      password: await bcrypt.hash("admin123", 10),
      avatar: "🛡️",
      campus: "青禾大学 · 信息学院",
      bio: "维护集市秩序，也偶尔来淘点好东西。",
      role: "ADMIN",
      createdAt: daysAgo(120),
    },
  });
  const linfan = await prisma.user.create({
    data: {
      email: "linfan@qinghe.edu",
      name: "林小满",
      password: await bcrypt.hash("123456", 10),
      avatar: "🌻",
      campus: "青禾大学 · 新闻学院",
      bio: "大三，喜欢淘书和骑车逛校园。",
      createdAt: daysAgo(96),
    },
  });
  const chenyu = await prisma.user.create({
    data: {
      email: "chenyu@qinghe.edu",
      name: "陈屿",
      password: await bcrypt.hash("123456", 10),
      avatar: "🐳",
      campus: "青禾大学 · 计算机学院",
      bio: "数码爱好者，毕业前陆续清仓。",
      createdAt: daysAgo(88),
    },
  });
  const suqing = await prisma.user.create({
    data: {
      email: "suqing@qinghe.edu",
      name: "苏晴",
      password: await bcrypt.hash("123456", 10),
      avatar: "🍃",
      campus: "青禾大学 · 设计学院",
      bio: "手作 / 咖啡 / 摄影，偶尔出闲置。",
      createdAt: daysAgo(74),
    },
  });
  const zhouye = await prisma.user.create({
    data: {
      email: "zhouye@qinghe.edu",
      name: "周野",
      password: await bcrypt.hash("123456", 10),
      avatar: "🦊",
      campus: "青禾大学 · 体育学院",
      bio: "运动装备置换选手，东区 6 号楼常驻。",
      createdAt: daysAgo(53),
    },
  });

  console.log("🗂️ 创建分类…");
  const categoryData = [
    { name: "数码电子", slug: "digital", emoji: "💻", sort: 1 },
    { name: "图书教材", slug: "books", emoji: "📚", sort: 2 },
    { name: "生活用品", slug: "life", emoji: "🏠", sort: 3 },
    { name: "运动户外", slug: "sports", emoji: "🚲", sort: 4 },
    { name: "乐器文创", slug: "creative", emoji: "🎸", sort: 5 },
    { name: "服饰鞋包", slug: "fashion", emoji: "👟", sort: 6 },
  ];
  const categories: Record<string, string> = {};
  for (const item of categoryData) {
    const created = await prisma.category.create({ data: item });
    categories[item.slug] = created.id;
  }

  console.log("📦 创建闲置好物…");
  const listings = [
    {
      title: "iPad Air 5 · 64G 星空色",
      description:
        "大二买的，平时只用来记笔记和看课件，贴了类纸膜，边框无磕碰。配一支第三方触控笔和一个磨砂保护壳。电池健康 91%，考研结束准备换设备，所以出给需要的同学。\n\n图书馆或东区食堂都可以当面验机。",
      price: 2350,
      originalPrice: 4399,
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      emoji: "📱",
      gradient: 2,
      tags: "平板,Apple,学习",
      contact: "微信 xiaoyu_2026",
      campus: "东区 · 图书馆",
      views: 328,
      sellerId: chenyu.id,
      categoryId: categories.digital,
      days: 2,
    },
    {
      title: "罗技 MX Keys Mini 无线键盘",
      description:
        "灰白色，键帽无打油，蓝牙可连三台设备，Mac / Windows 都顺手。换了大键盘所以出掉，原装 Type-C 线和包装盒都还在。",
      price: 380,
      originalPrice: 699,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "⌨️",
      gradient: 7,
      tags: "键盘,罗技,办公",
      contact: "微信 suqing_design",
      campus: "西区 · 设计楼",
      views: 156,
      sellerId: suqing.id,
      categoryId: categories.digital,
      days: 3,
    },
    {
      title: "索尼 WH-1000XM4 头戴降噪耳机",
      description:
        "降噪和音质都在线，通勤、自习都很安静。耳罩去年官方换过新，功能一切正常。附收纳包、音频线。因为入了 AirPods Max 所以闲置。",
      price: 860,
      originalPrice: 2299,
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      emoji: "🎧",
      gradient: 3,
      tags: "耳机,降噪,索尼",
      contact: "QQ 773920114",
      campus: "北区 · 体育馆",
      views: 421,
      sellerId: zhouye.id,
      categoryId: categories.digital,
      days: 1,
    },
    {
      title: "27 寸 2K 显示器 · 宿舍神器",
      description:
        "AOC 27 寸 2K 75Hz，IPS 屏，接笔记本写代码很舒服。屏幕无坏点，带 HDMI 线和支架。毕业清仓，仅限校内自提，可送到宿舍楼下。",
      price: 620,
      originalPrice: 1099,
      condition: "GOOD",
      status: "RESERVED",
      emoji: "🖥️",
      gradient: 0,
      tags: "显示器,2K,桌搭",
      contact: "微信 chenyu_dev",
      campus: "东区 · 6 号楼",
      views: 210,
      sellerId: chenyu.id,
      categoryId: categories.digital,
      days: 5,
    },
    {
      title: "Kindle Paperwhite 4 · 8G",
      description:
        "墨水屏看小说不伤眼，背光正常，电池待机一个月左右。送一个磁吸保护套，屏幕有细微划痕，贴膜后不影响阅读。",
      price: 320,
      originalPrice: 998,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "📖",
      gradient: 4,
      tags: "Kindle,阅读,墨水屏",
      contact: "微信 suqing_design",
      campus: "西区 · 设计楼",
      views: 98,
      sellerId: suqing.id,
      categoryId: categories.digital,
      days: 8,
    },
    {
      title: "富士拍立得 mini 11 · 奶白色",
      description:
        "去年生日礼物，只用过两盒相纸，成色很新。送 10 张白边相纸和一个小挎包。适合拍照记录大学生活，出片很温柔。",
      price: 350,
      originalPrice: 599,
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      emoji: "📷",
      gradient: 5,
      tags: "拍立得,富士,摄影",
      contact: "QQ 773920114",
      campus: "北区 · 体育馆",
      views: 187,
      sellerId: zhouye.id,
      categoryId: categories.digital,
      days: 4,
    },
    {
      title: "考研数学一 真题 + 手写笔记全套",
      description:
        "刚上岸，资料全套出。包含 2010-2025 真题、660 题、李林四套卷，还有我整理的错题本和公式速记。笔记字迹工整，重点都标好了。",
      price: 45,
      originalPrice: 180,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "📚",
      gradient: 4,
      tags: "考研,数学,资料",
      contact: "微信 linxiaoman",
      campus: "南区 · 新闻楼",
      views: 76,
      sellerId: linfan.id,
      categoryId: categories.books,
      days: 6,
    },
    {
      title: "《算法导论》中文第三版",
      description:
        "正版书，只翻过前六章，无笔记无划线。学数据结构与算法很合适，书角轻微磕碰，不影响阅读。可以搭配我的课程笔记一起出。",
      price: 55,
      originalPrice: 128,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "📕",
      gradient: 1,
      tags: "算法,计算机,教材",
      contact: "微信 chenyu_dev",
      campus: "东区 · 计算机楼",
      views: 64,
      sellerId: chenyu.id,
      categoryId: categories.books,
      days: 9,
    },
    {
      title: "大学物理教材 + 习题册",
      description:
        "上下册加习题册，有一些铅笔笔记，可以擦掉。适合大一学弟学妹，两本一起 20 元，单本 12 元。",
      price: 20,
      originalPrice: 89,
      condition: "FAIR",
      status: "RESERVED",
      emoji: "📗",
      gradient: 6,
      tags: "物理,教材,大一",
      contact: "QQ 773920114",
      campus: "北区 · 体育馆",
      views: 33,
      sellerId: zhouye.id,
      categoryId: categories.books,
      days: 11,
    },
    {
      title: "雅思真题 4-18 合集 + 口语素材",
      description:
        "剑雅 4-18 全套，做了 4 套左右，其余接近全新。附赠自己整理的写作模板和口语题库，7.0 上岸资料。",
      price: 60,
      originalPrice: 260,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "📘",
      gradient: 2,
      tags: "雅思,英语,留学",
      contact: "微信 suqing_design",
      campus: "西区 · 咖啡角",
      views: 112,
      sellerId: suqing.id,
      categoryId: categories.books,
      days: 7,
    },
    {
      title: "小米台灯 Pro · 护眼版",
      description:
        "可以调色温和亮度，写作业不刺眼，底座有一点使用痕迹。宿舍书桌够用，带原装电源。搬宿舍带不走了。",
      price: 89,
      originalPrice: 199,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "💡",
      gradient: 4,
      tags: "台灯,小米,宿舍",
      contact: "微信 linxiaoman",
      campus: "南区 · 3 号楼",
      views: 145,
      sellerId: linfan.id,
      categoryId: categories.life,
      days: 3,
    },
    {
      title: "迷你电饭煲 1.2L · 一人食",
      description:
        "煮饭、煮粥、蒸蛋都行，宿舍限电也能用。内胆不粘涂层完好，已彻底清洁。送一个蒸笼和量杯。",
      price: 55,
      originalPrice: 139,
      condition: "GOOD",
      status: "SOLD",
      emoji: "🍳",
      gradient: 5,
      tags: "电饭煲,一人食,厨具",
      contact: "微信 suqing_design",
      campus: "西区 · 3 号楼",
      views: 88,
      sellerId: suqing.id,
      categoryId: categories.life,
      days: 15,
    },
    {
      title: "折叠小方桌 · 床上可用",
      description:
        "可以架在床上，也可以放地上当茶几。桌面结实，桌腿有防滑垫。考试周用来放电脑刚刚好。",
      price: 35,
      originalPrice: 99,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "🪑",
      gradient: 7,
      tags: "小桌,宿舍,收纳",
      contact: "微信 chenyu_dev",
      campus: "东区 · 6 号楼",
      views: 61,
      sellerId: chenyu.id,
      categoryId: categories.life,
      days: 10,
    },
    {
      title: "全身镜 160cm · 原木框",
      description:
        "租房时买的，原木色很百搭，照人不变形。需要自提，东区 6 号楼三楼，我可以帮忙搬下楼。",
      price: 70,
      originalPrice: 169,
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      emoji: "🪞",
      gradient: 0,
      tags: "镜子,租房,原木",
      contact: "QQ 773920114",
      campus: "东区 · 6 号楼",
      views: 133,
      sellerId: zhouye.id,
      categoryId: categories.life,
      days: 4,
    },
    {
      title: "捷安特 ATX 山地车 · 27 速",
      description:
        "骑了两年，定期保养，变速和刹车都刚调过。车架 M 码，适合 165-178cm。送车锁和打气筒。毕业出，可约在东门试骑。",
      price: 680,
      originalPrice: 1899,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "🚲",
      gradient: 6,
      tags: "自行车,捷安特,通勤",
      contact: "微信 chenyu_dev",
      campus: "东门 · 车棚",
      views: 502,
      sellerId: chenyu.id,
      categoryId: categories.sports,
      days: 1,
    },
    {
      title: "尤尼克斯羽毛球拍 · 4U",
      description:
        "NF 系列，4U 手感轻快，适合女生和初学者。拉了 24 磅线，手胶刚换。送两个球和拍套。",
      price: 260,
      originalPrice: 680,
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      emoji: "🏸",
      gradient: 2,
      tags: "羽毛球,尤尼克斯,运动",
      contact: "微信 linxiaoman",
      campus: "北区 · 体育馆",
      views: 174,
      sellerId: linfan.id,
      categoryId: categories.sports,
      days: 5,
    },
    {
      title: "瑜伽垫 + 泡沫轴 · 新手套装",
      description:
        "垫子 8mm 加厚，泡沫轴 30cm，都用得不多。适合在宿舍拉伸放松，打包一起出，不单卖。",
      price: 40,
      originalPrice: 120,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "🧘",
      gradient: 3,
      tags: "瑜伽,健身,拉伸",
      contact: "微信 suqing_design",
      campus: "西区 · 3 号楼",
      views: 52,
      sellerId: suqing.id,
      categoryId: categories.sports,
      days: 12,
    },
    {
      title: "迪卡侬 2 人速开帐篷",
      description:
        "露营季买的，只用过两次，防雨没问题。速开结构，一个人也能搭。收起来不大，宿舍柜子放得下。",
      price: 150,
      originalPrice: 399,
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      emoji: "⛺",
      gradient: 1,
      tags: "露营,帐篷,户外",
      contact: "QQ 773920114",
      campus: "北区 · 体育馆",
      views: 96,
      sellerId: zhouye.id,
      categoryId: categories.sports,
      days: 6,
    },
    {
      title: "雅马哈 F310 民谣吉他 · 41 寸",
      description:
        "大一社团招新时买的，后来忙起来就吃灰了。琴颈平直，弦距舒适，送琴包、变调夹、备用弦。可以现场试音。",
      price: 520,
      originalPrice: 1080,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "🎸",
      gradient: 4,
      tags: "吉他,雅马哈,乐器",
      contact: "微信 linxiaoman",
      campus: "南区 · 活动室",
      views: 388,
      sellerId: linfan.id,
      categoryId: categories.creative,
      days: 2,
    },
    {
      title: "手冲咖啡套装 · 全套入门",
      description:
        "V60 滤杯、分享壶、手摇磨豆机、电子秤，一套配齐。磨豆机刀盘状态好，出品稳定。送半包没喝完的豆子。",
      price: 120,
      originalPrice: 298,
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      emoji: "☕",
      gradient: 7,
      tags: "咖啡,手冲,生活方式",
      contact: "微信 suqing_design",
      campus: "西区 · 咖啡角",
      views: 141,
      sellerId: suqing.id,
      categoryId: categories.creative,
      days: 3,
    },
    {
      title: "Wacom CTL-472 数位板",
      description:
        "入门板绘够用，笔尖换了新的，板面有轻微使用痕迹。带原装笔、数据线，驱动可以去官网下。适合设计专业新生练手。",
      price: 260,
      originalPrice: 599,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "🎨",
      gradient: 5,
      tags: "数位板,画画,Wacom",
      contact: "微信 chenyu_dev",
      campus: "东区 · 计算机楼",
      views: 119,
      sellerId: chenyu.id,
      categoryId: categories.creative,
      days: 8,
    },
    {
      title: "盲盒手办 3 只打包 · 无重复",
      description:
        "抽重复了，三只都是新拆袋摆柜，配件和卡片齐全。不单出，打包带走更划算。可以送到宿舍楼下。",
      price: 99,
      originalPrice: 237,
      condition: "NEW",
      status: "SOLD",
      emoji: "🧸",
      gradient: 1,
      tags: "手办,盲盒,摆件",
      contact: "QQ 773920114",
      campus: "北区 · 体育馆",
      views: 67,
      sellerId: zhouye.id,
      categoryId: categories.creative,
      days: 18,
    },
    {
      title: "匡威 1970s 高帮 · 39 码",
      description:
        "米白色，穿了三四次，鞋底磨损很小。码数偏大半码，适合 38.5-39 的脚。鞋盒还在，可当面看鞋。",
      price: 180,
      originalPrice: 569,
      condition: "GOOD",
      status: "AVAILABLE",
      emoji: "👟",
      gradient: 0,
      tags: "匡威,帆布鞋,39码",
      contact: "微信 linxiaoman",
      campus: "南区 · 3 号楼",
      views: 203,
      sellerId: linfan.id,
      categoryId: categories.fashion,
      days: 4,
    },
    {
      title: "北面冲锋衣 · 男款 L 码",
      description:
        "黑色三合一冲锋衣，防风防水，内胆可拆。去年冬天买的，穿过一季，无破损。洗过一次，吊牌没了。",
      price: 420,
      originalPrice: 1299,
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      emoji: "🧥",
      gradient: 6,
      tags: "冲锋衣,北面,户外",
      contact: "微信 chenyu_dev",
      campus: "东区 · 6 号楼",
      views: 287,
      sellerId: chenyu.id,
      categoryId: categories.fashion,
      days: 5,
    },
  ];

  const createdListings: { id: string; title: string }[] = [];
  for (const item of listings) {
    const { days, sellerId, categoryId, ...data } = item;
    const created = await prisma.listing.create({
      data: {
        ...data,
        sellerId,
        categoryId,
        createdAt: daysAgo(days),
        updatedAt: daysAgo(days),
      },
      select: { id: true, title: true },
    });
    createdListings.push(created);
  }

  const listingId = (keyword: string) => {
    const found = createdListings.find((item) => item.title.includes(keyword));
    if (!found) throw new Error(`找不到种子闲置：${keyword}`);
    return found.id;
  };

  console.log("💬 创建留言…");
  const ipadId = listingId("iPad Air");
  const bikeId = listingId("捷安特");
  const guitarId = listingId("雅马哈");
  const monitorId = listingId("27 寸");

  await prisma.comment.create({
    data: {
      listingId: ipadId,
      authorId: linfan.id,
      content: "同学你好，iPad 还在吗？电池健康大概多少呀？",
      createdAt: daysAgo(2, 12),
    },
  });
  const ipadReply = await prisma.comment.create({
    data: {
      listingId: ipadId,
      authorId: chenyu.id,
      content: "在的，91%，平时都随用随充。可以约图书馆当面验机～",
      createdAt: daysAgo(2, 13),
    },
  });
  await prisma.comment.create({
    data: {
      listingId: ipadId,
      authorId: zhouye.id,
      content: "这个价格很实在，帮顶一下。",
      createdAt: daysAgo(1, 9),
    },
  });
  await prisma.comment.create({
    data: {
      listingId: ipadId,
      authorId: suqing.id,
      content: "请问触控笔是几代的呀？",
      parentId: ipadReply.id,
      createdAt: daysAgo(1, 15),
    },
  });
  const bikeComment = await prisma.comment.create({
    data: {
      listingId: bikeId,
      authorId: zhouye.id,
      content: "车子有购买凭证吗？刹车片换过没有？",
      createdAt: daysAgo(1, 16),
    },
  });
  await prisma.comment.create({
    data: {
      listingId: bikeId,
      authorId: chenyu.id,
      content: "购买记录还在，刹车片上个月刚换新的，欢迎来试骑。",
      parentId: bikeComment.id,
      createdAt: daysAgo(1, 17),
    },
  });
  const guitarComment = await prisma.comment.create({
    data: {
      listingId: guitarId,
      authorId: suqing.id,
      content: "琴包和变调夹都带吗？零基础想学。",
      createdAt: daysAgo(1, 11),
    },
  });
  await prisma.comment.create({
    data: {
      listingId: guitarId,
      authorId: linfan.id,
      content: "都带！琴包、变调夹、备用弦一起送，可以先来活动室试试手感。",
      parentId: guitarComment.id,
      createdAt: daysAgo(1, 12),
    },
  });
  await prisma.comment.create({
    data: {
      listingId: monitorId,
      authorId: linfan.id,
      content: "可以只要显示器，不要支架吗？",
      createdAt: daysAgo(4, 19),
    },
  });

  console.log("❤️ 创建收藏…");
  const favoritePairs: [string, string][] = [
    [linfan.id, ipadId],
    [linfan.id, guitarId],
    [suqing.id, ipadId],
    [suqing.id, bikeId],
    [chenyu.id, guitarId],
    [zhouye.id, monitorId],
    [zhouye.id, ipadId],
    [linfan.id, bikeId],
  ];
  for (const [userId, listId] of favoritePairs) {
    await prisma.favorite.create({ data: { userId, listingId: listId } });
  }

  console.log(`✅ 完成：${await prisma.user.count()} 位用户、${await prisma.listing.count()} 件闲置、${await prisma.comment.count()} 条留言`);
  console.log("   管理员：admin@qinghe.edu / admin123");
  console.log("   普通用户：linfan@qinghe.edu / 123456");
  console.log(`   （管理员 id: ${admin.id}）`);
}

main()
  .catch((error) => {
    console.error("❌ 种子数据失败：", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
