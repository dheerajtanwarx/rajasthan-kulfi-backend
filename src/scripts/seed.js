import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDB } from "../config/db.js";
import { uploadBuffer } from "../config/cloudinary.js";
import { ensureDefaultAdmin } from "../utils/ensureAdmin.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Testimonial from "../models/Testimonial.js";
import GalleryItem from "../models/GalleryItem.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Local seed images live in the frontend's public/images folder (repo root).
const IMAGES_DIR = path.resolve(__dirname, "../../../public/images");

const IMAGE_FILES = {
  hero: "hero-kulfi.jpg",
  kaju: "product-kaju.jpg",
  falooda: "product-falooda.jpg",
  shake: "product-shake.jpg",
  rabdi: "product-rabdi.jpg",
};

async function uploadSeedImages() {
  const map = {};
  for (const [key, file] of Object.entries(IMAGE_FILES)) {
    const fp = path.join(IMAGES_DIR, file);
    if (!fs.existsSync(fp)) {
      console.warn(`⚠️  Missing seed image ${fp} — using local path fallback.`);
      map[key] = { url: `/images/${file}`, publicId: "", width: 1200, height: 1500 };
      continue;
    }
    const buffer = fs.readFileSync(fp);
    const res = await uploadBuffer(buffer, `${process.env.CLOUDINARY_FOLDER || "rajasthan_kulfi"}/seed`);
    console.log(`   ↑ uploaded ${file}`);
    map[key] = res;
  }
  return map;
}

const CATEGORIES = [
  { name: "Kulfi", order: 1, description: "Slow-churned matka kulfi, our signature craft." },
  { name: "Kulfi Faluda", order: 2, description: "Kulfi crowned with silky faluda strands." },
  { name: "Rabdi Faluda", order: 3, description: "Reduced-milk rabdi layered with faluda." },
  { name: "Milk Shakes", order: 4, description: "Thick, chilled shakes blended fresh." },
  { name: "Milk Badam", order: 5, description: "Saffron badam milk, warm or chilled." },
  { name: "Rabdi", order: 6, description: "Six-hour simmered rabdi with nuts." },
  { name: "Gulab Jamun", order: 7, description: "Soft khoya jamun soaked in rose syrup." },
  { name: "Seasonal Specials", order: 8, description: "Limited seasonal delights." },
];

function buildProducts(img) {
  const P = (o) => o;
  return [
    P({ name: "Malai Kulfi", category: "kulfi", tag: "Signature", price: 40, unit: "per piece", featured: true,
      shortDescription: "Slow-cooked pure milk, saffron threads, roasted pistachios.",
      description: "Our flagship kulfi — pure buffalo milk reduced for six hours over a slow flame, kissed with Kashmiri saffron and hand-crushed pistachios, then set the old way in earthen matkas.",
      ingredients: ["Full-cream milk", "Sugar", "Kashmiri saffron", "Pistachio", "Cardamom"],
      images: [img.hero] }),
    P({ name: "Kaju Pista Kulfi", category: "kulfi", tag: "Royal", price: 60, unit: "per piece", featured: true,
      shortDescription: "Rich cashew & pistachio kulfi, an heirloom recipe.",
      description: "A regal kulfi loaded with roasted cashews and pistachios — an heirloom Rajasthani recipe passed down three generations.",
      ingredients: ["Full-cream milk", "Cashew", "Pistachio", "Sugar", "Cardamom"],
      images: [img.kaju] }),
    P({ name: "Kesar Badam Kulfi", category: "kulfi", tag: "Classic", price: 50, unit: "per piece",
      shortDescription: "Saffron & almond kulfi, delicately fragrant.",
      description: "Saffron and finely ground almonds fold into slow-reduced milk for a fragrant, melt-in-the-mouth kulfi.",
      ingredients: ["Full-cream milk", "Almond", "Saffron", "Sugar"],
      images: [img.hero] }),
    P({ name: "Kulfi Faluda", category: "kulfi-faluda", tag: "Bestseller", price: 80, unit: "per plate", featured: true,
      shortDescription: "Malai kulfi over silky faluda, rose & basil seeds.",
      description: "A tall glass of nostalgia — our malai kulfi over hand-pulled faluda strands, rose syrup, basil seeds and a drizzle of thickened milk.",
      ingredients: ["Malai kulfi", "Faluda vermicelli", "Rose syrup", "Basil seeds", "Milk"],
      images: [img.falooda] }),
    P({ name: "Rabdi Faluda", category: "rabdi-faluda", tag: "Traditional", price: 90, unit: "per plate", featured: true,
      shortDescription: "Kesar rabdi layered with faluda & nuts.",
      description: "Thick kesar rabdi layered with faluda strands, rose, and a shower of chopped nuts. Pure indulgence.",
      ingredients: ["Kesar rabdi", "Faluda vermicelli", "Rose syrup", "Mixed nuts"],
      images: [img.rabdi] }),
    P({ name: "Mango Milkshake", category: "milk-shakes", tag: "Seasonal", price: 70, unit: "per glass", featured: true,
      shortDescription: "Alphonso mangoes blended with thick creamy milk.",
      description: "Sun-ripened Alphonso mangoes blended with our thick chilled milk and a scoop of malai kulfi.",
      ingredients: ["Alphonso mango", "Full-cream milk", "Sugar", "Kulfi"],
      images: [img.shake] }),
    P({ name: "Rose Milkshake", category: "milk-shakes", tag: "Classic", price: 60, unit: "per glass",
      shortDescription: "Fragrant rose & chilled creamy milk.",
      description: "A blush-pink classic — fragrant rose syrup whisked into thick chilled milk.",
      ingredients: ["Rose syrup", "Full-cream milk", "Sugar"],
      images: [img.shake] }),
    P({ name: "Kesar Milk Badam", category: "milk-badam", tag: "Wholesome", price: 50, unit: "per glass",
      shortDescription: "Saffron almond milk, warm or chilled.",
      description: "Slow-simmered milk with ground almonds, saffron and cardamom — comfort in a glass.",
      ingredients: ["Full-cream milk", "Almond", "Saffron", "Cardamom", "Sugar"],
      images: [img.hero] }),
    P({ name: "Kesar Rabdi", category: "rabdi", tag: "Traditional", price: 90, unit: "per 250g", featured: true,
      shortDescription: "Reduced milk, saffron, cardamom, layered with nuts.",
      description: "Milk reduced for hours until it collects in golden layers, sweetened lightly and perfumed with saffron and cardamom.",
      ingredients: ["Full-cream milk", "Saffron", "Cardamom", "Pistachio", "Almond"],
      images: [img.rabdi] }),
    P({ name: "Gulab Jamun", category: "gulab-jamun", tag: "Classic", price: 30, unit: "per 2 pieces",
      shortDescription: "Soft khoya jamun soaked in rose syrup.",
      description: "Pillow-soft khoya dumplings fried to a deep amber and soaked in fragrant rose-cardamom syrup.",
      ingredients: ["Khoya", "Refined flour", "Sugar syrup", "Rose water", "Cardamom"],
      images: [img.rabdi] }),
    P({ name: "Paan Kulfi", category: "seasonal-specials", tag: "Seasonal", price: 55, unit: "per piece",
      shortDescription: "Meetha-paan flavoured kulfi, a festive favourite.",
      description: "A festive special — gulkand, fennel and meetha-paan notes folded into creamy kulfi.",
      ingredients: ["Full-cream milk", "Gulkand", "Fennel", "Paan essence", "Sugar"],
      images: [img.kaju] }),
  ];
}

const TESTIMONIALS = [
  { name: "Sunita Aggarwal", role: "Wedding order · Karnal", rating: 5, order: 1,
    quote: "We served their kulfi faluda at our daughter's wedding for 500 guests. Every single person asked where it was from. Simply the best in Karnal." },
  { name: "Rohit Mehta", role: "Regular customer · 20 years", rating: 5, order: 2,
    quote: "I've been eating here since I was a child. The malai kulfi tastes exactly the same as it did 20 years ago — that's real consistency." },
  { name: "The Bansal Family", role: "Birthday party", rating: 5, order: 3,
    quote: "Ordered rabdi faluda and gulab jamun for my son's birthday. Fresh, generous portions, and delivered right on time. Highly recommended." },
  { name: "Priya Sharma", role: "Corporate event", rating: 5, order: 4,
    quote: "Booked them for our office Diwali function. Professional, hygienic, and the kaju pista kulfi was a total hit with the whole team." },
  { name: "Amit Chugh", role: "Happy customer", rating: 5, order: 5,
    quote: "60 years of trust you can actually taste. Nothing artificial, just pure dairy done the traditional way. My family's favourite spot." },
];

async function seed() {
  await connectDB();
  await ensureDefaultAdmin();

  console.log("☁️  Uploading seed images to Cloudinary…");
  const img = await uploadSeedImages();
  const asImage = (r, alt) => ({ url: r.url, publicId: r.publicId, alt: alt || "" });

  console.log("🧹  Clearing existing catalog…");
  await Promise.all([
    Category.deleteMany({}),
    Product.deleteMany({}),
    Testimonial.deleteMany({}),
    GalleryItem.deleteMany({}),
  ]);

  console.log("📂  Inserting categories…");
  await Category.create(CATEGORIES);

  console.log("🍦  Inserting products…");
  const products = buildProducts(img).map((p) => ({
    ...p,
    categoryName: CATEGORIES.find((c) => c.name.toLowerCase().replace(/[\s]+/g, "-") === p.category)?.name || "",
    images: p.images.map((r) => asImage(r, p.name)),
  }));
  for (const p of products) await Product.create(p); // create() → runs slug hook per doc

  console.log("⭐  Inserting testimonials…");
  await Testimonial.create(TESTIMONIALS);

  console.log("🖼️  Inserting gallery…");
  const galleryPairs = [
    [img.hero, "products", "Signature malai kulfi"],
    [img.kaju, "products", "Kaju pista kulfi"],
    [img.falooda, "products", "Kulfi faluda"],
    [img.rabdi, "products", "Kesar rabdi"],
    [img.shake, "products", "Mango milkshake"],
    [img.hero, "store", "Our Karnal store"],
    [img.falooda, "events", "Wedding dessert counter"],
    [img.kaju, "customers", "Happy customers"],
  ];
  await GalleryItem.create(
    galleryPairs.map(([r, category, title], i) => ({
      title,
      category,
      order: i,
      image: { url: r.url, publicId: r.publicId, width: r.width || 0, height: r.height || 0 },
    }))
  );

  console.log("\n✅  Seed complete!");
  console.log(`   Categories: ${CATEGORIES.length} · Products: ${products.length} · Testimonials: ${TESTIMONIALS.length} · Gallery: ${galleryPairs.length}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
