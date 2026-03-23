import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCartUI } from "@/context/CartContext";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  useCart,
  usePlaceOrder,
  useRemoveFromCart,
  useUpdateCartItem,
} from "@/hooks/useQueries";
import { useNavigate } from "@tanstack/react-router";
import {
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function CartPanel() {
  const { isCartOpen, closeCart } = useCartUI();
  const { data: cart, isLoading } = useCart();
  const { identity, login } = useInternetIdentity();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const placeOrder = usePlaceOrder();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zip: "",
  });
  const [showAddressForm, setShowAddressForm] = useState(false);

  const formatPrice = (price: bigint) => `$${Number(price).toFixed(2)}`;
  const deliveryFee = 2.99;
  const subtotal = Number(cart?.total ?? 0);
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!identity) {
      login();
      return;
    }
    if (!address.street || !address.city || !address.state || !address.zip) {
      toast.error("Please fill in your delivery address.");
      return;
    }
    try {
      const orderId = await placeOrder.mutateAsync(address);
      closeCart();
      setShowAddressForm(false);
      setAddress({ street: "", city: "", state: "", zip: "" });
      toast.success("Order placed! Tracking your delivery...");
      navigate({
        to: "/track/$orderId",
        params: { orderId: orderId.toString() },
      });
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to place order");
    }
  };

  const items = cart?.items ?? [];

  return (
    <Sheet open={isCartOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent
        side="right"
        className="w-full sm:w-[400px] p-0 flex flex-col"
        data-ocid="cart.sheet"
      >
        <SheetHeader className="px-6 py-4 border-b border-border">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            Your Order
            {items.length > 0 && (
              <span className="ml-auto text-sm font-normal text-muted-foreground">
                {items.length} item{items.length !== 1 ? "s" : ""}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div
            className="flex-1 flex items-center justify-center"
            data-ocid="cart.loading_state"
          >
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : items.length === 0 ? (
          <div
            className="flex-1 flex flex-col items-center justify-center gap-4 p-6"
            data-ocid="cart.empty_state"
          >
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
              <ShoppingBag className="w-10 h-10 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground">
                Your cart is empty
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Add items from a restaurant to get started
              </p>
            </div>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-6 py-4">
              <div className="space-y-4">
                {items.map((item, idx) => (
                  <div
                    key={item.id.toString()}
                    className="flex gap-3"
                    data-ocid={`cart.item.${idx + 1}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {item.name}
                      </p>
                      <p className="text-sm text-primary font-semibold">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        data-ocid={`cart.decrease.${idx + 1}`}
                        onClick={() => {
                          if (Number(item.quantity) <= 1) {
                            removeItem.mutate(item.id);
                          } else {
                            updateItem.mutate({
                              cartItemId: item.id,
                              quantity: item.quantity - 1n,
                            });
                          }
                        }}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-6 text-center text-sm font-medium">
                        {Number(item.quantity)}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        data-ocid={`cart.increase.${idx + 1}`}
                        onClick={() =>
                          updateItem.mutate({
                            cartItemId: item.id,
                            quantity: item.quantity + 1n,
                          })
                        }
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      data-ocid={`cart.delete_button.${idx + 1}`}
                      onClick={() => removeItem.mutate(item.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatPrice(BigInt(Math.round(subtotal)))}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Fee</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              {showAddressForm && (
                <div
                  className="mt-4 space-y-3"
                  data-ocid="cart.address.section"
                >
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <MapPin className="w-4 h-4 text-primary" />
                    Delivery Address
                  </div>
                  <Input
                    placeholder="Street address"
                    value={address.street}
                    onChange={(e) =>
                      setAddress((p) => ({ ...p, street: e.target.value }))
                    }
                    data-ocid="cart.street.input"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="City"
                      value={address.city}
                      onChange={(e) =>
                        setAddress((p) => ({ ...p, city: e.target.value }))
                      }
                      data-ocid="cart.city.input"
                    />
                    <Input
                      placeholder="State"
                      value={address.state}
                      onChange={(e) =>
                        setAddress((p) => ({ ...p, state: e.target.value }))
                      }
                      data-ocid="cart.state.input"
                    />
                  </div>
                  <Input
                    placeholder="ZIP code"
                    value={address.zip}
                    onChange={(e) =>
                      setAddress((p) => ({ ...p, zip: e.target.value }))
                    }
                    data-ocid="cart.zip.input"
                  />
                </div>
              )}
            </ScrollArea>

            <div className="px-6 pb-6 pt-2 border-t border-border space-y-2">
              {!showAddressForm ? (
                <Button
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                  onClick={() => setShowAddressForm(true)}
                  data-ocid="cart.checkout.button"
                >
                  Proceed to Checkout
                </Button>
              ) : (
                <Button
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                  onClick={handlePlaceOrder}
                  disabled={placeOrder.isPending}
                  data-ocid="cart.place_order.button"
                >
                  {placeOrder.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    "Place Order"
                  )}
                </Button>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
