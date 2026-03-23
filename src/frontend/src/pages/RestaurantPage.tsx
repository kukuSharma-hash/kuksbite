import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCartUI } from "@/context/CartContext";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useAddToCart, useMenuItems, useRestaurant } from "@/hooks/useQueries";
import { useParams } from "@tanstack/react-router";
import {
  Clock,
  DollarSign,
  Loader2,
  Plus,
  ShoppingCart,
  Star,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const PLACEHOLDER_IMG =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80";
const FOOD_IMG =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80";

export default function RestaurantPage() {
  const { id } = useParams({ from: "/layout/restaurant/$id" });
  const restaurantId = id ? BigInt(id) : undefined;

  const { data: restaurant, isLoading: loadingR } = useRestaurant(restaurantId);
  const { data: menuItems = [], isLoading: loadingM } =
    useMenuItems(restaurantId);
  const addToCart = useAddToCart();
  const { openCart } = useCartUI();
  const { identity, login } = useInternetIdentity();
  const [activeCategory, setActiveCategory] = useState("All");
  const [addingItem, setAddingItem] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = menuItems.map((i) => i.category).filter(Boolean);
    return ["All", ...Array.from(new Set(cats))];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    return activeCategory === "All"
      ? menuItems.filter((i) => i.available)
      : menuItems.filter((i) => i.available && i.category === activeCategory);
  }, [menuItems, activeCategory]);

  const handleAddToCart = async (itemId: bigint) => {
    if (!identity) {
      login();
      return;
    }
    const key = itemId.toString();
    setAddingItem(key);
    try {
      await addToCart.mutateAsync({ menuItemId: itemId, quantity: 1n });
      toast.success("Added to cart!");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to add item");
    } finally {
      setAddingItem(null);
    }
  };

  const formatPrice = (price: bigint) => `$${Number(price).toFixed(2)}`;

  if (loadingR) {
    return (
      <div
        className="max-w-[1200px] mx-auto px-4 py-8"
        data-ocid="restaurant.loading_state"
      >
        <Skeleton className="w-full h-64 rounded-xl mb-6" />
        <div className="grid grid-cols-[220px,1fr] gap-6">
          <Skeleton className="h-96 rounded-xl" />
          <div className="grid grid-cols-2 gap-4">
            {["sk1", "sk2", "sk3", "sk4", "sk5", "sk6"].map((k) => (
              <Skeleton key={k} className="h-60 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div
        className="max-w-[1200px] mx-auto px-4 py-20 text-center"
        data-ocid="restaurant.error_state"
      >
        <p className="text-2xl">🍽️</p>
        <p className="font-semibold mt-2">Restaurant not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8">
      <div className="relative w-full h-56 md:h-72 rounded-xl overflow-hidden mb-6 shadow-card">
        <img
          src={restaurant.imageUrl || PLACEHOLDER_IMG}
          alt={restaurant.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = PLACEHOLDER_IMG;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-4 left-6 text-white">
          <h1 className="text-3xl font-bold">{restaurant.name}</h1>
          <p className="text-white/80 mt-1">{restaurant.description}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-6 text-sm">
        <Badge variant="secondary" className="gap-1 px-3 py-1.5">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          {(Number(restaurant.rating) / 10).toFixed(1)} rating
        </Badge>
        <Badge variant="secondary" className="gap-1 px-3 py-1.5">
          <Clock className="w-3.5 h-3.5" />
          {Number(restaurant.deliveryTime)} min delivery
        </Badge>
        <Badge variant="secondary" className="gap-1 px-3 py-1.5">
          <DollarSign className="w-3.5 h-3.5" />
          Min. order ${Number(restaurant.minOrder)}
        </Badge>
        <button
          type="button"
          className="ml-auto flex items-center gap-2 text-primary font-medium hover:underline"
          onClick={openCart}
          data-ocid="restaurant.cart.button"
        >
          <ShoppingCart className="w-4 h-4" /> View Cart
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[220px,1fr] gap-6">
        <aside
          className="bg-card rounded-xl p-4 shadow-card h-fit sticky top-20"
          data-ocid="restaurant.categories.section"
        >
          <p className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-3">
            Categories
          </p>
          <div className="space-y-1">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setActiveCategory(cat)}
                data-ocid="restaurant.category.tab"
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-primary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </aside>

        <section>
          {loadingM ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              data-ocid="restaurant.menu.loading_state"
            >
              {["sk1", "sk2", "sk3", "sk4"].map((k) => (
                <Skeleton key={k} className="h-60 rounded-xl" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div
              className="text-center py-16"
              data-ocid="restaurant.menu.empty_state"
            >
              <p className="text-3xl mb-2">🍽️</p>
              <p className="text-muted-foreground">No items in this category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredItems.map((item, idx) => (
                <motion.div
                  key={item.id.toString()}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="bg-card rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-shadow"
                  data-ocid={`restaurant.menu.item.${idx + 1}`}
                >
                  <div className="aspect-[16/10] overflow-hidden bg-muted">
                    <img
                      src={item.imageUrl || FOOD_IMG}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = FOOD_IMG;
                      }}
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-foreground">{item.name}</h3>
                    <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="font-bold text-foreground">
                        {formatPrice(item.price)}
                      </span>
                      <Button
                        size="sm"
                        className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1"
                        onClick={() => handleAddToCart(item.id)}
                        disabled={addingItem === item.id.toString()}
                        data-ocid={`restaurant.add_button.${idx + 1}`}
                      >
                        {addingItem === item.id.toString() ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                        Add
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
