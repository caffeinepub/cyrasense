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
  | "Comfort"
  | "Supplements"
  | "Skincare"
  | "Wellness";

type FilterCategory = "All" | ProductCategory;

interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  category: ProductCategory;
  badge?: string;
}

// ── Product Catalog (20 items) ────────────────────────────────────────────────

const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Organic Cotton Pads",
    price: 349,
    imageUrl:
      "https://images.unsplash.com/photo-1588776814546-ec7e868cd317?w=400&h=400&fit=crop",
    category: "Period Care",
    badge: "Eco",
  },
  {
    id: "p2",
    name: "Menstrual Cup (Silicone)",
    price: 899,
    imageUrl:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop",
    category: "Period Care",
    badge: "Reusable",
  },
  {
    id: "p3",
    name: "Period Panties",
    price: 799,
    imageUrl:
      "https://images.unsplash.com/photo-1584736286279-4a82c2afc8a0?w=400&h=400&fit=crop",
    category: "Period Care",
  },
  {
    id: "p4",
    name: "Organic Tampons (16pk)",
    price: 299,
    imageUrl:
      "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400&h=400&fit=crop",
    category: "Period Care",
    badge: "Organic",
  },
  {
    id: "p5",
    name: "Heating Pad",
    price: 1299,
    imageUrl:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=400&fit=crop",
    category: "Comfort",
    badge: "Best Seller",
  },
  {
    id: "p6",
    name: "Essential Oil Blend (Lavender)",
    price: 549,
    imageUrl:
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop",
    category: "Comfort",
  },
  {
    id: "p7",
    name: "Castor Oil Pack",
    price: 749,
    imageUrl:
      "https://images.unsplash.com/photo-1617971823000-f2b8c04e3a74?w=400&h=400&fit=crop",
    category: "Comfort",
  },
  {
    id: "p8",
    name: "Hot Water Bottle",
    price: 599,
    imageUrl:
      "https://images.unsplash.com/photo-1585435557343-3b092031a831?w=400&h=400&fit=crop",
    category: "Comfort",
  },
  {
    id: "p9",
    name: "Iron + Folic Acid Capsules",
    price: 449,
    imageUrl:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop",
    category: "Supplements",
  },
  {
    id: "p10",
    name: "Magnesium Glycinate (60 tabs)",
    price: 699,
    imageUrl:
      "https://images.unsplash.com/photo-1550572017-4fcdbb59cc32?w=400&h=400&fit=crop",
    category: "Supplements",
    badge: "Popular",
  },
  {
    id: "p11",
    name: "Evening Primrose Oil",
    price: 599,
    imageUrl:
      "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400&h=400&fit=crop",
    category: "Supplements",
  },
  {
    id: "p12",
    name: "Vitamin D3 + K2",
    price: 499,
    imageUrl:
      "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400&h=400&fit=crop",
    category: "Supplements",
  },
  {
    id: "p13",
    name: "Ashwagandha Capsules",
    price: 549,
    imageUrl:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop",
    category: "Supplements",
    badge: "Adaptogen",
  },
  {
    id: "p14",
    name: "Rosehip Face Oil",
    price: 849,
    imageUrl:
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=400&fit=crop",
    category: "Skincare",
  },
  {
    id: "p15",
    name: "Niacinamide Serum",
    price: 699,
    imageUrl:
      "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=400&fit=crop",
    category: "Skincare",
    badge: "Top Rated",
  },
  {
    id: "p16",
    name: "Gentle Foaming Cleanser",
    price: 449,
    imageUrl:
      "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&h=400&fit=crop",
    category: "Skincare",
  },
  {
    id: "p17",
    name: "Yoga Mat (Eco)",
    price: 1799,
    imageUrl:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=400&fit=crop",
    category: "Wellness",
    badge: "Eco-Friendly",
  },
  {
    id: "p18",
    name: "Sleep Mask",
    price: 399,
    imageUrl:
      "https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=400&h=400&fit=crop",
    category: "Wellness",
  },
  {
    id: "p19",
    name: "Herbal Period Tea",
    price: 349,
    imageUrl:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=400&fit=crop",
    category: "Wellness",
  },
  {
    id: "p20",
    name: "Journal & Planner",
    price: 499,
    imageUrl:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop",
    category: "Wellness",
  },
];

const FILTER_TABS: FilterCategory[] = [
  "All",
  "Period Care",
  "Supplements",
  "Comfort",
  "Skincare",
  "Wellness",
];

const CATEGORY_STYLE: Record<ProductCategory, string> = {
  "Period Care": "bg-rose-100 text-rose-700",
  Comfort: "bg-orange-100 text-orange-700",
  Supplements: "bg-emerald-100 text-emerald-700",
  Skincare: "bg-purple-100 text-purple-700",
  Wellness: "bg-blue-100 text-blue-700",
};

// ── Product Card Component ────────────────────────────────────────────────────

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
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-smooth hover:scale-105"
          loading="lazy"
          onError={(e) => {
            const el = e.currentTarget as HTMLImageElement;
            el.src =
              "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=400&fit=crop";
          }}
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
      <div className="p-3 flex flex-col gap-2 flex-1">
        <p className="text-xs font-semibold text-foreground leading-snug line-clamp-2 min-h-[2.4rem]">
          {product.name}
        </p>
        <p className="text-sm font-bold text-primary">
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
