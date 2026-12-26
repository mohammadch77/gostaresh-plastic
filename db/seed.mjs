import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import bcrypt from "bcryptjs";

const { Pool } = pg;

function loadEnv() {
  for (const envFile of [".env.local", ".env"]) {
    const full = path.join(process.cwd(), envFile);
    if (fs.existsSync(full)) {
      const content = fs.readFileSync(full, "utf-8");
      for (const line of content.split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (m && !process.env[m[1]]) {
          process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
        }
      }
    }
  }
}

loadEnv();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 1. Site Settings (Phones, Neshan/Bale Location, Bilingual Second Lang, Descriptions, Bots)
    const defaultSettings = {
      company_info: {
        brand_fa: "گسترش پلاستیک",
        brand_tr: "Gostaresh Plastik",
        brand_en: "Gostaresh Plastic",
        tagline_fa: "مرجع تخصصی لوازم قنادی — از آرد تا قالب و بسته‌بندی",
        tagline_tr: "Profesyonel Pastacılık Malzemeleri — Undan Kalıba Her Şey",
        tagline_en: "Complete Confectionery Supplies — From Flour to Molds & Packaging",
        phones: ["021-55667788", "021-55667799", "09123456789"],
        sales_phone: "09123456789",
        support_hours_fa: "شنبه تا پنجشنبه ساعت ۹ الی ۲۰ (ارسال فوری شهری)",
        address_fa: "تهران، بازار بزرگ لوازم قنادی و پلاستیک، پلاک ۴۲ — فروشگاه گسترش پلاستیک",
        address_tr: "Tahran, Pastacılık ve Ambalaj Çarşısı, No: 42 — Gostaresh Plastik",
        address_en: "No. 42, Confectionery & Packaging Bazaar, Tehran — Gostaresh Plastic",
        neshan_lat: 35.6762,
        neshan_lng: 51.4188,
        neshan_url: "https://nshn.ir/?lat=35.6762&lng=51.4188",
        bale_channel_url: "https://ble.ir/gostareshplastic",
        bale_share_text: "فروشگاه لوازم قنادی گسترش پلاستیک (از آرد تا قالب)",
        telegram_channel_url: "https://t.me/gostareshplastic",
        about_fa:
          "فروشگاه گسترش پلاستیک تامین‌کننده کامل تمامی ملزومات قنادی و شیرینی‌پزی در کشور است؛ از آرد نول ممتاز، شکلات سکه‌ای و خامه قنادی گرفته تا انواع قالب‌های سیلیکونی، کمربندی و تولید و پخش مستقیم ظروف پلاستیکی کریستالی بسته‌بندی کیک و دسر به قیمت عمده و تکی.",
        about_tr:
          "Gostaresh Plastik, kaliteli pastacılık unu ve çikolatadan silikon kalıplara ve kristal pasta ambalaj kaplarına kadar tüm pastacılık ihtiyaçlarınızı toptan ve perakende olarak sunar.",
        about_en:
          "Gostaresh Plastic supplies every confectionery essential—from premium pastry flour and couverture chocolate to silicone molds and crystal cake packaging—for home bakers and pro workshops.",
        announcement_fa:
          "جشنواره تامین لوازم قنادی گسترش پلاستیک | ارسال فوری ۲ ساعته شهری | تا ۱۵٪ تخفیف پلکانی خرید کارتنی ویژه قنادان",
        announcement_tr:
          "Gostaresh Plastik Pastacılık Festivali | 2 Saatte Hızlı Teslimat | Koli Alımlarda %15 Toptan İndirim",
        announcement_en:
          "Gostaresh Plastic Confectionery Sale | 2-Hour City Express | Up to 15% Wholesale Carton Discounts",
        second_language: "tr", // tr | en (and user can switch between FA / TR / EN)
        card_to_card_number: "6037-9975-1234-5678",
        card_to_card_owner: "مدیریت فروشگاه گسترش پلاستیک",
        enable_cod: true,
        enable_card_to_card: true,
        enable_online_gateway: true,
        enable_in_store_pickup: true,
      },
      bot_config: {
        telegram_enabled: true,
        telegram_bot_token: "",
        telegram_admin_chat_id: "",
        bale_enabled: true,
        bale_bot_token: "",
        bale_admin_chat_id: "",
        notify_on_order: true,
        notify_on_low_stock: true,
        notify_on_expiry: true,
      },
      affiliate_settings: {
        enabled: true,
        default_commission_percent: 5,
        min_payout_toman: 500000,
        guide_fa:
          "قنادها، مربیان شیرینی‌پزی، بلاگرها و بازاریاب‌ها با ثبت‌نام رایگان یک کد و لینک اختصاصی می‌گیرند. هر مشتری که از طریق لینک یا کد شما از سایت گسترش پلاستیک خرید کند، ۵٪ تا ۸٪ مبلغ سفارش به‌صورت خودکار به حساب همکاری شما اضافه می‌شود.",
      },
    };

    for (const [k, v] of Object.entries(defaultSettings)) {
      await client.query(
        `INSERT INTO site_settings (key, value_json) VALUES ($1, $2::jsonb)
         ON CONFLICT (key) DO NOTHING`,
        [k, JSON.stringify(v)]
      );
    }

    // 2. Users (Super Admin, Staff RBAC, Sample Tiered Customers)
    const adminPassHash = await bcrypt.hash("Gostaresh@1405", 10);
    const staffPassHash = await bcrypt.hash("Staff@1405", 10);

    const seedUsers = [
      ["09120000001", "مدیریت گسترش پلاستیک", "admin@gostareshplastic.ir", adminPassHash, "super_admin", "wholesale", 0, "تهران", "فروشگاه مرکزی گسترش پلاستیک"],
      ["09120000002", "رضا احمدی (مسئول انبار و قیمت)", "warehouse@gostareshplastic.ir", staffPassHash, "warehouse", "home", 0, "تهران", "انبار مرکزی"],
      ["09120000003", "مریم کریمی (اپراتور سفارشات)", "orders@gostareshplastic.ir", staffPassHash, "order_operator", "home", 0, "تهران", "واحد ارسال"],
      ["09121112233", "کارگاه شیرینی‌پزی وانیلا", "vanilla@bakery.ir", null, "customer", "pro_baker", 7, "تهران", "خیابان ولیعصر، کوچه بهار، پلاک ۱۲"],
      ["09124445566", "پخش عمده شیرینی تبریز", "tabriz@wholesale.ir", null, "customer", "wholesale", 12, "تبریز", "خیابان امام، بازار قنادان، پلاک ۸"],
      ["09127778899", "سارا محمدی", "sara@homebaker.ir", null, "customer", "loyal", 4, "تهران", "سعادت‌آباد، بلوار دریا، پلاک ۲۴"],
      ["09351119988", "نگار رضایی", null, null, "customer", "home", 0, "کرج", "گوهردشت، فاز ۲، پلاک ۵"],
    ];

    for (const u of seedUsers) {
      await client.query(
        `INSERT INTO users (phone, full_name, email, password_hash, role, customer_tier, tier_discount_percent, city, address)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (phone) DO NOTHING`,
        u
      );
    }

    // 3. Categories (5 Main Confectionery Pillars + Subcategories)
    const parentCats = [
      ["raw-materials", "مواد اولیه و افزودنی‌ها", "Hammaddeler ve Katkılar", "Raw Ingredients", "🌾", 1],
      ["molds-pans", "قالب و صفحات پخت", "Kalıplar ve Tepsiler", "Baking Molds & Pans", "🥮", 2],
      ["plastic-packaging", "ظروف پلاستیکی و بسته‌بندی", "Plastik Kaplar ve Ambalaj", "Plastic Packaging & Boxes", "🥡", 3],
      ["baking-tools", "ابزار دقیق و تجهیزات قنادی", "Pastacılık Aletleri", "Confectionery Tools", "🎂", 4],
      ["occasion-themes", "لوازم و تم‌های مناسبتی", "Parti ve Özel Günler", "Occasion & Party Supplies", "🎉", 5],
    ];

    const catIds = {};
    for (const c of parentCats) {
      const res = await client.query(
        `INSERT INTO categories (slug, name_fa, name_tr, name_en, icon, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (slug) DO UPDATE SET name_fa = EXCLUDED.name_fa
         RETURNING id, slug`,
        c
      );
      catIds[res.rows[0].slug] = res.rows[0].id;
    }

    const subCats = [
      ["flour-mixes", "raw-materials", "آرد و پودر کیک", "Un ve Kek Karışımları", "Flour & Cake Mixes", "🌾", 1],
      ["chocolate-cream", "raw-materials", "شکلات و خامه قنادی", "Çikolata ve Krema", "Chocolate & Cream", "🍫", 2],
      ["colors-flavors", "raw-materials", "رنگ خوراکی و اسانس", "Gıda Boyası ve Aroma", "Food Colors & Flavors", "🎨", 3],
      ["silicone-molds", "molds-pans", "قالب‌های سیلیکونی", "Silikon Kalıplar", "Silicone Molds", "🥮", 1],
      ["springform-metal", "molds-pans", "قالب کمربندی و تفلون", "Kelepçeli ve Metal Kalıp", "Springform & Metal", "🍰", 2],
      ["cake-containers", "plastic-packaging", "ظروف کریستالی کیک و دسر", "Kristal Pasta Kapları", "Crystal Cake Containers", "🥡", 1],
      ["boxes-boards", "plastic-packaging", "جعبه شیرینی و زیرکیکی", "Pasta Kutusu ve Altlık", "Boxes & Cake Boards", "📦", 2],
      ["piping-nozzles", "baking-tools", "ماسوره، قیف و پالت", "Duy, Sıkma Torbası", "Nozzles & Piping", "🎂", 1],
      ["scales-thermometers", "baking-tools", "ترازو و دماسنج دقیق", "Terazi ve Termometre", "Scales & Thermometers", "⚖️", 2],
      ["birthday-yalda", "occasion-themes", "شمع، تاپر و تم جشن", "Mum, Süs ve Parti", "Candles & Toppers", "🎉", 1],
    ];

    for (const [slug, parentSlug, fa, tr, en, icon, order] of subCats) {
      const res = await client.query(
        `INSERT INTO categories (parent_id, slug, name_fa, name_tr, name_en, icon, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (slug) DO UPDATE SET name_fa = EXCLUDED.name_fa
         RETURNING id, slug`,
        [catIds[parentSlug], slug, fa, tr, en, icon, order]
      );
      catIds[res.rows[0].slug] = res.rows[0].id;
    }

    // 4. Products + Multi-Variants (Covering all confectionery needs: From Flour to Molds & Packaging)
    const now = new Date();
    const daysFromNow = (d) => new Date(now.getTime() + d * 86400000).toISOString().slice(0, 10);
    const amazingEnd = new Date(now.getTime() + 36 * 3600000).toISOString();

    const productsData = [
      {
        sku: "GP-PCK-312",
        slug: "crystal-dome-cake-container-22cm",
        cat: "cake-containers",
        brand: "گسترش پلاستیک",
        fa: "ظرف کریستالی شفاف دربدار کیک و چیزکیک مدل گنبدی ۲۲ سانت",
        tr: "22 cm Şeffaf Kristal Kubbeli Pasta ve Cheesecake Kabı",
        en: "22cm Crystal Clear Dome Cake & Cheesecake Container",
        sub: "Gostaresh Plastic Crystal Dome Cake Container 22cm - Food Grade PET",
        desc_fa: "تولید و پخش مستقیم گسترش پلاستیک از مواد پت شفاف بهداشتی (Food-Grade) با قفل محکم درب، مناسب حمل امن کیک‌های خامه‌ای، چیزکیک و دسرهای قنادی.",
        desc_tr: "Gıdaya uygun kristal PET malzemeden üretilmiş, kilitli kapaklı profesyonel pasta taşıma kabı.",
        desc_en: "Direct factory food-grade crystal PET cake dome container with tight snap-lock lid.",
        usage_fa: "مناسب کیک با قطر ۲۰ تا ۲۲ سانتی‌متر و ارتفاع تا ۱۱ سانتی‌متر. قابل نگهداری در یخچال.",
        emoji: "🥡",
        specs: { "جنس بدنه": "پت کریستالی فودگرید", "ابعاد داخلی": "قطر ۲۲ × ارتفاع ۱۱ سانت", "نوع قفل": "پلمپ چهارنقطه‌ای محکم", "قابلیت انجماد": "دارد" },
        perishable: false,
        expiry: null,
        amazing: true,
        express: true,
        sales: 540,
        variants: [
          ["GP-PCK-312-10", "بسته ۱۰ عددی (خانگی)", "10'lu Paket", "Pack of 10", 450, 68000, 78000, 60000, 10, 45000, 180, false],
          ["GP-PCK-312-50", "بسته ۵۰ عددی (نیمه‌عمده)", "50'li Paket", "Pack of 50", 2100, 295000, 345000, 260000, 5, 210000, 210, true],
          ["GP-PCK-312-200", "کارتن ۲۰۰ عددی (همکاری کارگاهی)", "200'lü Toptan Koli", "Wholesale Carton (200)", 8200, 1020000, 1250000, 960000, 2, 790000, 45, false],
        ],
      },
      {
        sku: "GP-RAW-104",
        slug: "dark-couverture-chocolate-coins-55",
        cat: "chocolate-cream",
        brand: "بلکولاد / کارات",
        fa: "شکلات سکه‌ای تلخ ۵۵٪ کارگاهی مخصوص گاناش و روکش",
        tr: "%55 Bitter Kuvertür Para Çikolata (Ganaj ve Kaplama)",
        en: "55% Dark Couverture Chocolate Coins for Ganache",
        sub: "Professional Dark Chocolate Coins 55% Cocoa - Easy Melt",
        desc_fa: "شکلات سکه‌ای با سیالیت بالا و طعم اصیل کاکائو، بدون نیاز به خرد کردن، ایده‌آل برای گاناش‌کشی حرفه‌ای، سس براق فرانسوی و شکلات دست‌ساز.",
        desc_tr: "Yüksek akışkanlıklı, kolay eriyen profesyonel bitter kuvertür para çikolata.",
        desc_en: "High-fluidity easy-melt 55% dark chocolate coins ideal for ganache and glazing.",
        usage_fa: "به‌روش بن‌ماری در دمای ۴۵ درجه ذوب شود. دور از رطوبت و در دمای ۱۸ تا ۲۲ درجه نگهداری گردد.",
        emoji: "🍫",
        specs: { "درصد کاکائو": "۵۵ درصد تلخ", "شکل ظاهری": "سکه‌ای زودذوب", "کاربرد": "گاناش، ترافل، روکش", "شرایط نگهداری": "جای خشک و خنک" },
        perishable: true,
        expiry: daysFromNow(240),
        amazing: true,
        express: true,
        sales: 490,
        variants: [
          ["GP-RAW-104-500", "بسته ۵۰۰ گرم", "500 gr Paket", "500g Pack", 500, 182000, 205000, 168000, 6, 138000, 95, false],
          ["GP-RAW-104-1K", "بسته ۱ کیلوگرم", "1 kg Paket", "1kg Pack", 1000, 340000, 385000, 312000, 5, 265000, 85, true],
          ["GP-RAW-104-5K", "کارتن ۵ کیلوگرمی کارگاهی", "5 kg Atölye Kolisi", "5kg Workshop Box", 5000, 1590000, 1800000, 1510000, 2, 1290000, 22, false],
        ],
      },
      {
        sku: "GP-RAW-041",
        slug: "premium-pastry-flour-triple-zero",
        cat: "flour-mixes",
        brand: "آرد ممتاز نول",
        fa: "آرد سفید قنادی نول ممتاز سه صفر (بسیار نرم و الک‌شده)",
        tr: "Ekstra İnce Özel Pastacılık Unu (Üç Sıfır)",
        en: "Premium Triple-Zero Fine Pastry & Cake Flour",
        sub: "Triple-Zero Fine White Confectionery Flour - Low Gluten",
        desc_fa: "آرد نول قنادی با درصد پروتئین و گلوتن کنترل‌شده مخصوص پخت کیک اسفنجی با بافت پنبه‌ای، شیرینی خشک، کوکی و نان خامه‌ای.",
        desc_tr: "Sünger kek, kurabiye ve profiterol için özel elenmiş düşük proteinli pastacılık unu.",
        desc_en: "Ultra-fine low-protein pastry flour engineered for fluffy sponge cakes and cookies.",
        usage_fa: "پیش از افزودن به مایه کیک ۲ بار الک شود. در محیط خشک و خنک نگهداری شود.",
        emoji: "🌾",
        specs: { "نوع آرد": "نول قنادی سه صفر", "درجه آسیاب": "بسیار نرم", "مناسب برای": "کیک اسفنجی و شیرینی خشک", "بسته‌بندی": "کیسه بهداشتی لمینت" },
        perishable: true,
        expiry: daysFromNow(140),
        amazing: false,
        express: true,
        sales: 430,
        variants: [
          ["GP-RAW-041-2K", "بسته ۲ کیلوگرمی", "2 kg Paket", "2kg Pack", 2000, 92000, 105000, 84000, 10, 68000, 140, false],
          ["GP-RAW-041-10K", "کیسه ۱۰ کیلوگرمی کارگاهی", "10 kg Çuval", "10kg Bag", 10000, 420000, 465000, 390000, 4, 325000, 64, true],
          ["GP-RAW-041-25K", "کیسه ۲۵ کیلوگرمی عمده", "25 kg Toptan Çuval", "25kg Wholesale", 25000, 980000, 1090000, 930000, 2, 790000, 28, false],
        ],
      },
      {
        sku: "GP-MLD-115",
        slug: "silicone-french-mousse-mold-8-cavity",
        cat: "silicone-molds",
        brand: "سیلیکومارت پرو",
        fa: "قالب سیلیکونی فودگرید ۸ حفره مخصوص دسر فرانسوی و موس",
        tr: "8 Gözlü Gıdaya Uygun Silikon Fransız Mus Tatlı Kalıbı",
        en: "8-Cavity Food-Grade Silicone French Mousse Mold",
        sub: "Platinum Food-Grade Silicone Mold -40°C to +230°C",
        desc_fa: "ساخته شده از سیلیکون پلاتینیوم ۱۰۰٪ بهداشتی بدون بو، مقاوم در برابر سرمای فریزر تا منفی ۴۰ درجه و گرمای فر تا ۲۳۰ درجه سانتی‌گراد.",
        desc_tr: "Kokusuz %100 platin silikon, -40°C dondurucudan +230°C fırına dayanıklı.",
        desc_en: "Odorless platinum food-grade silicone mold safe from -40°C freezer to +230°C oven.",
        usage_fa: "قابل شستشو در ماشین ظرفشویی. بدون نیاز به چرب کردن برای دسرهای یخچالی و موس.",
        emoji: "🥮",
        specs: { "جنس": "سیلیکون پلاتینیوم فودگرید", "تحمل حرارت": "-۴۰ تا +۲۳۰ درجه", "تعداد حفره": "۸ حفره استاندارد", "رنگ": "کرم / سفید صدفی" },
        perishable: false,
        expiry: null,
        amazing: true,
        express: true,
        sales: 365,
        variants: [
          ["GP-MLD-115-1", "تکی (سایز ۸ حفره)", "Tekli (8 Gözlü)", "Single (8-Cavity)", 220, 195000, 245000, 172000, 6, 128000, 52, true],
          ["GP-MLD-115-6", "بسته ۶ عددی همکار", "6'lı Toptan Paket", "6-Pack Wholesale", 1320, 1030000, 1170000, 980000, 2, 760000, 15, false],
        ],
      },
      {
        sku: "GP-MLD-208",
        slug: "nonstick-springform-cake-pan-20cm",
        cat: "springform-metal",
        brand: "شف‌مستر",
        fa: "قالب کمربندی تفلون نچسب کیک اسفنجی و چیزکیک (کف جداشونده)",
        tr: "Yapışmaz Teflon Kelepçeli Pasta ve Cheesecake Kalıbı",
        en: "Non-Stick Springform Cake & Cheesecake Pan",
        sub: "Heavy-Duty Carbon Steel Non-Stick Springform Pan",
        desc_fa: "قالب کمربندی با پوشش نچسب سه‌لایه و قفل استیل روان، مناسب پخت یکنواخت کیک اسفنجی و جداسازی بی‌نقص چیزکیک بدون آسیب به لبه‌ها.",
        desc_tr: "3 katmanlı yapışmaz kaplama ve paslanmaz çelik kelepçeli profesyonel pasta kalıbı.",
        desc_en: "Triple-layer non-stick springform pan with leak-resistant latch for clean cake release.",
        usage_fa: "برای دوام بیشتر پوشش نچسب، با اسکاچ نرم شسته شود و از ابزار فلزی تیز استفاده نگردد.",
        emoji: "🍰",
        specs: { "جنس": "فولاد کربنی با پوشش تفلون", "ارتفاع دیواره": "۷.۵ سانتی‌متر", "نوع قفل": "کمربندی استیل ضدزنگ", "حداکثر دما": "۲۳۰ درجه سانتی‌گراد" },
        perishable: false,
        expiry: null,
        amazing: false,
        express: true,
        sales: 310,
        variants: [
          ["GP-MLD-208-15", "قطر ۱۵ سانتی‌متر", "15 cm Çap", "15cm Diameter", 320, 198000, 225000, 175000, 6, 130000, 24, false],
          ["GP-MLD-208-20", "قطر ۲۰ سانتی‌متر (پرفروش)", "20 cm Çap", "20cm Diameter", 430, 245000, 280000, 218000, 6, 165000, 4, true],
          ["GP-MLD-208-25", "قطر ۲۵ سانتی‌متر", "25 cm Çap", "25cm Diameter", 560, 295000, 330000, 265000, 6, 198000, 18, false],
        ],
      },
      {
        sku: "GP-RAW-089",
        slug: "frozen-whipping-cream-pro-5kg",
        cat: "chocolate-cream",
        brand: "کولاک / میهن پرو",
        fa: "خامه قنادی منجمد ممتاز پرچرب با فرم‌دهی فوق‌العاده سریع",
        tr: "Yüksek Kıvamlı Profesyonel Dondurulmuş Pastacı Kreması",
        en: "Premium High-Stability Whipping Pastry Cream",
        sub: "High-Yield Confectionery Whipping Cream - Express Cold Delivery",
        desc_fa: "خامه قنادی با ماندگاری فرم بالا در دمای محیط و بافت سبک بدون ترک‌خوردگی، مخصوص خامه‌کشی کیک‌های طبقاتی و پایپینگ گل.",
        desc_tr: "Çatlama yapmayan, yüksek hacimli profesyonel pastacı kreması.",
        desc_en: "High-stability whipping cream ideal for tiered cake frosting and intricate piping.",
        usage_fa: "به حالت نیمه‌بستنی با همزن برقی ۵ الی ۷ دقیقه زده شود. ارسال ویژه با پیک سریع شهری.",
        emoji: "🍦",
        specs: { "میزان چربی": "۳۰ درصد استاندارد", "شرایط نگهداری": "فریزر -۱۸ درجه", "روش ارسال": "پیک فوری شهری / تحویل حضوری", "بسته‌بندی": "سطل / کارتن بهداشتی" },
        perishable: true,
        expiry: daysFromNow(18), // Triggers Smart Expiry Alert in Admin BI!
        amazing: true,
        express: true,
        sales: 280,
        variants: [
          ["GP-RAW-089-1K", "بسته ۱ کیلوگرمی", "1 kg Paket", "1kg Pack", 1000, 155000, 178000, 142000, 8, 118000, 32, false],
          ["GP-RAW-089-5K", "کارتن ۵ کیلوگرمی کارگاهی", "5 kg Koli", "5kg Box", 5000, 680000, 760000, 635000, 3, 540000, 12, true],
        ],
      },
      {
        sku: "GP-TOL-401",
        slug: "stainless-piping-nozzle-set-24pc",
        cat: "piping-nozzles",
        brand: "ویل‌تون استایل",
        fa: "ست ۲۴ عددی ماسوره استیل ضدزنگ یک‌تکه به همراه قیف سیلیکونی و تبدیل",
        tr: "24 Parça Paslanmaz Çelik Duy Seti + Silikon Sıkma Torbası",
        en: "24-Piece Seamless Stainless Piping Nozzle & Bag Set",
        sub: "304 Stainless Steel Pastry Nozzles with Coupler & Bag",
        desc_fa: "مجموعه کامل پرکاربردترین ماسوره‌های گلبرگ، شکوفه، برگ، حصیری و ساده از استیل ۳۰۴ بدون درز همراه با جعبه نظم‌دهنده پلاستیکی.",
        desc_tr: "304 paslanmaz çelikten üretilmiş, kutulu 24 parça krem şanti duy seti.",
        desc_en: "Complete 304 stainless steel piping tip collection with reusable bag and organizer box.",
        usage_fa: "پس از استفاده با آب گرم شسته و خشک نمایید.",
        emoji: "🎂",
        specs: { "جنس ماسوره": "استیل ۳۰۴ ضدزنگ", "تعداد قطعه": "۲۴ ماسوره + قیف + ۲ تبدیل", "جعبه نگهداری": "پلاستیک شفاف قفل‌دار", "کاربرد": "تزئین کیک و کاپ‌کیک" },
        perishable: false,
        expiry: null,
        amazing: true,
        express: true,
        sales: 345,
        variants: [
          ["GP-TOL-401-12", "ست ۱۲ عددی خانگی", "12'li Set", "12-Piece Set", 210, 215000, 250000, 190000, 6, 145000, 40, false],
          ["GP-TOL-401-24", "ست ۲۴ عددی حرفه‌ای + جعبه", "24'lü Pro Set", "24-Piece Pro Set", 410, 385000, 470000, 340000, 5, 260000, 38, true],
        ],
      },
      {
        sku: "GP-PCK-355",
        slug: "muffin-cupcake-liners-200pc",
        cat: "boxes-boards",
        brand: "گسترش پلاستیک",
        fa: "کپسول کاغذی مافین و کاپ‌کیک ضدچربی نسوز (بسته ۲۰۰ عددی)",
        tr: "200'lü Yağ Geçirmez Yanmaz Muffin ve Cupcake Kağıdı",
        en: "200-Pack Greaseproof Baking Muffin & Cupcake Liners",
        sub: "Food-Grade Greaseproof Cupcake Paper Cups 200pcs",
        desc_fa: "کاغذ کپسولی مقاوم در برابر حرارت فر تا ۲۲۰ درجه، بدون پس دادن روغن و تغییر رنگ پس از پخت.",
        desc_tr: "220°C fırına dayanıklı, yağ geçirmeyen kaliteli cupcake kapsülleri.",
        desc_en: "Oven-safe up to 220°C greaseproof cupcake liners that keep colors crisp after baking.",
        usage_fa: "داخل سینی مافین قرار داده و دو سوم حجم را از مایه کیک پر کنید.",
        emoji: "🧁",
        specs: { "قطر کف": "۵ سانتی‌متر استاندارد", "ویژگی": "ضدچربی و نسوز", "تعداد در بسته": "۲۰۰ عدد", "رنگ": "سفید / طرح‌دار قنادی" },
        perishable: false,
        expiry: null,
        amazing: false,
        express: true,
        sales: 390,
        variants: [
          ["GP-PCK-355-200", "بسته ۲۰۰ عددی", "200'lü Paket", "Pack of 200", 160, 115000, 130000, 98000, 10, 75000, 260, true],
          ["GP-PCK-355-1000", "بسته ۱۰۰۰ عددی کارگاهی", "1000'li Atölye", "Pack of 1000", 780, 470000, 540000, 435000, 3, 340000, 75, false],
        ],
      },
      {
        sku: "GP-PCK-380",
        slug: "gold-laminated-cake-boards-25pc",
        cat: "boxes-boards",
        brand: "گسترش پلاستیک",
        fa: "زیرکیکی طلایی ضخیم لمینت ضدآب (بسته ۲۵ عددی)",
        tr: "25'li Kalın Altın Laminasyonlu Su Geçirmez Pasta Altlığı",
        en: "25-Pack Thick Gold Laminated Waterproof Cake Boards",
        sub: "Heavy-Duty 3mm Gold Laminated Round Cake Drum Boards",
        desc_fa: "زیرکیکی مقوایی ۳ میلی‌متری با روکش طلایی لمینت ضد رطوبت و چربی، مقاوم در برابر وزن کیک‌های چندکیلویی.",
        desc_tr: "Ağır pastalar için 3mm kalınlığında su ve yağ geçirmez altın pasta altlığı.",
        desc_en: "Sturdy 3mm waterproof gold-foil cake boards engineered for heavy layered cakes.",
        usage_fa: "هم‌سایز با ظرف کریستالی و جعبه کیک انتخاب شود.",
        emoji: "📦",
        specs: { "ضخامت": "۳ میلی‌متر فشرده", "روکش": "لمینت طلایی ضدآب", "شکل": "گرد لبه‌صاف", "تعداد": "۲۵ عددی / ۱۰۰ عددی" },
        perishable: false,
        expiry: null,
        amazing: false,
        express: true,
        sales: 325,
        variants: [
          ["GP-PCK-380-22", "قطر ۲۲ سانت (بسته ۲۵ عددی)", "22 cm (25 Adet)", "22cm (25 pcs)", 950, 210000, 240000, 185000, 6, 145000, 115, true],
          ["GP-PCK-380-28", "قطر ۲۸ سانت (بسته ۲۵ عددی)", "28 cm (25 Adet)", "28cm (25 pcs)", 1350, 275000, 310000, 245000, 6, 190000, 88, false],
        ],
      },
      {
        sku: "GP-RAW-165",
        slug: "gel-food-coloring-kit-12colors",
        cat: "colors-flavors",
        brand: "دکتر گاستو / ویلتون",
        fa: "پک ۱۲ رنگ خوراکی ژله‌ای غلیظ مخصوص خامه، فوندانت و ماکارون",
        tr: "12'li Yoğun Jel Gıda Boyası Seti (Krema ve Şeker Hamuru)",
        en: "12-Color Concentrated Gel Food Coloring Kit",
        sub: "Concentrated No-Taste Gel Food Colors - 12 Vibrant Shades",
        desc_fa: "رنگ خوراکی ژله‌ای بسیار غلیظ بدون تغییر بافت خامه و بدون ایجاد تلخی، دارای ۱۲ طیف اصلی قنادی.",
        desc_tr: "Kremanın kıvamını bozmayan, acılık vermeyen 12'li yoğun jel gıda boyası.",
        desc_en: "Vibrant concentrated gel colors that never thin out buttercream or fondant.",
        usage_fa: "با نوک خلال دندان مقدار بسیار کم به خامه یا فوندانت اضافه شود.",
        emoji: "🎨",
        specs: { "نوع رنگ": "ژله‌ای غلیظ", "تعداد رنگ": "۱۲ رنگ اصلی", "مجوز بهداشت": "دارای سیب سلامت", "کاربرد": "خامه، فوندانت، باترکریم" },
        perishable: true,
        expiry: daysFromNow(22), // Triggers Expiry Alert
        amazing: false,
        express: true,
        sales: 215,
        variants: [
          ["GP-RAW-165-12", "پک کامل ۱۲ رنگ (۳۰ گرمی)", "12'li Tam Set", "Full 12-Color Kit", 420, 490000, 560000, 440000, 4, 345000, 27, true],
        ],
      },
      {
        sku: "GP-TOL-440",
        slug: "digital-pastry-kitchen-scale-10kg",
        cat: "scales-thermometers",
        brand: "پرسیژن شف",
        fa: "ترازوی دیجیتال دقیق قنادی (دقت ۱ گرم تا ظرفیت ۱۰ کیلوگرم)",
        tr: "1 gr Hassasiyetli 10 kg Dijital Pastacı Terazisi",
        en: "Precision Digital Pastry Scale (1g Accuracy up to 10kg)",
        sub: "Digital Confectionery Scale 1g/10kg with Tare Function",
        desc_fa: "ترازوی دقیق با کلید پارسنگ (Tare)، نمایشگر نوردار خوانا و کفه استیل ضدزنگ مناسب وزن‌کشی دقیق آرد، رنگ و شکلات.",
        desc_tr: "Dara alma özellikli, paslanmaz çelik yüzeyli hassas pastacılık terazisi.",
        desc_en: "Stainless platform digital baking scale with instant tare and backlit LCD.",
        usage_fa: "روی سطح کاملاً صاف قرار داده شود. دارای دو باتری نیم‌قلمی.",
        emoji: "⚖️",
        specs: { "دقت اندازه‌گیری": "۱ گرم واقعی", "حداکثر وزن": "۱۰ کیلوگرم", "کلید پارسنگ": "دارد (Tare)", "واحدها": "گرم، اونس، میلی‌لیتر" },
        perishable: false,
        expiry: null,
        amazing: false,
        express: true,
        sales: 195,
        variants: [
          ["GP-TOL-440-1", "تک‌عددی (کفه استیل)", "Tekli Çelik Yüzey", "Single Stainless", 480, 460000, 520000, 410000, 5, 315000, 3, true], // Triggers Low-Stock Alert!
        ],
      },
      {
        sku: "GP-OCC-510",
        slug: "luxury-gold-birthday-candle-topper-set",
        cat: "birthday-yalda",
        brand: "گسترش تم",
        fa: "پک شمع مدادی طلایی و تاپر پلکسی تولد (ست ۱۲ عددی + تاپر)",
        tr: "Altın Uzun Doğum Günü Mumu ve Pleksi Pasta Süsü Seti",
        en: "Luxury Gold Tall Birthday Candles & Acrylic Topper Set",
        sub: "Smokeless Gold Metallic Candles + Acrylic Happy Birthday Topper",
        desc_fa: "شمع‌های مدادی متالیک بدون دود و چکه همراه با تاپر آینه‌ای طلایی باکیفیت، قابل شستشو و استفاده مجدد.",
        desc_tr: "Dumansız altın metalik mumlar ve ayna pleksi pasta süsü.",
        desc_en: "Dripless metallic gold birthday candles paired with reusable mirror-acrylic topper.",
        usage_fa: "محافظ نایلونی روی تاپر پلکسی پیش از قرار دادن روی کیک جدا شود.",
        emoji: "🎉",
        specs: { "نوع شمع": "مدادی متالیک بدون چکه", "جنس تاپر": "پلکسی آینه‌ای طلایی", "تعداد": "۱۲ شمع + ۱ تاپر", "مناسبت": "تولد و سالگرد" },
        perishable: false,
        expiry: null,
        amazing: false,
        express: true,
        sales: 260,
        variants: [
          ["GP-OCC-510-1", "ست تکی کادویی", "Tekli Set", "Single Gift Set", 90, 88000, 105000, 74000, 12, 52000, 150, true],
          ["GP-OCC-510-20", "بسته ۲۰ عددی فروشگاهی", "20'li Toptan Paket", "20-Pack Wholesale", 1800, 1420000, 1760000, 1340000, 2, 1020000, 19, false],
        ],
      },
    ];

    for (const p of productsData) {
      const pres = await client.query(
        `INSERT INTO products (
          sku, slug, category_id, brand, title_fa, title_tr, title_en, subtitle_en,
          description_fa, description_tr, description_en, usage_guide_fa, emoji_visual,
          specs_json, is_perishable, expiry_date, is_amazing, amazing_ends_at, express_today,
          rating_avg, review_count, sales_count
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16,$17,$18,$19,$20,$21,$22)
        ON CONFLICT (sku) DO UPDATE SET title_fa = EXCLUDED.title_fa
        RETURNING id`,
        [
          p.sku, p.slug, catIds[p.cat], p.brand, p.fa, p.tr, p.en, p.sub,
          p.desc_fa, p.desc_tr, p.desc_en, p.usage_fa, p.emoji,
          JSON.stringify(p.specs), p.perishable, p.expiry, p.amazing,
          p.amazing ? amazingEnd : null, p.express,
          4.85, Math.floor(p.sales / 4), p.sales,
        ]
      );
      const productId = pres.rows[0].id;

      for (const v of p.variants) {
        await client.query(
          `INSERT INTO product_variants (
            product_id, variant_sku, label_fa, label_tr, label_en, weight_grams,
            price, compare_at_price, wholesale_price, wholesale_min_qty, cost_price, stock, is_default
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
          ON CONFLICT (variant_sku) DO NOTHING`,
          [productId, ...v]
        );
      }

      // Seed 1 review per product if none exists
      const revCheck = await client.query("SELECT COUNT(*)::int AS c FROM reviews WHERE product_id=$1", [productId]);
      if (revCheck.rows[0].c === 0) {
        await client.query(
          `INSERT INTO reviews (product_id, author_name, rating, comment, is_approved)
           VALUES ($1,$2,$3,$4,true)`,
          [productId, "مهدی قناد (کارگاه وانیلا)", 5, "کیفیت بسیار عالی و بسته‌بندی تمیز، ارسال هم خیلی سریع انجام شد. برای خرید عمده کاملاً به‌صرفه است."]
        );
      }
    }

    // 5. Coupons
    const coupons = [
      ["GOSTARESH10", "تخفیف ۱۰ درصدی خرید اول", "percent", 10, 300000, 250000, null, 500],
      ["BAKER15", "تخفیف ویژه همکاران قناد", "percent", 15, 1000000, 800000, "pro_baker", 300],
      ["FREESHIP", "ارسال رایگان ویژه سفارش بالای یک میلیون", "free_shipping", 0, 1000000, null, null, 500],
      ["YALDA50", "تخفیف ۵۰ هزار تومانی مناسبتی", "fixed", 50000, 400000, 50000, null, 200],
    ];
    for (const cp of coupons) {
      await client.query(
        `INSERT INTO coupons (code, title_fa, discount_type, discount_value, min_order_amount, max_discount_amount, allowed_tier, usage_limit, expires_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8, NOW() + INTERVAL '180 days')
         ON CONFLICT (code) DO NOTHING`,
        cp
      );
    }

    // 6. Affiliates (همکاری در فروش)
    const affiliates = [
      ["استاد الهام شیرازی (آموزشگاه کیک)", "09128881122", "CHEFELHAM", 6.0, "IR120170000000123456789012", "active", 18400000, 1104000, 500000, 14],
      ["پیج قنادی خانگی شیرین‌کام", "09362223344", "SHIRINKAM", 5.0, "IR450120000000987654321098", "active", 9250000, 462500, 0, 8],
    ];
    for (const af of affiliates) {
      await client.query(
        `INSERT INTO affiliates (full_name, phone, ref_code, commission_percent, iban, status, total_sales, total_commission, paid_commission, orders_count)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (ref_code) DO NOTHING`,
        af
      );
    }

    // 7. Sample QR Codes
    const qrCheck = await client.query("SELECT COUNT(*)::int AS c FROM qr_codes");
    if (qrCheck.rows[0].c === 0) {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://193.242.208.208:8510";
      const qrs = [
        ["صفحه اصلی فروشگاه گسترش پلاستیک (کارت ویزیت)", `${siteUrl}`, "site", "home"],
        ["قفسه ظروف کریستالی کیک ۲۲ سانت", `${siteUrl}/product/crystal-dome-cake-container-22cm`, "product", "crystal-dome-cake-container-22cm"],
        ["قفسه شکلات سکه‌ای ۵۵٪ کارگاهی", `${siteUrl}/product/dark-couverture-chocolate-coins-55`, "product", "dark-couverture-chocolate-coins-55"],
        ["لوکیشن مغازه در نقشه نشان", "https://nshn.ir/?lat=35.6762&lng=51.4188", "location", "neshan"],
      ];
      for (const q of qrs) {
        await client.query(
          `INSERT INTO qr_codes (title, target_url, entity_type, entity_slug) VALUES ($1,$2,$3,$4)`,
          q
        );
      }
    }

    // 8. Sample Orders for BI Dashboard
    const ordCheck = await client.query("SELECT COUNT(*)::int AS c FROM orders");
    if (ordCheck.rows[0].c === 0) {
      const sampleOrders = [
        ["GP-4821", "کارگاه شیرینی‌پزی وانیلا", "09121112233", "pro_baker", "تهران", "خیابان ولیعصر، پلاک ۱۲", "shaparak_online", "paid", "tipax_freight", "preparing", 4580000, 320600, 0, 120000, 4379400, "CHEFELHAM", 218970],
        ["GP-4820", "سارا محمدی", "09127778899", "loyal", "تهران", "سعادت‌آباد، بلوار دریا، پلاک ۲۴", "shaparak_online", "paid", "city_express", "packed", 715000, 28600, 0, 55000, 741400, "", 0],
        ["GP-4819", "پخش عمده شیرینی تبریز", "09124445566", "wholesale", "تبریز", "خیابان امام، بازار قنادان", "card_to_card", "verified", "tipax_freight", "shipped", 8900000, 1068000, 0, 0, 7832000, "SHIRINKAM", 391600],
        ["GP-4818", "نگار رضایی", "09351119988", "home", "کرج", "دریافت حضوری از فروشگاه", "cod_approved", "pending", "in_store_pickup", "pending", 490000, 0, 49000, 0, 441000, "", 0],
      ];
      for (const o of sampleOrders) {
        const or = await client.query(
          `INSERT INTO orders (
            order_number, customer_name, customer_phone, customer_tier, city, address,
            payment_method, payment_status, delivery_method, status,
            subtotal, tier_discount, coupon_discount, shipping_cost, total_amount,
            affiliate_code, affiliate_commission
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
          RETURNING id`,
          o
        );
        await client.query(
          `INSERT INTO order_items (order_id, product_title, variant_label, sku, qty, unit_price, line_total)
           VALUES ($1, 'ظرف کریستالی شفاف کیک ۲۲ سانت', 'بسته ۵۰ عددی', 'GP-PCK-312-50', 2, 295000, 590000)`,
          [or.rows[0].id]
        );
      }
    }

    await client.query("COMMIT");
    console.log("Database seed completed successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
