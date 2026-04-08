import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { getCart, removeFromCart, updateCartQty } from "../lib/storage";
import type { CartItem } from "../types";

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    setCart(getCart());
  }, []);

  function updateQty(id: string, qty: number) {
    updateCartQty(id, qty);
    setCart(getCart());
  }

  function remove(id: string) {
    removeFromCart(id);
    setCart(getCart());
  }

  function handleCheckout() {
    toast("Checkout coming soon! 🛍️", {
      description: "We're preparing a seamless checkout experience for you.",
      duration: 4000,
    });
  }

  const itemCount = cart.reduce((s, i) => s + i.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const deliveryFee = subtotal >= 500 ? 0 : 49;
  const total = subtotal + deliveryFee;

  return (
    <Layout>
      <div className="flex flex-col gap-5 animate-fade-in-up">
        {/* Header */}
        <div className="pt-2 flex items-center gap-3">
          <Link
            to="/store"
            className="p-2 rounded-xl bg-card border border-border/50 text-muted-foreground hover:text-foreground transition-smooth"
            aria-label="Back to store"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground font-display">
              Your Cart
            </h1>
            {cart.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </p>
            )}
          </div>
        </div>

        {cart.length === 0 ? (
          /* Empty state */
          <div
            className="flex flex-col items-center justify-center py-16 gap-4 text-center"
            data-ocid="cart-empty"
          >
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.96 0.04 355) 0%, oklch(0.94 0.05 290) 100%)",
              }}
            >
              <ShoppingBag size={32} className="text-primary/60" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-lg">
                Your cart is empty
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Add some wellness products to get started
              </p>
            </div>
            <Link to="/store" data-ocid="browse-store-btn">
              <Button className="mt-1 rounded-xl px-6">Browse Store</Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Cart items */}
            <div className="flex flex-col gap-3" data-ocid="cart-items">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-card rounded-2xl border border-border/50 p-4 flex gap-3"
                  style={{
                    boxShadow:
                      "0 2px 8px oklch(0.18 0.04 15 / 0.07), 0 1px 2px oklch(0.18 0.04 15 / 0.04)",
                  }}
                  data-ocid={`cart-item-${item.id}`}
                >
                  {/* Emoji thumbnail */}
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.96 0.04 355) 0%, oklch(0.94 0.05 290) 100%)",
                    }}
                  >
                    {item.image}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground line-clamp-2 leading-tight">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {item.category}
                    </p>
                    <p className="text-primary font-bold text-sm mt-1">
                      ₹{item.price.toLocaleString("en-IN")}
                    </p>

                    <div className="flex items-center justify-between mt-2">
                      {/* Qty controls */}
                      <div className="flex items-center gap-1.5 bg-muted/50 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                          data-ocid={`qty-minus-${item.id}`}
                          className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-card transition-smooth text-muted-foreground hover:text-foreground"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-sm font-bold text-foreground w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                          data-ocid={`qty-plus-${item.id}`}
                          className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-card transition-smooth text-muted-foreground hover:text-foreground"
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Line total + remove */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-muted-foreground">
                          ₹
                          {(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(item.id)}
                          data-ocid={`remove-${item.id}`}
                          className="p-1.5 text-muted-foreground hover:text-destructive transition-smooth rounded-lg hover:bg-destructive/10"
                          aria-label="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order summary */}
            <div
              className="bg-card rounded-2xl border border-border/50 p-4"
              style={{
                boxShadow:
                  "0 2px 8px oklch(0.18 0.04 15 / 0.07), 0 1px 2px oklch(0.18 0.04 15 / 0.04)",
              }}
              data-ocid="order-summary"
            >
              <h3 className="font-semibold text-foreground mb-3 font-display">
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
                  <span>Delivery</span>
                  <span
                    className={
                      deliveryFee === 0 ? "text-emerald-600 font-medium" : ""
                    }
                  >
                    {deliveryFee === 0 ? "Free 🎉" : `₹${deliveryFee}`}
                  </span>
                </div>
                {subtotal < 500 && (
                  <p className="text-[11px] text-primary/70 bg-primary/5 rounded-lg px-2.5 py-1.5">
                    Add ₹{(500 - subtotal).toLocaleString("en-IN")} more for
                    free delivery
                  </p>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-foreground text-base">
                  <span>Total</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            {/* Checkout CTA */}
            <button
              type="button"
              onClick={handleCheckout}
              data-ocid="checkout-btn"
              className="w-full py-4 rounded-2xl text-sm font-semibold text-primary-foreground transition-smooth hover:opacity-90 active:scale-[0.98]"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.60 0.20 15) 0%, oklch(0.52 0.18 340) 100%)",
                boxShadow: "0 4px 14px oklch(0.55 0.22 25 / 0.35)",
              }}
            >
              Proceed to Checkout — ₹{total.toLocaleString("en-IN")}
            </button>

            <p className="text-xs text-muted-foreground text-center pb-2">
              🔒 Secure checkout · Free returns within 7 days
            </p>
          </>
        )}
      </div>
    </Layout>
  );
}
