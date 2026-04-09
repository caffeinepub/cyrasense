import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { Check, ShoppingCart } from "lucide-react";
import { useCallback, useState } from "react";
import { Layout } from "../components/Layout";
import { addToCart, getCart } from "../lib/storage";
import type { CartItem } from "../types";

// ── Types ─────────────────────────────────────────────────────────────────────

type ProductCategory =
  | "Period Care"
  | "Comfort & Relief"
  | "Supplements"
  | "Wellness";

type FilterCategory = "All" | ProductCategory;

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  fallbackImageUrl: string;
  category: ProductCategory;
  badge?: string;
}

// ── Product Catalog ────────────────────────────────────────────────────────────

const PRODUCTS: Product[] = [
  // ── PERIOD CARE ──
  {
    id: "pc1",
    name: "Regular Pads (Pack of 30)",
    description:
      "Regular flow pads with cottony soft top sheet. Leak-lock protection for everyday comfort.",
    price: 199,
    imageUrl: "/assets/generated/product-pads.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-cloth-pads.dim_400x400.jpg",
    category: "Period Care",
    badge: "Everyday",
  },
  {
    id: "pc2",
    name: "Overnight Pads (Pack of 20)",
    description:
      "Extra-long, ultra-absorbent for heavy nights. Secure wings for complete coverage.",
    price: 249,
    imageUrl: "/assets/generated/product-pads.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-cloth-pads.dim_400x400.jpg",
    category: "Period Care",
    badge: "Heavy Flow",
  },
  {
    id: "pc3",
    name: "Ultra-Thin Panty Liners (Pack of 40)",
    description:
      "Slim daily liners for freshness and light discharge protection. Barely-there feel.",
    price: 149,
    imageUrl: "/assets/generated/product-pads.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-cloth-pads.dim_400x400.jpg",
    category: "Period Care",
  },
  {
    id: "pc4",
    name: "Organic Cotton Tampons (16ct)",
    description:
      "100% organic, breathable cotton. BPA-free applicator, dermatologist tested for sensitive skin.",
    price: 329,
    imageUrl: "/assets/generated/product-tampons.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-pads.dim_400x400.jpg",
    category: "Period Care",
    badge: "Organic",
  },
  {
    id: "pc5",
    name: "Menstrual Cup (Size 1)",
    description:
      "Medical-grade silicone, 12-hour leak-free protection. Reusable for 5+ years — eco & wallet friendly.",
    price: 799,
    imageUrl: "/assets/generated/product-menstrual-cup.dim_400x400.jpg",
    fallbackImageUrl:
      "/assets/generated/product-menstrual-disc.dim_400x400.jpg",
    category: "Period Care",
    badge: "Eco-Friendly",
  },
  {
    id: "pc6",
    name: "Reusable Cloth Pads (Set of 4)",
    description:
      "Soft organic cotton, machine washable. Eco-friendly & cost-effective for the long term.",
    price: 649,
    imageUrl: "/assets/generated/product-cloth-pads.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-pads.dim_400x400.jpg",
    category: "Period Care",
    badge: "Reusable",
  },
  {
    id: "pc7",
    name: "Menstrual Disc (Reusable)",
    description:
      "Flexible silicone disc for mess-free period sex. Holds 3× more than a tampon. Lasts 2 years.",
    price: 1099,
    imageUrl: "/assets/generated/product-menstrual-disc.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-menstrual-cup.dim_400x400.jpg",
    category: "Period Care",
    badge: "New",
  },
  {
    id: "pc8",
    name: "Intimate pH Balance Wash",
    description:
      "Gentle, soap-free intimate wash. Maintains natural pH balance. Gynaecologist tested formula.",
    price: 299,
    imageUrl: "/assets/generated/product-intimate-wash.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-pads.dim_400x400.jpg",
    category: "Period Care",
    badge: "pH Safe",
  },

  // ── COMFORT & RELIEF ──
  {
    id: "cr1",
    name: "Electric Heating Pad",
    description:
      "3 heat settings, auto shut-off, washable cover. Instant targeted cramp relief.",
    price: 1299,
    imageUrl: "/assets/generated/product-heating-pad.dim_400x400.jpg",
    fallbackImageUrl:
      "/assets/generated/product-hot-water-bottle.dim_400x400.jpg",
    category: "Comfort & Relief",
    badge: "Best Seller",
  },
  {
    id: "cr2",
    name: "Cramp Relief Roll-On",
    description:
      "Essential oil blend — clary sage, ginger & lavender. Easy roll-on, absorbs fast. 10ml.",
    price: 449,
    imageUrl: "/assets/generated/product-rollon.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-lavender-oil.dim_400x400.jpg",
    category: "Comfort & Relief",
  },
  {
    id: "cr3",
    name: "Period Pain Relief Patches (Pack of 6)",
    description:
      "Targeted heat therapy patches. Stick on, wear discreetly up to 8 hours. Drug-free.",
    price: 349,
    imageUrl: "/assets/generated/product-heating-pad.dim_400x400.jpg",
    fallbackImageUrl:
      "/assets/generated/product-hot-water-bottle.dim_400x400.jpg",
    category: "Comfort & Relief",
    badge: "Drug-Free",
  },
  {
    id: "cr4",
    name: "Hot Water Bottle with Fleece Cover",
    description:
      "Soft fleece cover, 1.8L capacity. Comforting warmth for cramp and back relief.",
    price: 599,
    imageUrl: "/assets/generated/product-hot-water-bottle.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-heating-pad.dim_400x400.jpg",
    category: "Comfort & Relief",
  },

  // ── SUPPLEMENTS ──
  {
    id: "sp1",
    name: "Iron + Folic Acid Tablets (60ct)",
    description:
      "Combat period fatigue & anemia. Gentle on stomach with no constipation. 60-day supply.",
    price: 299,
    imageUrl: "/assets/generated/product-supplements.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-magnesium.dim_400x400.jpg",
    category: "Supplements",
    badge: "Energy",
  },
  {
    id: "sp2",
    name: "Magnesium Glycinate (90 capsules)",
    description:
      "Clinically shown to reduce cramps and PMS symptoms. Highly bioavailable form.",
    price: 549,
    imageUrl: "/assets/generated/product-magnesium.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-supplements.dim_400x400.jpg",
    category: "Supplements",
    badge: "Popular",
  },
  {
    id: "sp3",
    name: "Women's Probiotic Blend (30 capsules)",
    description:
      "Supports vaginal flora balance & gut health. Shelf-stable formula, no refrigeration needed.",
    price: 699,
    imageUrl: "/assets/generated/product-probiotic.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-supplements.dim_400x400.jpg",
    category: "Supplements",
  },
  {
    id: "sp4",
    name: "Evening Primrose Oil (60 softgels)",
    description:
      "Rich in GLA for hormonal balance support. Eases PMS, breast tenderness, and mood swings.",
    price: 849,
    imageUrl: "/assets/generated/product-primrose-oil.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-supplements.dim_400x400.jpg",
    category: "Supplements",
    badge: "Hormonal",
  },
  {
    id: "sp5",
    name: "Vitamin D3 + K2 (60 capsules)",
    description:
      "Supports bone health, immunity, and mood regulation. Essential for hormonal wellbeing.",
    price: 499,
    imageUrl: "/assets/generated/product-vitamin-d3.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-supplements.dim_400x400.jpg",
    category: "Supplements",
    badge: "Immunity",
  },

  // ── WELLNESS ──
  {
    id: "wl1",
    name: "Period Comfort Herbal Tea (20 bags)",
    description:
      "Chamomile, ginger & raspberry leaf blend. Soothes cramps and bloating naturally.",
    price: 279,
    imageUrl: "/assets/generated/product-herbal-tea.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-lavender-oil.dim_400x400.jpg",
    category: "Wellness",
  },
  {
    id: "wl2",
    name: "Lavender Essential Oil Blend (10ml)",
    description:
      "Pure lavender for relaxation and stress relief. Great for diffuser or diluted massage.",
    price: 499,
    imageUrl: "/assets/generated/product-lavender-oil.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-rosehip-oil.dim_400x400.jpg",
    category: "Wellness",
    badge: "Aromatherapy",
  },
  {
    id: "wl3",
    name: "Yoga Mat (6mm, Non-slip)",
    description:
      "Extra-thick TPE foam, non-slip surface. Perfect for period yoga, stretching, and relaxation.",
    price: 1099,
    imageUrl: "/assets/generated/product-yoga-mat.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-herbal-tea.dim_400x400.jpg",
    category: "Wellness",
    badge: "Fitness",
  },
  {
    id: "wl4",
    name: "Period Underwear (Leak-proof)",
    description:
      "8-hour protection, moisture-wicking lining. Machine washable, reusable for 2+ years.",
    price: 899,
    imageUrl: "/assets/generated/product-period-underwear.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-cloth-pads.dim_400x400.jpg",
    category: "Wellness",
    badge: "Reusable",
  },
  {
    id: "wl5",
    name: "Rose Hip Oil Serum (30ml)",
    description:
      "Cold-pressed rosehip oil for skin nourishment. Reduces hormonal breakouts and scarring.",
    price: 649,
    imageUrl: "/assets/generated/product-rosehip-oil.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-lavender-oil.dim_400x400.jpg",
    category: "Wellness",
    badge: "Skincare",
  },
  {
    id: "wl6",
    name: "Cramp Relief Herbal Tea (20 bags)",
    description:
      "Spearmint, cinnamon & fennel blend. Reduces bloating and eases cramps within 20 minutes.",
    price: 249,
    imageUrl: "/assets/generated/product-herbal-tea.dim_400x400.jpg",
    fallbackImageUrl: "/assets/generated/product-lavender-oil.dim_400x400.jpg",
    category: "Wellness",
    badge: "Fast Relief",
  },
];

const FILTER_TABS: FilterCategory[] = [
  "All",
  "Period Care",
  "Comfort & Relief",
  "Supplements",
  "Wellness",
];

const CATEGORY_STYLE: Record<ProductCategory, string> = {
  "Period Care": "bg-rose-100 text-rose-700",
  "Comfort & Relief": "bg-orange-100 text-orange-700",
  Supplements: "bg-emerald-100 text-emerald-700",
  Wellness: "bg-violet-100 text-violet-700",
};

// ── Product Card ──────────────────────────────────────────────────────────────

function ProductCard({
  product,
  cartQty,
  onAdd,
}: {
  product: Product;
  cartQty: number;
  onAdd: (p: Product) => void;
}) {
  const [justAdded, setJustAdded] = useState(false);
  const [imgSrc, setImgSrc] = useState(product.imageUrl);

  const handleAdd = () => {
    onAdd(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className="bg-card rounded-2xl overflow-hidden flex flex-col transition-smooth hover:shadow-md hover:-translate-y-0.5 card-elevated"
      data-ocid={`product-card-${product.id}`}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-secondary/30">
        <img
          src={imgSrc}
          alt={product.name}
          className="w-full h-full object-cover transition-smooth hover:scale-105"
          loading="lazy"
          onError={() => setImgSrc(product.fallbackImageUrl)}
        />
        {/* Category badge */}
        <span
          className={`absolute top-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm ${CATEGORY_STYLE[product.category]}`}
        >
          {product.category}
        </span>
        {/* Special badge */}
        {product.badge && (
          <span className="absolute top-2 right-2 text-[9px] font-bold px-2 py-0.5 rounded-full bg-primary text-primary-foreground shadow-sm">
            {product.badge}
          </span>
        )}
        {/* Cart quantity bubble */}
        {cartQty > 0 && (
          <span className="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow-md border-2 border-card">
            {cartQty}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <p className="text-xs font-semibold text-foreground leading-snug line-clamp-2 min-h-[2.4rem]">
          {product.name}
        </p>
        <p className="text-[10px] text-muted-foreground leading-snug line-clamp-2">
          {product.description}
        </p>
        <p className="text-sm font-bold text-primary mt-0.5">
          ₹{product.price.toLocaleString("en-IN")}
        </p>
        <button
          type="button"
          onClick={handleAdd}
          data-ocid={`add-to-cart-${product.id}`}
          aria-label={`Add ${product.name} to cart`}
          className={`w-full mt-auto py-2 rounded-xl text-xs font-semibold transition-smooth flex items-center justify-center gap-1 ${
            justAdded
              ? "bg-emerald-100 text-emerald-700"
              : cartQty > 0
                ? "bg-secondary text-foreground hover:bg-primary/10"
                : "bg-primary text-primary-foreground hover:opacity-90"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3 h-3" /> Added!
            </>
          ) : cartQty > 0 ? (
            "Add More"
          ) : (
            "Add to Cart"
          )}
        </button>
      </div>
    </div>
  );
}

// ── StorePage ─────────────────────────────────────────────────────────────────

export default function StorePage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("All");
  const [cart, setCart] = useState<CartItem[]>(() => getCart());

  const cartCount = cart.reduce(
    (sum, item) => sum + (item.qty ?? item.quantity ?? 1),
    0,
  );

  const filteredProducts =
    activeCategory === "All"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  const getCartQty = useCallback(
    (productId: string) => {
      const item = cart.find(
        (c) => c.productId === productId || c.id === productId,
      );
      return item ? (item.qty ?? item.quantity ?? 1) : 0;
    },
    [cart],
  );

  const handleAddToCart = (product: Product) => {
    const cartItem: Omit<CartItem, "qty"> = {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      category: product.category,
      description: product.description,
    };
    addToCart(cartItem);
    setCart(getCart());
  };

  return (
    <Layout>
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 -mx-4 px-4 py-3 bg-card/95 backdrop-blur-sm border-b border-border shadow-sm flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-display font-bold text-foreground">
            Wellness Store
          </h1>
          <p className="text-xs text-muted-foreground">
            Curated for your health journey
          </p>
        </div>
        <button
          type="button"
          className="relative p-2.5 rounded-xl bg-secondary hover:bg-secondary/70 transition-smooth"
          onClick={() => navigate({ to: "/cart" })}
          data-ocid="cart-icon-btn"
          aria-label={`View cart, ${cartCount} items`}
        >
          <ShoppingCart className="w-5 h-5 text-foreground" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </button>
      </div>

      {/* Promo Banner */}
      <div className="mb-4 rounded-2xl gradient-rose p-3.5 flex items-center justify-between shadow-sm">
        <div>
          <p className="text-xs font-bold text-primary-foreground">
            🎉 Free delivery on orders above ₹999
          </p>
          <p className="text-[10px] text-primary-foreground/80 mt-0.5">
            Use quiz rewards for extra discounts!
          </p>
        </div>
        <Badge className="bg-primary-foreground/20 text-primary-foreground border-0 text-[10px]">
          Limited Offer
        </Badge>
      </div>

      {/* Category Filter Tabs */}
      <div
        className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4 scrollbar-none"
        data-ocid="category-filter-tabs"
      >
        {FILTER_TABS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            data-ocid={`cat-tab-${cat.toLowerCase().replace(/\s+/g, "-")}`}
            className={`flex-none text-xs font-semibold px-3.5 py-2 rounded-full transition-smooth whitespace-nowrap ${
              activeCategory === cat
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card border border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Section header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-foreground">
          {activeCategory === "All" ? "All Products" : activeCategory}
        </span>
        <Badge variant="secondary" className="text-xs font-medium">
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "item" : "items"}
        </Badge>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-2 gap-3 pb-4">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            cartQty={getCartQty(product.id)}
            onAdd={handleAddToCart}
          />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div
          className="flex flex-col items-center py-16 gap-3 text-center"
          data-ocid="store-empty"
        >
          <span className="text-4xl">🛍️</span>
          <p className="font-semibold text-foreground">
            No products in this category
          </p>
          <p className="text-sm text-muted-foreground">
            Check back soon for new arrivals
          </p>
        </div>
      )}

      {/* Floating view cart CTA */}
      {cartCount > 0 && (
        <div className="fixed bottom-24 inset-x-0 flex justify-center px-8 z-20 pointer-events-none">
          <Button
            className="pointer-events-auto w-full max-w-xs gradient-rose text-primary-foreground shadow-lg rounded-2xl py-3 font-semibold transition-smooth"
            onClick={() => navigate({ to: "/cart" })}
            data-ocid="view-cart-cta"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            View Cart ({cartCount} {cartCount === 1 ? "item" : "items"})
          </Button>
        </div>
      )}
    </Layout>
  );
}
