import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Minus,
  Package,
  Plus,
  Shield,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { useState } from "react";
import { Layout } from "../components/Layout";
import { calculateDiscount } from "../lib/gameUtils";
import {
  clearCart,
  getCart,
  getQuizProgress,
  removeFromCart,
  updateCartQty,
} from "../lib/storage";
import type { CartItem } from "../types";

// ── Helpers ───────────────────────────────────────────────────────────────────

function itemKey(item: CartItem): string {
  return item.productId ?? item.id ?? "";
}
function itemQty(item: CartItem): number {
  return item.qty ?? item.quantity ?? 1;
}
function itemImage(item: CartItem): string {
  return item.imageUrl ?? item.image ?? "";
}

// ── Order Confirmation Modal ──────────────────────────────────────────────────

function OrderConfirmModal({
  total,
  itemCount,
  onClose,
}: {
  total: number;
  itemCount: number;
  onClose: () => void;
}) {
  const orderId = `CYRA-${Date.now().toString(36).toUpperCase().slice(-6)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-foreground/30 backdrop-blur-sm animate-fade-in"
      aria-modal="true"
      aria-label="Order confirmed"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="bg-card rounded-3xl p-6 w-full max-w-sm shadow-2xl flex flex-col items-center gap-4 animate-fade-in-up">
        {/* Celebration */}
        <div className="w-20 h-20 rounded-full gradient-rose flex items-center justify-center text-4xl shadow-md">
          🎉
        </div>
        <div className="text-center">
          <h2 className="text-xl font-display font-bold text-foreground mb-1">
            Order Placed!
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Thank you! Your{" "}
            <strong className="text-foreground">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </strong>{" "}
            will be delivered in{" "}
            <strong className="text-foreground">5–7 business days</strong>.
          </p>
        </div>

        {/* Order details */}
        <div className="w-full bg-secondary/60 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Order ID</span>
            <span className="font-mono font-semibold text-foreground text-xs">
              {orderId}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Amount Paid</span>
            <span className="font-bold text-primary">
              ₹{total.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Estimated Delivery</span>
            <span className="text-foreground text-xs">5–7 business days</span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Keep an eye on your wellness journey! 💕
        </p>

        <Button
          className="w-full gradient-rose text-primary-foreground rounded-2xl"
          onClick={onClose}
          data-ocid="order-confirm-close"
        >
          Continue Shopping
        </Button>
      </div>
    </div>
  );
}

// ── Cart Item Row ─────────────────────────────────────────────────────────────

function CartItemRow({
  item,
  onQtyChange,
  onRemove,
}: {
  item: CartItem;
  onQtyChange: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}) {
  const key = itemKey(item);
  const qty = itemQty(item);
  const img = itemImage(item);
  const [imgSrc, setImgSrc] = useState(img);
  const lineTotal = item.price * qty;

  return (
    <div
      className="bg-card rounded-2xl border border-border/40 p-3 flex gap-3 card-elevated"
      data-ocid={`cart-item-${key}`}
    >
      {/* Thumbnail */}
      <div className="w-[72px] h-[72px] rounded-xl overflow-hidden shrink-0 bg-secondary/40">
        {imgSrc.startsWith("http") ? (
          <img
            src={imgSrc}
            alt={item.name}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={() =>
              setImgSrc(
                "https://images.unsplash.com/photo-1559181567-c3190ca9be46?w=400&h=400&fit=crop",
              )
            }
          />
        ) : (
          <div className="w-full h-full gradient-rose flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 text-primary-foreground" />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-xs text-foreground line-clamp-2 leading-snug">
              {item.name}
            </p>
            {item.category && (
              <span className="text-[9px] text-muted-foreground mt-0.5 inline-block">
                {item.category}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onRemove(key)}
            data-ocid={`remove-item-${key}`}
            className="shrink-0 p-1 text-muted-foreground hover:text-destructive transition-smooth rounded-lg hover:bg-destructive/10"
            aria-label={`Remove ${item.name} from cart`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-primary font-bold text-sm mt-1">
          ₹{item.price.toLocaleString("en-IN")}
          <span className="text-[10px] text-muted-foreground font-normal ml-1">
            /unit
          </span>
        </p>

        <div className="flex items-center justify-between mt-2">
          {/* Qty controls */}
          <div className="flex items-center gap-1 bg-muted/40 rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => onQtyChange(key, qty - 1)}
              data-ocid={`qty-minus-${key}`}
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-card transition-smooth text-muted-foreground hover:text-foreground"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="text-sm font-bold text-foreground w-6 text-center">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => onQtyChange(key, qty + 1)}
              data-ocid={`qty-plus-${key}`}
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-card transition-smooth text-muted-foreground hover:text-foreground"
              aria-label="Increase quantity"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          {/* Line total */}
          <span className="text-xs font-bold text-foreground">
            ₹{lineTotal.toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── CartPage ──────────────────────────────────────────────────────────────────

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>(() => getCart());
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  const quizProgress = getQuizProgress();
  const earnedCoupons: string[] = quizProgress?.rewardCoupons ?? [];

  function refreshCart() {
    setCart(getCart());
  }

  function handleQtyChange(id: string, qty: number) {
    updateCartQty(id, qty);
    refreshCart();
    if (getCart().length === 0) {
      setAppliedCoupon(null);
      setCouponInput("");
    }
  }

  function handleRemove(id: string) {
    removeFromCart(id);
    refreshCart();
    if (getCart().length === 0) {
      setAppliedCoupon(null);
      setCouponInput("");
    }
  }

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Please enter a coupon code.");
      return;
    }
    const discount = calculateDiscount(code, subtotal);
    if (discount > 0) {
      setAppliedCoupon(code);
      setCouponError("");
    } else if (earnedCoupons.includes(code)) {
      setAppliedCoupon(code);
      setCouponError("");
    } else {
      setCouponError("Invalid coupon code. Earn coupons from Games & Rewards!");
      setAppliedCoupon(null);
    }
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  }

  function handleCheckout() {
    setShowConfirm(true);
  }

  function handleConfirmClose() {
    clearCart();
    setCart([]);
    setAppliedCoupon(null);
    setCouponInput("");
    setShowConfirm(false);
  }

  // Calculations
  const itemCount = cart.reduce((s, i) => s + itemQty(i), 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * itemQty(item),
    0,
  );
  const deliveryFee = subtotal >= 999 ? 0 : 49;
  const discount = appliedCoupon
    ? calculateDiscount(appliedCoupon, subtotal)
    : 0;
  const total = subtotal + deliveryFee - discount;
  const discountPct =
    appliedCoupon && subtotal > 0 ? Math.round((discount / subtotal) * 100) : 0;

  return (
    <Layout>
      {showConfirm && (
        <OrderConfirmModal
          total={total}
          itemCount={itemCount}
          onClose={handleConfirmClose}
        />
      )}

      <div className="flex flex-col gap-5 animate-fade-in-up">
        {/* Header */}
        <div className="sticky top-0 z-10 -mx-4 px-4 py-3 bg-card/95 backdrop-blur-sm border-b border-border shadow-sm flex items-center gap-3 mb-1">
          <Link
            to="/store"
            className="p-2 rounded-xl bg-secondary hover:bg-secondary/70 text-muted-foreground hover:text-foreground transition-smooth"
            aria-label="Back to store"
            data-ocid="back-to-store"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-display font-bold text-foreground">
              Your Cart
            </h1>
            {cart.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </p>
            )}
          </div>
          {cart.length > 0 && (
            <Link
              to="/store"
              className="text-xs text-primary font-semibold hover:underline"
              data-ocid="continue-shopping"
            >
              + Add More
            </Link>
          )}
        </div>

        {/* ── Empty State ── */}
        {cart.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 gap-4 text-center"
            data-ocid="cart-empty"
          >
            <div className="w-24 h-24 rounded-3xl gradient-rose flex items-center justify-center shadow-md">
              <ShoppingBag className="w-10 h-10 text-primary-foreground" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground">
                Your cart is empty
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Discover wellness products curated just for you
              </p>
            </div>
            <Link to="/store" data-ocid="browse-store-btn">
              <Button className="gradient-rose text-primary-foreground rounded-2xl px-8">
                Browse Store
              </Button>
            </Link>
          </div>
        ) : (
          <>
            {/* ── Cart Items ── */}
            <div className="flex flex-col gap-3" data-ocid="cart-items-list">
              {cart.map((item) => (
                <CartItemRow
                  key={itemKey(item)}
                  item={item}
                  onQtyChange={handleQtyChange}
                  onRemove={handleRemove}
                />
              ))}
            </div>

            {/* ── Coupon Section ── */}
            <div
              className="bg-card rounded-2xl border border-border/40 p-4 card-elevated"
              data-ocid="coupon-section"
            >
              <div className="flex items-center gap-2 mb-3">
                <Tag className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm text-foreground">
                  Apply Coupon
                </h3>
                {earnedCoupons.length > 0 && (
                  <span className="text-xs text-muted-foreground ml-auto">
                    {earnedCoupons.length} earned
                  </span>
                )}
              </div>

              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600 font-bold text-lg">
                      ✓
                    </span>
                    <div>
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        {appliedCoupon}
                      </p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-500">
                        {discountPct}% off — you save ₹
                        {discount.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-emerald-600 hover:text-emerald-800 transition-smooth"
                    aria-label="Remove coupon"
                    data-ocid="remove-coupon"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <Input
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        setCouponError("");
                      }}
                      placeholder="Enter code (e.g. CYRA10)"
                      className="flex-1 h-10 text-sm rounded-xl border-border/60 uppercase"
                      data-ocid="coupon-input"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") applyCoupon();
                      }}
                    />
                    <Button
                      onClick={applyCoupon}
                      variant="secondary"
                      className="h-10 px-4 rounded-xl font-semibold text-sm"
                      data-ocid="apply-coupon-btn"
                    >
                      Apply
                    </Button>
                  </div>
                  {couponError && (
                    <p className="text-xs text-destructive mt-2 flex items-center gap-1">
                      <span>✗</span> {couponError}
                    </p>
                  )}
                  {/* Earned coupon chips */}
                  {earnedCoupons.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      <p className="w-full text-[10px] text-muted-foreground mb-0.5">
                        Your earned coupons:
                      </p>
                      {earnedCoupons.slice(0, 4).map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setCouponInput(code);
                            setCouponError("");
                          }}
                          data-ocid={`earned-coupon-${code}`}
                          className="text-[10px] font-mono font-semibold px-2 py-1 bg-primary/10 text-primary rounded-lg border border-primary/20 hover:bg-primary/20 transition-smooth"
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="text-[10px] text-muted-foreground mt-2">
                    💡 Complete quizzes in Games & Rewards to earn coupon codes
                  </p>
                </>
              )}
            </div>

            {/* ── Order Summary ── */}
            <div
              className="bg-card rounded-2xl border border-border/40 p-4 card-elevated"
              data-ocid="order-summary"
            >
              <h3 className="font-display font-semibold text-foreground mb-3 flex items-center gap-2">
                <Package className="w-4 h-4 text-primary" />
                Order Summary
              </h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>
                    Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                  </span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" />
                    Delivery
                  </span>
                  <span
                    className={
                      deliveryFee === 0 ? "text-emerald-600 font-medium" : ""
                    }
                  >
                    {deliveryFee === 0 ? "FREE 🎉" : `₹${deliveryFee}`}
                  </span>
                </div>
                {subtotal < 999 && (
                  <p className="text-[11px] text-primary/70 bg-primary/5 rounded-lg px-3 py-2">
                    Add ₹{(999 - subtotal).toLocaleString("en-IN")} more for
                    free delivery
                  </p>
                )}
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Discount ({discountPct}% off)</span>
                    <span>−₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-foreground text-base">
                  <span>Total</span>
                  <span className="text-primary">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            {/* ── Checkout Button ── */}
            <button
              type="button"
              onClick={handleCheckout}
              data-ocid="checkout-btn"
              className="w-full py-4 rounded-2xl text-sm font-bold text-primary-foreground transition-smooth hover:opacity-90 active:scale-[0.98] gradient-rose flex items-center justify-center gap-2"
              style={{
                boxShadow: "0 4px 16px oklch(0.55 0.22 25 / 0.32)",
              }}
            >
              <Shield className="w-4 h-4" />
              Proceed to Checkout — ₹{total.toLocaleString("en-IN")}
            </button>

            {/* Trust badges */}
            <div className="flex items-center justify-center gap-4 text-[11px] text-muted-foreground pb-2">
              <span>🔒 Secure checkout</span>
              <span>·</span>
              <span>Free returns in 7 days</span>
              <span>·</span>
              <span>₹999+ free delivery</span>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
