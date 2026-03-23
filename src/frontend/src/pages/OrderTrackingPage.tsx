import { Button } from "@/components/ui/button";
import { useOrder, useUpdateOrderStatus } from "@/hooks/useQueries";
import { Link } from "@tanstack/react-router";
import { useParams } from "@tanstack/react-router";
import {
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
  Clock,
  Loader2,
  MapPin,
  Package,
  Truck,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { OrderStatus } from "../backend";

const STATUS_STEPS = [
  {
    status: OrderStatus.pending,
    label: "Order Pending",
    icon: <ClipboardCheck className="w-5 h-5" />,
    time: "Just now",
  },
  {
    status: OrderStatus.confirmed,
    label: "Order Confirmed",
    icon: <CheckCircle2 className="w-5 h-5" />,
    time: "~1 min",
  },
  {
    status: OrderStatus.preparing,
    label: "Preparing Your Food",
    icon: <ChefHat className="w-5 h-5" />,
    time: "~5 min",
  },
  {
    status: OrderStatus.onTheWay,
    label: "On the Way",
    icon: <Truck className="w-5 h-5" />,
    time: "~10 min",
  },
  {
    status: OrderStatus.delivered,
    label: "Delivered!",
    icon: <Package className="w-5 h-5" />,
    time: "Done",
  },
];

const STATUS_ORDER = [
  OrderStatus.pending,
  OrderStatus.confirmed,
  OrderStatus.preparing,
  OrderStatus.onTheWay,
  OrderStatus.delivered,
];

function getNextStatus(current: OrderStatus): OrderStatus | null {
  const idx = STATUS_ORDER.indexOf(current);
  if (idx === -1 || idx >= STATUS_ORDER.length - 1) return null;
  return STATUS_ORDER[idx + 1];
}

function getStepIndex(status: OrderStatus): number {
  return STATUS_ORDER.indexOf(status);
}

export default function OrderTrackingPage() {
  const { orderId } = useParams({ from: "/layout/track/$orderId" });
  const orderIdBig = orderId ? BigInt(orderId) : undefined;
  const { data: order, isLoading } = useOrder(orderIdBig);
  const updateStatus = useUpdateOrderStatus();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally depends only on status
  useEffect(() => {
    if (
      !order ||
      order.status === OrderStatus.delivered ||
      order.status === OrderStatus.canceled
    ) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(async () => {
      const next = getNextStatus(order.status);
      if (next) {
        try {
          await updateStatus.mutateAsync({ orderId: order.id, status: next });
        } catch {
          // ignore
        }
      }
    }, 3000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [order?.status]);

  if (isLoading || !order) {
    return (
      <div
        className="max-w-[600px] mx-auto px-4 py-20 text-center"
        data-ocid="tracking.loading_state"
      >
        <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Loading order details...</p>
      </div>
    );
  }

  const currentStepIdx = getStepIndex(order.status);
  const isDelivered = order.status === OrderStatus.delivered;
  const formatPrice = (price: bigint) => `$${Number(price).toFixed(2)}`;

  return (
    <div className="max-w-[700px] mx-auto px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
        data-ocid="tracking.header"
      >
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
            isDelivered ? "bg-green-100" : "bg-primary/10"
          }`}
        >
          {isDelivered ? (
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          ) : (
            <Clock className="w-8 h-8 text-primary animate-pulse" />
          )}
        </div>
        <h1 className="text-2xl font-bold text-foreground">
          {isDelivered ? "Order Delivered! 🎉" : "Tracking Your Order"}
        </h1>
        <p className="text-muted-foreground mt-1">
          Order #{order.id.toString()}
        </p>
        {!isDelivered && (
          <p className="mt-2 text-primary font-semibold">
            Estimated delivery: ~{15 - currentStepIdx * 3} minutes
          </p>
        )}
      </motion.div>

      <div
        className="bg-card rounded-xl shadow-card p-6 mb-6"
        data-ocid="tracking.steps.section"
      >
        <div className="space-y-0">
          {STATUS_STEPS.map((step, idx) => {
            const isCompleted = idx <= currentStepIdx;
            const isCurrent = idx === currentStepIdx;
            const isLast = idx === STATUS_STEPS.length - 1;

            return (
              <div key={step.status} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <motion.div
                    animate={
                      isCurrent && !isDelivered ? { scale: [1, 1.15, 1] } : {}
                    }
                    transition={{
                      repeat: Number.POSITIVE_INFINITY,
                      duration: 1.5,
                    }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isCompleted
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                    data-ocid={`tracking.step.${idx + 1}`}
                  >
                    {step.icon}
                  </motion.div>
                  {!isLast && (
                    <div
                      className={`w-0.5 flex-1 my-1 min-h-[24px] ${idx < currentStepIdx ? "bg-primary" : "bg-border"}`}
                    />
                  )}
                </div>

                <div className="pb-5 pt-2">
                  <p
                    className={`font-semibold ${
                      isCurrent
                        ? "text-primary"
                        : isCompleted
                          ? "text-foreground"
                          : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </p>
                  <p className="text-xs text-muted-foreground">{step.time}</p>
                  {isCurrent && !isDelivered && (
                    <div className="flex items-center gap-1.5 mt-1">
                      <div
                        className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                        style={{ animationDelay: "0ms" }}
                      />
                      <div
                        className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                        style={{ animationDelay: "150ms" }}
                      />
                      <div
                        className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                        style={{ animationDelay: "300ms" }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="bg-card rounded-xl shadow-card p-6 mb-6"
        data-ocid="tracking.summary.section"
      >
        <h2 className="font-bold text-foreground mb-4">Order Summary</h2>
        <div className="space-y-2">
          {order.items.map((item, idx) => (
            <div
              key={`${item.menuItemId.toString()}-${idx}`}
              className="flex justify-between text-sm"
            >
              <span className="text-foreground">
                {item.name} × {Number(item.quantity)}
              </span>
              <span className="font-medium">
                {formatPrice(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="border-t border-border mt-3 pt-3 flex justify-between font-bold">
          <span>Total</span>
          <span className="text-primary">{formatPrice(order.total)}</span>
        </div>
        <div className="flex items-start gap-2 mt-4 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
          <span>
            {order.address.street}, {order.address.city}, {order.address.state}{" "}
            {order.address.zip}
          </span>
        </div>
      </div>

      <div className="flex gap-3" data-ocid="tracking.actions.section">
        <Button
          asChild
          variant="outline"
          className="flex-1"
          data-ocid="tracking.home.button"
        >
          <Link to="/">Back to Home</Link>
        </Button>
        <Button
          asChild
          className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
          data-ocid="tracking.orders.button"
        >
          <Link to="/orders">My Orders</Link>
        </Button>
      </div>
    </div>
  );
}
