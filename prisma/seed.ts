import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Gamer Topup database...");

  // 1. Site Settings
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "Gamer Topup",
      announcementText:
        "Gamer Topup-এ স্বাগতম! বিকাশ, নগদ ও রকেটে ২৪/৭ ইনস্ট্যান্ট টপআপ — ১ ক্লিকে অর্ডার করতে এখনই ওয়ালেটে টাকা অ্যাড করুন। যেকোনো সাহায্যের জন্য Support-এ ক্লিক করুন।",
      announcementEnabled: true,
      bkashNumber: "01711-000001",
      bkashType: "Personal (Send Money)",
      nagadNumber: "01811-000002",
      nagadType: "Personal (Send Money)",
      rocketNumber: "01911-000003-8",
      rocketType: "Personal (Send Money)",
      whatsappUrl: "https://wa.me/8801711000001",
      telegramUrl: "https://t.me/gamertopupbd",
      supportEmail: "support@gamertopup.com",
      supportHours: "9:00 AM – 2:00 AM BST (Daily)",
      popupEnabled: true,
      popupImageUrl: "/images/hero_banner.jpg",
      popupMessage: "ফ্রি ডায়মন্ড ও স্পেশাল অফার পেতে আমাদের টেলিগ্রাম গ্রুপে যুক্ত হয়ে যান!",
      popupButtonText: "ক্লিক করুন",
      popupButtonUrl: "https://t.me/gamertopupbd",
    },
  });

  // 2. Users (Admin + Demo Customer)
  const adminPasswordHash = await bcrypt.hash("Admin@12345", 10);
  const demoPasswordHash = await bcrypt.hash("User@12345", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@gamertopup.com" },
    update: { role: "ADMIN" },
    create: {
      name: "Gamer Topup Admin",
      email: "admin@gamertopup.com",
      phone: "01711000001",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      walletBalance: 5000,
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@gamertopup.com" },
    update: {},
    create: {
      name: "Raihan Ahmed",
      email: "demo@gamertopup.com",
      phone: "01755123456",
      passwordHash: demoPasswordHash,
      role: "USER",
      walletBalance: 1500,
    },
  });

  // 3. Games & Packages (grouped into POPULAR, FREE_FIRE, TOPUP, GIFT_CARD)
  const gamesData = [
    {
      slug: "mystery-box",
      title: "মিষ্টি বক্স",
      category: "POPULAR",
      subtitle: "Surprise Diamond & Pass Box",
      description:
        "Try your luck with the Gamer Topup Mystery Box! Win random Free Fire Diamonds, Weekly Lite, or bonus gift packs at unbeatable BDT prices.",
      imageUrl: "/images/mistry%20box.jpg",
      bannerUrl: "/images/hero_banner.jpg",
      deliveryTime: "5 Min Delivery",
      requiresZoneId: false,
      uidLabel: "Player UID",
      uidPlaceholder: "e.g. 2456789012",
      instructions:
        "Enter your active Free Fire Player UID. Mystery Box rewards are delivered directly to your account.",
      badgeText: "5 MIN DELIVERY",
      isFeatured: true,
      sortOrder: 1,
      packages: [
        { name: "Silver Mystery Box", price: 50, originalPrice: 70, sortOrder: 1 },
        { name: "Gold Mystery Box", price: 120, originalPrice: 160, bonusText: "Popular", sortOrder: 2 },
        { name: "Emerald VIP Box", price: 299, originalPrice: 390, bonusText: "Best Luck", sortOrder: 3 },
      ],
    },
    {
      slug: "prime-users",
      title: "Prime Users",
      category: "POPULAR",
      subtitle: "প্রিমিয়াম ইউজার অফার • VIP Rates",
      description:
        "Exclusive discounted diamond bundles and VIP perks reserved for Gamer Topup Prime members. Unlock instant priority delivery.",
      imageUrl: "/images/premium_user.jpg",
      bannerUrl: "/images/hero_banner.jpg",
      deliveryTime: "5 Min Delivery",
      requiresZoneId: false,
      uidLabel: "Player UID",
      uidPlaceholder: "e.g. 2456789012",
      instructions:
        "Provide your Player UID to claim the special Prime User bundle.",
      badgeText: "5 MIN DELIVERY",
      isFeatured: true,
      sortOrder: 2,
      packages: [
        { name: "Prime Starter (115 💎)", price: 79, originalPrice: 95, bonusText: "VIP", sortOrder: 1 },
        { name: "Prime Weekly Pack", price: 155, originalPrice: 185, bonusText: "Save ৳30", sortOrder: 2 },
        { name: "Prime Monthly Pack", price: 749, originalPrice: 880, bonusText: "Best Deal", sortOrder: 3 },
      ],
    },
    {
      slug: "free-spin",
      title: "Free Spin",
      category: "POPULAR",
      subtitle: "Daily Spin & Bonus Rewards",
      description: "Free Spin rewards and bonus diamond entries directly via your Player UID.",
      imageUrl: "/images/free%20spin.jpg",
      bannerUrl: "/images/hero_banner.jpg",
      deliveryTime: "5 Min Delivery",
      requiresZoneId: false,
      uidLabel: "Player UID",
      uidPlaceholder: "e.g. 2456789012",
      instructions: "Enter your active Player UID to check eligibility.",
      badgeText: "DAILY REWARD",
      isFeatured: true,
      sortOrder: 3,
      packages: [
        { name: "1x Lucky Spin", price: 20, originalPrice: 25, sortOrder: 1 },
        { name: "5x Lucky Spin", price: 90, originalPrice: 110, bonusText: "Popular", sortOrder: 2 },
      ],
    },
    {
      slug: "free-fire-uid-topup",
      title: "FREE FIRE TOPUP [BD]",
      category: "FREE_FIRE",
      subtitle: "BD Server • Direct UID Delivery",
      description:
        "Top up Free Fire Diamonds directly using only your Player UID. Fast, safe, and 100% legit delivery for Bangladesh server accounts with zero login required.",
      imageUrl: "/images/top%20up.jpg",
      bannerUrl: "/images/hero_banner.jpg",
      deliveryTime: "Instant / 5-15 Mins",
      requiresZoneId: false,
      uidLabel: "Player UID",
      uidPlaceholder: "e.g. 2456789012",
      instructions:
        "Open Free Fire -> tap your profile avatar -> copy your numeric Player UID. Double-check your UID before ordering.",
      badgeText: "5 MIN DELIVERY",
      isFeatured: true,
      sortOrder: 3,
      packages: [
        { name: "25 Diamonds", price: 25, originalPrice: 30, sortOrder: 1 },
        { name: "50 Diamonds", price: 45, originalPrice: 52, sortOrder: 2 },
        { name: "115 Diamonds", price: 85, originalPrice: 95, bonusText: "Popular", sortOrder: 3 },
        { name: "240 Diamonds", price: 170, originalPrice: 190, sortOrder: 4 },
        { name: "610 Diamonds", price: 420, originalPrice: 465, bonusText: "Best Value", sortOrder: 5 },
        { name: "1240 Diamonds", price: 830, originalPrice: 910, sortOrder: 6 },
        { name: "2530 Diamonds", price: 1650, originalPrice: 1800, bonusText: "Save ৳150", sortOrder: 7 },
      ],
    },
    {
      slug: "free-fire-membership",
      title: "Weekly & Monthly",
      category: "FREE_FIRE",
      subtitle: "Weekly, Monthly & Combo Passes",
      description:
        "Unlock daily diamonds, exclusive VIP icons, and bonus rewards with Free Fire Weekly & Monthly Memberships directly to your UID.",
      imageUrl: "/images/weekly.jpg",
      bannerUrl: "/images/hero_banner.jpg",
      deliveryTime: "5-15 Mins",
      requiresZoneId: false,
      uidLabel: "Player UID",
      uidPlaceholder: "e.g. 2456789012",
      instructions:
        "Memberships are credited directly via Player UID. Make sure your account is eligible for the selected pass.",
      badgeText: "5 MIN DELIVERY",
      isFeatured: true,
      sortOrder: 4,
      packages: [
        { name: "Weekly Membership", price: 165, originalPrice: 185, bonusText: "450 💎 Total", sortOrder: 1 },
        { name: "Monthly Membership", price: 790, originalPrice: 880, bonusText: "2600 💎 Total", sortOrder: 2 },
        { name: "Weekly + Monthly Combo", price: 940, originalPrice: 1065, bonusText: "Save ৳125", sortOrder: 3 },
      ],
    },
    {
      slug: "weekly-lite",
      title: "Weekly Lite",
      category: "FREE_FIRE",
      subtitle: "Budget Weekly Diamond Pass",
      description:
        "Fast and affordable Free Fire Weekly Lite membership for Bangladesh server UIDs.",
      imageUrl: "/images/weekly%20light.jpg",
      bannerUrl: "/images/hero_banner.jpg",
      deliveryTime: "5 Min Delivery",
      requiresZoneId: false,
      uidLabel: "Player UID",
      uidPlaceholder: "e.g. 2456789012",
      instructions: "Enter your correct Player UID. No password required.",
      badgeText: "5 MIN DELIVERY",
      isFeatured: true,
      sortOrder: 5,
      packages: [
        { name: "1x Weekly Lite", price: 48, originalPrice: 55, bonusText: "Popular", sortOrder: 1 },
        { name: "2x Weekly Lite", price: 94, originalPrice: 110, sortOrder: 2 },
        { name: "5x Weekly Lite", price: 230, originalPrice: 275, bonusText: "Best Value", sortOrder: 3 },
      ],
    },
    {
      slug: "level-up-pass",
      title: "Level Up Pass",
      category: "FREE_FIRE",
      subtitle: "লেভেল আপ পাস • High Value Diamonds",
      description:
        "Get maximum diamonds for the lowest price with Free Fire Level Up Pass delivered directly via Player UID.",
      imageUrl: "/images/level%20pass.jpg",
      bannerUrl: "/images/hero_banner.jpg",
      deliveryTime: "5-15 Mins",
      requiresZoneId: false,
      uidLabel: "Player UID",
      uidPlaceholder: "e.g. 2456789012",
      instructions:
        "Only available once per eligible Free Fire account. Please confirm your account has not claimed it before.",
      badgeText: "5 MIN DELIVERY",
      isFeatured: true,
      sortOrder: 6,
      packages: [
        { name: "Level Up Pass (BD)", price: 175, originalPrice: 210, bonusText: "Best ROI", sortOrder: 1 },
        { name: "Level Up + 115 Diamonds", price: 255, originalPrice: 305, bonusText: "Combo", sortOrder: 2 },
      ],
    },
    {
      slug: "guild-glory-bot",
      title: "Guild Glory Bot",
      category: "FREE_FIRE",
      subtitle: "Fast FF Guild Glory Boost Service",
      description:
        "Level up your Free Fire Guild fast with safe automated Glory boosting packages.",
      imageUrl: "/images/guild_glory.jpg",
      bannerUrl: "/images/hero_banner.jpg",
      deliveryTime: "15-60 Mins",
      requiresZoneId: false,
      uidLabel: "Guild ID",
      uidPlaceholder: "e.g. 3012345678",
      instructions:
        "Enter your exact Free Fire Guild ID and set guild approval to Auto if needed.",
      badgeText: "HOT SERVICE",
      isFeatured: true,
      sortOrder: 7,
      packages: [
        { name: "50,000 Guild Glory", price: 180, originalPrice: 220, sortOrder: 1 },
        { name: "100,000 Guild Glory", price: 340, originalPrice: 420, bonusText: "Popular", sortOrder: 2 },
        { name: "250,000 Guild Glory", price: 790, originalPrice: 950, bonusText: "Save ৳160", sortOrder: 3 },
      ],
    },
    {
      slug: "prime-tazz",
      title: "Prime Tazz",
      category: "FREE_FIRE",
      subtitle: "Weekly & Monthly Combo Special",
      description:
        "Special Free Fire Weekly & Monthly Prime Tazz pack with instant Player UID delivery.",
      imageUrl: "/images/prime%20tazz.jpg",
      bannerUrl: "/images/hero_banner.jpg",
      deliveryTime: "5-15 Mins",
      requiresZoneId: false,
      uidLabel: "Player UID",
      uidPlaceholder: "e.g. 2456789012",
      instructions: "Enter your correct Free Fire Player UID.",
      badgeText: "5 SEC DELIVERY",
      isFeatured: true,
      sortOrder: 8,
      packages: [
        { name: "Prime Weekly", price: 155, originalPrice: 180, sortOrder: 1 },
        { name: "Prime Monthly", price: 755, originalPrice: 860, bonusText: "Popular", sortOrder: 2 },
        { name: "Prime Combo", price: 899, originalPrice: 1040, sortOrder: 3 },
      ],
    },
    {
      slug: "pubg-mobile-uc",
      title: "PUBG Mobile UC",
      category: "TOPUP",
      subtitle: "Global Server • Direct Player ID",
      description:
        "Buy PUBG Mobile Unknown Cash (UC) at the best BDT rates. Safe direct Player ID delivery for Royale Pass, lucky spins, mythic outfits, and weapon upgrades.",
      imageUrl: "/images/game-pubg.svg",
      bannerUrl: "/images/hero-banner-2.jpg",
      deliveryTime: "Instant / 5-10 Mins",
      requiresZoneId: false,
      uidLabel: "Character ID",
      uidPlaceholder: "e.g. 5123456789",
      instructions:
        "Launch PUBG Mobile -> tap your profile photo in the top-left -> copy your numeric Character ID (Global server only).",
      badgeText: "TOP SELLER",
      isFeatured: true,
      sortOrder: 3,
      packages: [
        { name: "60 UC", price: 120, originalPrice: 135, sortOrder: 1 },
        { name: "325 UC", price: 590, originalPrice: 650, bonusText: "Royale Pass", sortOrder: 2 },
        { name: "660 UC", price: 1170, originalPrice: 1280, bonusText: "Popular", sortOrder: 3 },
        { name: "1800 UC", price: 2950, originalPrice: 3200, sortOrder: 4 },
        { name: "3850 UC", price: 5850, originalPrice: 6400, bonusText: "Save ৳550", sortOrder: 5 },
      ],
    },
    {
      slug: "mobile-legends-diamonds",
      title: "Mobile Legends Diamonds",
      category: "TOPUP",
      subtitle: "Requires User ID & Zone ID",
      description:
        "Recharge Mobile Legends: Bang Bang Diamonds and Starlight/Twilight passes instantly. Supports Global accounts with User ID and Zone ID verification.",
      imageUrl: "/images/game-mlbb.svg",
      bannerUrl: "/images/hero-banner-1.jpg",
      deliveryTime: "5-15 Mins",
      requiresZoneId: true,
      uidLabel: "User ID",
      uidPlaceholder: "e.g. 123456789",
      zoneLabel: "Zone / Server ID",
      zonePlaceholder: "e.g. 2345",
      instructions:
        "Go to your MLBB profile -> copy the User ID and the 4-5 digit Zone ID shown inside parentheses next to it.",
      badgeText: "ZONE ID",
      isFeatured: true,
      sortOrder: 4,
      packages: [
        { name: "86 Diamonds", price: 180, originalPrice: 200, sortOrder: 1 },
        { name: "172 Diamonds", price: 355, originalPrice: 390, sortOrder: 2 },
        { name: "257 Diamonds", price: 525, originalPrice: 580, bonusText: "Popular", sortOrder: 3 },
        { name: "706 Diamonds", price: 1380, originalPrice: 1500, sortOrder: 4 },
        { name: "Weekly Diamond Pass", price: 215, originalPrice: 245, bonusText: "Best Value", sortOrder: 5 },
        { name: "Twilight Pass", price: 1180, originalPrice: 1320, sortOrder: 6 },
      ],
    },
    {
      slug: "valorant-points",
      title: "Valorant Points (VP)",
      category: "TOPUP",
      subtitle: "AP / Global Riot ID Delivery",
      description:
        "Grab Valorant Points to unlock Night Market skins, bundles, and Battle Passes. Delivered safely to your Riot ID with instant order status tracking.",
      imageUrl: "/images/game-valorant.svg",
      bannerUrl: "/images/hero-banner-2.jpg",
      deliveryTime: "10-20 Mins",
      requiresZoneId: true,
      uidLabel: "Riot ID",
      uidPlaceholder: "e.g. ViperKing",
      zoneLabel: "Tag / Region",
      zonePlaceholder: "e.g. #AP1",
      instructions:
        "Enter your exact Riot ID and Tagline (for example, ViperKing and #AP1). Ensure your account region matches.",
      badgeText: "NEW",
      isFeatured: true,
      sortOrder: 5,
      packages: [
        { name: "475 VP", price: 520, originalPrice: 560, sortOrder: 1 },
        { name: "1000 VP", price: 1030, originalPrice: 1120, bonusText: "Battle Pass", sortOrder: 2 },
        { name: "2050 VP", price: 2040, originalPrice: 2200, bonusText: "Popular", sortOrder: 3 },
        { name: "3650 VP", price: 3580, originalPrice: 3850, sortOrder: 4 },
      ],
    },
    {
      slug: "gaming-gift-cards",
      title: "Gaming Gift Cards",
      category: "GIFT_CARD",
      subtitle: "Google Play, Steam & PlayStation Codes",
      description:
        "Instant digital gift card codes delivered to your order note and email. Perfect for app stores, PC libraries, and console subscriptions.",
      imageUrl: "/images/game-giftcard.svg",
      bannerUrl: "/images/hero-banner-2.jpg",
      deliveryTime: "5-15 Mins",
      requiresZoneId: false,
      uidLabel: "Delivery Email / Phone",
      uidPlaceholder: "e.g. you@example.com",
      instructions:
        "Provide an active email address or phone number. Once completed, your redeemable code will also appear inside your Order Note.",
      badgeText: "DIGITAL",
      isFeatured: true,
      sortOrder: 6,
      packages: [
        { name: "Google Play $5 (US)", price: 660, originalPrice: 710, sortOrder: 1 },
        { name: "Google Play $10 (US)", price: 1290, originalPrice: 1390, bonusText: "Popular", sortOrder: 2 },
        { name: "Steam Wallet $5 (Global)", price: 675, originalPrice: 720, sortOrder: 3 },
        { name: "Steam Wallet $10 (Global)", price: 1320, originalPrice: 1420, sortOrder: 4 },
        { name: "Steam Wallet $20 (Global)", price: 2590, originalPrice: 2790, bonusText: "Save ৳200", sortOrder: 5 },
      ],
    },
  ];

  const createdGames: Record<string, { id: string; title: string; packages: { id: string; name: string; price: number }[] }> = {};

  for (const g of gamesData) {
    const game = await prisma.game.upsert({
      where: { slug: g.slug },
      update: {
        title: g.title,
        category: g.category,
        subtitle: g.subtitle,
        description: g.description,
        imageUrl: g.imageUrl,
        bannerUrl: g.bannerUrl,
        deliveryTime: g.deliveryTime,
        requiresZoneId: g.requiresZoneId,
        uidLabel: g.uidLabel,
        uidPlaceholder: g.uidPlaceholder,
        zoneLabel: g.zoneLabel ?? "Zone / Server ID",
        zonePlaceholder: g.zonePlaceholder ?? "Enter Zone ID",
        instructions: g.instructions,
        badgeText: g.badgeText,
        isFeatured: g.isFeatured,
        sortOrder: g.sortOrder,
      },
      create: {
        slug: g.slug,
        title: g.title,
        category: g.category,
        subtitle: g.subtitle,
        description: g.description,
        imageUrl: g.imageUrl,
        bannerUrl: g.bannerUrl,
        deliveryTime: g.deliveryTime,
        requiresZoneId: g.requiresZoneId,
        uidLabel: g.uidLabel,
        uidPlaceholder: g.uidPlaceholder,
        zoneLabel: g.zoneLabel ?? "Zone / Server ID",
        zonePlaceholder: g.zonePlaceholder ?? "Enter Zone ID",
        instructions: g.instructions,
        badgeText: g.badgeText,
        isFeatured: g.isFeatured,
        sortOrder: g.sortOrder,
      },
    });

    const existingPkgs = await prisma.package.findMany({ where: { gameId: game.id } });
    const pkgList: { id: string; name: string; price: number }[] = [];

    for (const p of g.packages) {
      const found = existingPkgs.find((ep) => ep.name === p.name);
      if (found) {
        pkgList.push(found);
      } else {
        const created = await prisma.package.create({
          data: {
            gameId: game.id,
            name: p.name,
            price: p.price,
            originalPrice: p.originalPrice ?? null,
            bonusText: p.bonusText ?? null,
            inStock: true,
            isActive: true,
            sortOrder: p.sortOrder,
          },
        });
        pkgList.push(created);
      }
    }

    createdGames[g.slug] = { id: game.id, title: game.title, packages: pkgList };
  }

  // 4. Sample Orders & Deposits (idempotent by unique number)
  const ff = createdGames["free-fire-uid-topup"];
  const pubg = createdGames["pubg-mobile-uc"];
  const mlbb = createdGames["mobile-legends-diamonds"];

  if (ff && pubg && mlbb) {
    await prisma.order.upsert({
      where: { orderNumber: "GT-20261225-1001" },
      update: {},
      create: {
        orderNumber: "GT-20261225-1001",
        userId: demoUser.id,
        gameId: ff.id,
        gameTitle: ff.title,
        packageId: ff.packages[2].id,
        packageName: ff.packages[2].name,
        playerUid: "2456789012",
        amount: ff.packages[2].price,
        paymentMethod: "WALLET",
        status: "COMPLETED",
        adminNote: "Delivered in 3 minutes. Thank you for choosing Gamer Topup!",
      },
    });

    await prisma.order.upsert({
      where: { orderNumber: "GT-20261226-1002" },
      update: {},
      create: {
        orderNumber: "GT-20261226-1002",
        userId: demoUser.id,
        gameId: pubg.id,
        gameTitle: pubg.title,
        packageId: pubg.packages[1].id,
        packageName: pubg.packages[1].name,
        playerUid: "5187654321",
        amount: pubg.packages[1].price,
        paymentMethod: "BKASH",
        senderNumber: "01755123456",
        trxId: "BLC8K291XA",
        status: "PENDING",
      },
    });

    await prisma.order.upsert({
      where: { orderNumber: "GT-20261226-1003" },
      update: {},
      create: {
        orderNumber: "GT-20261226-1003",
        userId: demoUser.id,
        gameId: mlbb.id,
        gameTitle: mlbb.title,
        packageId: mlbb.packages[4].id,
        packageName: mlbb.packages[4].name,
        playerUid: "49823412",
        zoneId: "2134",
        amount: mlbb.packages[4].price,
        paymentMethod: "WALLET",
        status: "PROCESSING",
        adminNote: "Queued for verification.",
      },
    });
  }

  await prisma.depositRequest.upsert({
    where: { depositNumber: "DEP-20261225-2001" },
    update: {},
    create: {
      depositNumber: "DEP-20261225-2001",
      userId: demoUser.id,
      method: "BKASH",
      amount: 1585,
      senderNumber: "01755123456",
      trxId: "BKX9410LM2",
      status: "APPROVED",
      adminNote: "Verified via bKash statement.",
      reviewedById: admin.id,
      reviewedAt: new Date(),
    },
  });

  await prisma.depositRequest.upsert({
    where: { depositNumber: "DEP-20261226-2002" },
    update: {},
    create: {
      depositNumber: "DEP-20261226-2002",
      userId: demoUser.id,
      method: "NAGAD",
      amount: 500,
      senderNumber: "01855123456",
      trxId: "NGD7731Q9P",
      status: "PENDING",
    },
  });

  // 5. Wallet Transactions (only insert if none exist for demoUser)
  const existingTxCount = await prisma.walletTransaction.count({
    where: { userId: demoUser.id },
  });

  if (existingTxCount === 0) {
    await prisma.walletTransaction.createMany({
      data: [
        {
          userId: demoUser.id,
          type: "DEPOSIT",
          amount: 1800,
          balanceAfter: 1800,
          description: "Wallet deposit approved (bKash • BKX9410LM2)",
          referenceId: "DEP-20261225-2001",
        },
        {
          userId: demoUser.id,
          type: "ORDER_PAYMENT",
          amount: -85,
          balanceAfter: 1715,
          description: "Free Fire UID Top-Up — 115 Diamonds",
          referenceId: "GT-20261225-1001",
        },
        {
          userId: demoUser.id,
          type: "ORDER_PAYMENT",
          amount: -215,
          balanceAfter: 1500,
          description: "Mobile Legends Diamonds — Weekly Diamond Pass",
          referenceId: "GT-20261226-1003",
        },
      ],
    });
  }

  console.log("Seed complete!");
  console.log("Admin Login: admin@gamertopup.com / Admin@12345");
  console.log("Demo User:   demo@gamertopup.com / User@12345");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
