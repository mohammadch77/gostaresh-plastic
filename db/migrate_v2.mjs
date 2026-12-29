import fs from "node:fs";
import path from "node:path";
import pg from "pg";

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

    // 1. Brands table
    await client.query(`
      CREATE TABLE IF NOT EXISTS brands (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(120) UNIQUE NOT NULL,
        name_fa VARCHAR(140) NOT NULL,
        logo_url TEXT NOT NULL DEFAULT '',
        website_url TEXT NOT NULL DEFAULT '',
        description_fa TEXT NOT NULL DEFAULT '',
        is_featured BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 2. Tabriz 3-hour express columns on products
    await client.query(`
      ALTER TABLE products ADD COLUMN IF NOT EXISTS express_tabriz BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE products ADD COLUMN IF NOT EXISTS tabriz_express_note TEXT NOT NULL DEFAULT '';
    `);

    // 3. Seed default brands (idempotent)
    const defaultBrands = [
      [
        "gostaresh-plastic",
        "گسترش پلاستیک",
        "/images/stitch/prod_containers.jpg",
        "",
        "تولید و پخش مستقیم ظروف بسته‌بندی فودگرید، کریستالی و ملزومات تخصصی قنادی با قیمت کارخانه.",
        1,
      ],
      [
        "carat",
        "کارات (Carat)",
        "/images/stitch/prod_chocolate.jpg",
        "",
        "شکلات‌های حرفه‌ای تخته و سکه‌ای مخصوص گاناش، روکش کیک و شیرینی‌های مدرن.",
        2,
      ],
      [
        "bensdorp",
        "بنسروپ هلند",
        "/images/stitch/prod_chocolate.jpg",
        "",
        "پودر کاکائو آلکالایز تیره و ممتاز هلندی با عطر و رنگ بی‌نظیر برای قنادان حرفه‌ای.",
        3,
      ],
      [
        "koolhas",
        "کولهاس (Koolhas)",
        "/images/stitch/prod_almond_flour.jpg",
        "",
        "خامه قنادی و مواد اولیه پایدار با فرم‌دهی عالی جهت تزیین کیک‌های مجلسی.",
        4,
      ],
      [
        "artanik",
        "آرتانیک",
        "/images/stitch/prod_molds.jpg",
        "",
        "قالب‌های سیلیکونی پلاتینیوم، کمربندی و تفلون نچسب مخصوص پخت کیک و دسر فرانسوی.",
        5,
      ],
      [
        "chef-tools",
        "شف تولز (Chef Tools)",
        "/images/stitch/prod_nozzles.jpg",
        "",
        "ابزار خامه‌کشی، صفحه گردان آلومینیومی و ست‌های ماسوره استیل بدون درز کارگاهی.",
        6,
      ],
    ];

    for (const b of defaultBrands) {
      await client.query(
        `INSERT INTO brands (slug, name_fa, logo_url, website_url, description_fa, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (slug) DO NOTHING`,
        b
      );
    }

    // 4. Mark top products as Tabriz 3-hour express eligible if none marked yet
    const expCheck = await client.query(`SELECT COUNT(*)::int AS c FROM products WHERE express_tabriz = TRUE`);
    if ((expCheck.rows[0]?.c || 0) === 0) {
      await client.query(`
        UPDATE products
        SET express_tabriz = TRUE,
            tabriz_express_note = 'تحویل ۳ ساعته ویژه تبریز و حومه (ارسال رایگان خرید بالای ۲ میلیون)'
        WHERE id IN (SELECT id FROM products WHERE is_active = TRUE ORDER BY sales_count DESC LIMIT 6)
      `);
    }

    // 5. Update site_settings.company_info with new toggle controls (announcement OFF by default!)
    const curSet = await client.query<{ value_json: Record<string, unknown> }>(
      `SELECT value_json FROM site_settings WHERE key = 'company_info'`
    );
    if (curSet.rows[0]?.value_json) {
      const merged = {
        ...curSet.rows[0].value_json,
        announcement_enabled: false,
        announcement_link: curSet.rows[0].value_json.announcement_link || "/products?amazing=1",
        amazing_section_enabled:
          curSet.rows[0].value_json.amazing_section_enabled !== undefined
            ? curSet.rows[0].value_json.amazing_section_enabled
            : true,
        amazing_source: curSet.rows[0].value_json.amazing_source || "discounted",
      };
      await client.query(
        `UPDATE site_settings SET value_json = $1::jsonb, updated_at = NOW() WHERE key = 'company_info'`,
        [JSON.stringify(merged)]
      );
    }

    await client.query("COMMIT");
    console.log("Migration v2 (brands, Tabriz express, section toggles) completed successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Migration v2 error:", err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
