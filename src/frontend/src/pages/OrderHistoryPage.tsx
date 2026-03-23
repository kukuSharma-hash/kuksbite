import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useMyOrders } from "@/hooks/useQueries";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Clock, MapPin, Package } from "lucide-react";
import { motion } from "motion/react";
import { OrderStatus } from "../backend";

const STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.pending]: "Pending",
  [OrderStatus.confirmed]: "Confirmed",
  [OrderStatus.preparing]: "Preparing",
  [OrderStatus.onTheWay]: "On the Way",
  [OrderStatus.delivered]: "Delivered",
  [OrderStatus.canceled]: "Canceled",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  [OrderStatus.pending]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [OrderStatus.confirmed]: "bg-blue-100 text-blue-700 border-blue-200",
  [OrderStatus.preparing]: "bg-orange-100 text-orange-700 border-orange-200",
  [OrderStatus.onTheWay]: "bg-purple-100 text-purple-700 border-purple-200",
  [OrderStatus.delivered]: "bg-green-100 text-green-700 border-green-200",
  [OrderStatus.canceled]: "bg-red-100 text-red-700 border-red-200",
};

const ACTIVE_STATUSES = new Set([
  OrderStatus.pending,
  OrderStatus.confirmed,
  OrderStatus.preparing,
  OrderStatus.onTheWay,
]);

function formatDate(timestamp: bigint) {
  const date = new Date(Number(timestamp / 1_000_000n));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPrice(price: bigint) {
  return `$${Number(price).toFixed(2)}`;
}

export default function OrderHistoryPage() {
  const { identity, login } = useInternetIdentity();
  const { data: orders = [], isLoading } = useMyOrders();

  if (!identity) {
    return (
      <div
        className="max-w-[600px] mx-auto px-4 py-20 text-center"
        data-ocid="orders.auth.section"
      >
        <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">
          Sign in to view your orders
        </h2>
        <p className="text-muted-foreground mb-6">
          Track your active orders and view order history.
        </p>
        <Button
          onClick={login}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
          data-ocid="orders.login.button"
        >
          Sign In
        </Button>
      </div>
    );
  }

  const sortedOrders = [...orders].sort((a, b) =>
    Number(b.createdAt - a.createdAt),
  );

  return (
    <div className="max-w-[800px] mx-auto px-4 py-8">
      <motion.h1
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-6"
        data-ocid="orders.header"
      >
        My Orders
      </motion.h1>

      {isLoading ? (
        <div className="space-y-4" data-ocid="orders.loading_state">
          {["sk1", "sk2", "sk3"].map((k) => (
            <Skeleton key={k} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : sortedOrders.length === 0 ? (
        <div className="text-center py-20" data-ocid="orders.empty_state">
          <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-semibold text-foreground">No orders yet</p>
          <p className="text-muted-foreground mt-1 mb-6">
            Start ordering from your favorite restaurants!
          </p>
          <Button
            asChild
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            data-ocid="orders.browse.button"
          >
            <Link to="/">Browse Restaurants</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedOrders.map((order, idx) => (
            <motion.div
              key={order.id.toString()}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="bg-card rounded-xl shadow-card p-5 flex flex-col sm:flex-row sm:items-center gap-4"
              data-ocid={`orders.item.${idx + 1}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-foreground">
                    Order #{order.id.toString()}
                  </span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_COLORS[order.status]}`}
                  >
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {order.items
                    .map((i) => `${i.name} ×${Number(i.quantity)}`)
                    .join(", ")}
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(order.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {order.address.city}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-bold text-foreground">
                  {formatPrice(order.total)}
                </span>
                {ACTIVE_STATUSES.has(order.status) && (
                  <Button
                    asChild
                    size="sm"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1"
                    data-ocid={`orders.track_button.${idx + 1}`}
                  >
                    <Link
                      to="/track/$orderId"
                      params={{ orderId: order.id.toString() }}
                    >
                      Track <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
