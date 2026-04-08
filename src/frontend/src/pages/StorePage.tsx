import { Badge } from "@/components/ui/badge";
import { Link } from "@tanstack/react-router";
import { ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { addToCart, getCart } from "../lib/storage";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  category: string;
}

const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Ultra-Soft Overnight Pads",
    description:
      "Extra-long coverage for overnight protection. Breathable top layer for comfort.",
    price: 299,
    emoji: "🩹",
    category: "Pads",
  },
  {
    id: "p2",
    name: "Organic Cotton Tampons",
    description:
      "Hypoallergenic, unscented, 100% organic cotton. Regular absorbency.",
    price: 350,
    emoji: "🌿",
    category: "Tampons",
  },
  {
    id: "p3",
    name: "Menstrual Cup (Small)",
    description:
      "Reusable, eco-friendly silicone cup. Lasts up to 12 hours. Zero leakage.",
    price: 799,
    emoji: "🥤",
    category: "Menstrual Cup",
  },
  {
    id: "p4",
    name: "Portable Heating Pad",
    description:
      "USB-rechargeable wrap pad for soothing cramp relief. Auto-shutoff in 2 hours.",
    price: 1199,
    emoji: "🔥",
    category: "Heating Pad",
  },
  {
    id: "p5",
    name: "Iron & Folate Supplement",
    description:
      "60 tablets. Supports energy levels during menstruation. Vegan formula.",
    price: 599,
    emoji: "💊",
    category: "Supplements",
  },
  {
    id: "p6",
    name: "Feminine Hygiene Wash",
    description:
      "pH-balanced, gentle foam cleanser. Dermatologically tested. 200ml.",
    price: 449,
    emoji: "🧴",
    category: "Hygiene",
  },
  {
    id: "p7",
    name: "Period Underwear (M)",
    description: "Absorbent, leak-proof underwear. Washable and reusable.",
    price: 999,
    emoji: "👙",
    category: "Period Underwear",
  },
  {
    id: "p8",
    name: "Magnesium Supplement",
    description: "90 capsules. Reduces PMS cramps and supports mood balance.",
    price: 699,
    emoji: "✨",
    category: "Supplements",
  },
  {
    id: "p9",
    name: "Organic Panty Liners",
    description: "30 liners per pack. Light daily protection. Chemical-free.",
    price: 199,
    emoji: "🌸",
    category: "Liners",
  },
  {
    id: "p10",
    name: "Complete Hygiene Kit",
    description:
      "Curated kit: wash, liners, cotton wipes, and travel bag. Period-ready essentials.",
    price: 1499,
    emoji: "🎀",
    category: "Hygiene Kit",
  },
];

const CATEGORIES = [
  "All",
  "Pads",
  "Tampons",
  "Menstrual Cup",
  "Heating Pad",
  "Supplements",
  "Hygiene",
  "Period Underwear",
  "Liners",
  "Hygiene Kit",
];

export default function StorePage() {
  const [cartCount, setCartCount] = useState(0);
  const [cartIds, setCartIds] = useState<Set<string>>(new Set());
  const [activeCategory, setActiveCategory] = useState("All");
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const cart = getCart();
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
    setCartIds(new Set(cart.map((item) => item.id)));
  }, []);

  function handleAdd(product: Product) {
    if (cartIds.has(product.id)) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.emoji,
      description: product.description,
      category: product.category,
    });
    const cart = getCart();
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
    setCartIds(new Set(cart.map((item) => item.id)));
    setAddedIds((prev) => new Set(prev).add(product.id));
    setTimeout(() => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 2000);
  }

  const filtered =
    activeCategory === "All"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <Layout>
      <div className="flex flex-col gap-5 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between pt-2">
          <div>
            <h1 className="text-2xl font-bold text-foreground font-display">
              Wellness Store
            </h1>
            <p className="text-sm text-muted-foreground">
              Curated products for your health
            </p>
          </div>
          <Link to="/cart" data-ocid="cart-link">
            <div className="relative p-2.5 bg-card rounded-xl shadow-card border border-border/50 transition-smooth hover:shadow-md">
              <ShoppingCart size={20} className="text-foreground" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center text-[10px] font-bold text-primary-foreground bg-primary rounded-full">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </div>
          </Link>
        </div>

        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              data-ocid={`cat-filter-${cat.toLowerCase().replace(/\s+/g, "-")}`}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-smooth ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-card border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((product) => {
            const isInCart = cartIds.has(product.id);
            const justAdded = addedIds.has(product.id);
            return (
              <div
                key={product.id}
                className="bg-card rounded-2xl border border-border/50 overflow-hidden flex flex-col transition-smooth hover:shadow-md"
                style={{
                  boxShadow:
                    "0 2px 8px oklch(0.18 0.04 15 / 0.07), 0 1px 2px oklch(0.18 0.04 15 / 0.04)",
                }}
                data-ocid={`product-${product.id}`}
              >
                {/* Emoji image area */}
                <div
                  className="w-full aspect-[4/3] flex items-center justify-center text-5xl"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.96 0.04 355) 0%, oklch(0.94 0.05 290) 100%)",
                  }}
                >
                  {product.emoji}
                </div>

                {/* Content */}
                <div className="p-3 flex flex-col flex-1 gap-1.5">
                  <Badge
                    variant="outline"
                    className="self-start text-[9px] px-1.5 py-0 h-4 font-medium"
                  >
                    {product.category}
                  </Badge>
                  <p className="font-semibold text-sm text-foreground leading-tight line-clamp-2">
                    {product.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2 flex-1">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="font-bold text-primary text-sm">
                      ₹{product.price.toLocaleString("en-IN")}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAdd(product)}
                      disabled={isInCart}
                      data-ocid={`add-to-cart-${product.id}`}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-smooth ${
                        isInCart
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                          : justAdded
                            ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                            : "bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border border-transparent"
                      }`}
                    >
                      {isInCart
                        ? "In Cart ✓"
                        : justAdded
                          ? "Added! ✓"
                          : "+ Cart"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div
            className="text-center py-12 text-muted-foreground"
            data-ocid="store-empty"
          >
            <p className="text-4xl mb-3">🛍️</p>
            <p className="font-semibold">No products in this category</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
