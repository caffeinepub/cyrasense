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
  image: string;
  category: string;
}

const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Organic Cotton Pads",
    description:
      "Ultra-soft, breathable organic cotton. Extra-long overnight coverage with leak-proof backing.",
    price: 299,
    image:
      "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=400&q=80",
    category: "Pads",
  },
  {
    id: "p2",
    name: "Organic Tampons",
    description:
      "Hypoallergenic, unscented, 100% organic cotton. Regular absorbency. Chemical-free.",
    price: 350,
    image:
      "https://images.unsplash.com/photo-1559563362-c667ba5f5480?w=400&q=80",
    category: "Tampons",
  },
  {
    id: "p3",
    name: "Menstrual Cup (Small)",
    description:
      "Reusable, eco-friendly silicone cup. Lasts up to 12 hours. Zero leakage.",
    price: 799,
    image:
      "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400&q=80",
    category: "Menstrual Cup",
  },
  {
    id: "p4",
    name: "Portable Heating Pad",
    description:
      "USB-rechargeable wrap pad for soothing cramp relief. Auto-shutoff in 2 hours.",
    price: 1199,
    image:
      "https://images.unsplash.com/photo-1587556630854-7de94f2fda5b?w=400&q=80",
    category: "Heating Pad",
  },
  {
    id: "p5",
    name: "Iron & Folate Supplement",
    description:
      "60 tablets. Supports energy levels during menstruation. Vegan formula.",
    price: 599,
    image:
      "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=400&q=80",
    category: "Supplements",
  },
  {
    id: "p6",
    name: "Lavender Essential Oil",
    description:
      "Pure therapeutic-grade lavender oil. Soothes tension, promotes relaxation and better sleep.",
    price: 449,
    image:
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&q=80",
    category: "Aromatherapy",
  },
  {
    id: "p7",
    name: "Evening Primrose Oil",
    description:
      "Cold-pressed, rich in GLA. Supports hormonal balance and skin health. 60 softgels.",
    price: 999,
    image:
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=400&q=80",
    category: "Supplements",
  },
  {
    id: "p8",
    name: "Hydrating Face Sheet Mask",
    description:
      "Infused with hyaluronic acid and rose water. Deep hydration for cycle-sensitive skin.",
    price: 699,
    image:
      "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400&q=80",
    category: "Skincare",
  },
  {
    id: "p9",
    name: "Magnesium Supplement",
    description:
      "90 capsules. Reduces PMS cramps, supports mood balance, and improves sleep quality.",
    price: 199,
    image:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&q=80",
    category: "Supplements",
  },
  {
    id: "p10",
    name: "Herbal Wellness Tea",
    description:
      "Calming blend of chamomile, raspberry leaf, and ginger. Soothes cramps and bloating.",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&q=80",
    category: "Wellness",
  },
];

const CATEGORIES = [
  "All",
  "Pads",
  "Tampons",
  "Menstrual Cup",
  "Heating Pad",
  "Supplements",
  "Aromatherapy",
  "Skincare",
  "Wellness",
];

// Gradient fallback per category
const CATEGORY_GRADIENTS: Record<string, string> = {
  Pads: "linear-gradient(135deg, oklch(0.95 0.04 355) 0%, oklch(0.92 0.06 340) 100%)",
  Tampons:
    "linear-gradient(135deg, oklch(0.94 0.05 355) 0%, oklch(0.91 0.07 330) 100%)",
  "Menstrual Cup":
    "linear-gradient(135deg, oklch(0.94 0.05 290) 0%, oklch(0.91 0.07 310) 100%)",
  "Heating Pad":
    "linear-gradient(135deg, oklch(0.95 0.06 30) 0%, oklch(0.92 0.07 20) 100%)",
  Supplements:
    "linear-gradient(135deg, oklch(0.94 0.05 140) 0%, oklch(0.91 0.07 160) 100%)",
  Aromatherapy:
    "linear-gradient(135deg, oklch(0.94 0.05 290) 0%, oklch(0.91 0.06 280) 100%)",
  Skincare:
    "linear-gradient(135deg, oklch(0.95 0.04 355) 0%, oklch(0.92 0.05 345) 100%)",
  Wellness:
    "linear-gradient(135deg, oklch(0.94 0.05 140) 0%, oklch(0.91 0.06 150) 100%)",
};

export default function StorePage() {
  const [cartCount, setCartCount] = useState(0);
  const [cartIds, setCartIds] = useState<Set<string>>(new Set());
  const [activeCategory, setActiveCategory] = useState("All");
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  useEffect(() => {
    const cart = getCart();
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
    setCartIds(new Set(cart.map((item) => item.id)));
  }, []);

  function handleImageError(productId: string) {
    setFailedImages((prev) => new Set(prev).add(productId));
  }

  function handleAdd(product: Product) {
    if (cartIds.has(product.id)) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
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
            const imgFailed = failedImages.has(product.id);
            const fallbackGradient =
              CATEGORY_GRADIENTS[product.category] ||
              "linear-gradient(135deg, oklch(0.96 0.04 355) 0%, oklch(0.94 0.05 290) 100%)";

            return (
              <div
                key={product.id}
                className="bg-card rounded-2xl border border-border/50 overflow-hidden flex flex-col transition-smooth hover:shadow-md hover:-translate-y-0.5"
                style={{
                  boxShadow:
                    "0 2px 8px oklch(0.18 0.04 15 / 0.07), 0 1px 2px oklch(0.18 0.04 15 / 0.04)",
                }}
                data-ocid={`product-${product.id}`}
              >
                {/* Product image */}
                <div
                  className="w-full h-40 relative overflow-hidden"
                  style={
                    imgFailed ? { background: fallbackGradient } : undefined
                  }
                >
                  {imgFailed ? (
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{ background: fallbackGradient }}
                    >
                      <span className="text-4xl opacity-60">🌸</span>
                    </div>
                  ) : (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      onError={() => handleImageError(product.id)}
                      loading="lazy"
                    />
                  )}
                  {/* Category badge overlay */}
                  <div className="absolute top-2 left-2">
                    <Badge
                      variant="outline"
                      className="text-[9px] px-1.5 py-0 h-4 font-medium bg-card/90 backdrop-blur-sm border-border/60"
                    >
                      {product.category}
                    </Badge>
                  </div>
                </div>

                {/* Content */}
                <div className="p-3 flex flex-col flex-1 gap-1.5">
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
