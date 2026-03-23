import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Address,
  CartItemId,
  MenuItemId,
  OrderStatus,
  RestaurantId,
} from "../backend";
import { useActor } from "./useActor";

export function useRestaurants() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["restaurants"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listRestaurants();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRestaurant(id: RestaurantId | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["restaurant", id?.toString()],
    queryFn: async () => {
      if (!actor || id === undefined) return null;
      return actor.getRestaurant(id);
    },
    enabled: !!actor && !isFetching && id !== undefined,
  });
}

export function useMenuItems(restaurantId: RestaurantId | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["menuItems", restaurantId?.toString()],
    queryFn: async () => {
      if (!actor || restaurantId === undefined) return [];
      return actor.getMenuItemsByRestaurant(restaurantId);
    },
    enabled: !!actor && !isFetching && restaurantId !== undefined,
  });
}

export function useAllMenuItems() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allMenuItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMenuItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCart() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCart();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyOrders() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myOrders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listUserOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useOrder(orderId: bigint | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["order", orderId?.toString()],
    queryFn: async () => {
      if (!actor || orderId === undefined) return null;
      return actor.getOrder(orderId);
    },
    enabled: !!actor && !isFetching && orderId !== undefined,
    refetchInterval: 3000,
  });
}

export function useAllOrders() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allOrders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddToCart() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      menuItemId,
      quantity,
    }: { menuItemId: MenuItemId; quantity: bigint }) =>
      actor!.addToCart(menuItemId, quantity),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useUpdateCartItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      cartItemId,
      quantity,
    }: { cartItemId: CartItemId; quantity: bigint }) =>
      actor!.updateCartItemQuantity(cartItemId, quantity),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useRemoveFromCart() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cartItemId: CartItemId) => actor!.removeFromCart(cartItemId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useClearCart() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => actor!.clearCart(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function usePlaceOrder() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (address: Address) => actor!.placeOrder(address),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      qc.invalidateQueries({ queryKey: ["myOrders"] });
    },
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderId,
      status,
    }: { orderId: bigint; status: OrderStatus }) =>
      actor!.updateOrderStatus(orderId, status),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["order", vars.orderId.toString()] });
      qc.invalidateQueries({ queryKey: ["allOrders"] });
      qc.invalidateQueries({ queryKey: ["myOrders"] });
    },
  });
}

export function useCreateRestaurant() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      description: string;
      cuisineType: string;
      rating: bigint;
      deliveryTime: bigint;
      minOrder: bigint;
      imageUrl: string;
    }) =>
      actor!.createRestaurant(
        data.name,
        data.description,
        data.cuisineType,
        data.rating,
        data.deliveryTime,
        data.minOrder,
        data.imageUrl,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["restaurants"] }),
  });
}

export function useUpdateRestaurant() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      id: bigint;
      name: string;
      description: string;
      cuisineType: string;
      rating: bigint;
      deliveryTime: bigint;
      minOrder: bigint;
      imageUrl: string;
    }) =>
      actor!.updateRestaurant(
        data.id,
        data.name,
        data.description,
        data.cuisineType,
        data.rating,
        data.deliveryTime,
        data.minOrder,
        data.imageUrl,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["restaurants"] }),
  });
}

export function useDeleteRestaurant() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteRestaurant(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["restaurants"] }),
  });
}

export function useCreateMenuItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      description: string;
      price: bigint;
      category: string;
      available: boolean;
      restaurantId: bigint;
      imageUrl: string;
    }) =>
      actor!.createMenuItem(
        data.name,
        data.description,
        data.price,
        data.category,
        data.available,
        data.restaurantId,
        data.imageUrl,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allMenuItems"] }),
  });
}

export function useUpdateMenuItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      id: bigint;
      name: string;
      description: string;
      price: bigint;
      category: string;
      available: boolean;
      restaurantId: bigint;
      imageUrl: string;
    }) =>
      actor!.updateMenuItem(
        data.id,
        data.name,
        data.description,
        data.price,
        data.category,
        data.available,
        data.restaurantId,
        data.imageUrl,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allMenuItems"] });
      qc.invalidateQueries({ queryKey: ["menuItems"] });
    },
  });
}

export function useDeleteMenuItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteMenuItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allMenuItems"] }),
  });
}
