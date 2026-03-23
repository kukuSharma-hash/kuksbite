import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Address {
    zip: string;
    street: string;
    city: string;
    state: string;
}
export type Time = bigint;
export interface OrderItem {
    name: string;
    restaurantId: RestaurantId;
    quantity: bigint;
    price: bigint;
    menuItemId: MenuItemId;
}
export type RestaurantId = bigint;
export interface Order {
    id: OrderId;
    status: OrderStatus;
    total: bigint;
    userId: UserId;
    createdAt: Time;
    restaurantId: RestaurantId;
    address: Address;
    items: Array<OrderItem>;
}
export interface Restaurant {
    id: RestaurantId;
    minOrder: bigint;
    name: string;
    cuisineType: string;
    description: string;
    deliveryTime: bigint;
    imageUrl: string;
    rating: bigint;
}
export type UserId = Principal;
export type MenuItemId = bigint;
export interface MenuItem {
    id: MenuItemId;
    name: string;
    description: string;
    available: boolean;
    restaurantId: bigint;
    imageUrl: string;
    category: string;
    price: bigint;
}
export interface Cart {
    total: bigint;
    createdAt: Time;
    updatedAt: Time;
    items: Array<CartItem>;
}
export type CartItemId = bigint;
export interface CartItem {
    id: CartItemId;
    name: string;
    restaurantId: RestaurantId;
    quantity: bigint;
    price: bigint;
    menuItemId: MenuItemId;
}
export type OrderId = bigint;
export interface UserProfile {
    name: string;
}
export enum OrderStatus {
    preparing = "preparing",
    canceled = "canceled",
    pending = "pending",
    onTheWay = "onTheWay",
    delivered = "delivered",
    confirmed = "confirmed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addToCart(menuItemId: MenuItemId, quantity: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearCart(): Promise<void>;
    createMenuItem(name: string, description: string, price: bigint, category: string, available: boolean, restaurantId: RestaurantId, imageUrl: string): Promise<MenuItemId>;
    createRestaurant(name: string, description: string, cuisineType: string, rating: bigint, deliveryTime: bigint, minOrder: bigint, imageUrl: string): Promise<RestaurantId>;
    deleteMenuItem(menuItemId: MenuItemId): Promise<void>;
    deleteRestaurant(restaurantId: RestaurantId): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Cart | null>;
    getMenuItem(menuItemId: MenuItemId): Promise<MenuItem>;
    getMenuItemsByRestaurant(restaurantId: RestaurantId): Promise<Array<MenuItem>>;
    getOrder(orderId: OrderId): Promise<Order>;
    getRestaurant(restaurantId: RestaurantId): Promise<Restaurant>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listAllOrders(): Promise<Array<Order>>;
    listMenuItems(): Promise<Array<MenuItem>>;
    listRestaurants(): Promise<Array<Restaurant>>;
    listUserOrders(): Promise<Array<Order>>;
    placeOrder(address: Address): Promise<OrderId>;
    removeFromCart(cartItemId: CartItemId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCartItemQuantity(cartItemId: CartItemId, quantity: bigint): Promise<void>;
    updateMenuItem(id: MenuItemId, name: string, description: string, price: bigint, category: string, available: boolean, restaurantId: RestaurantId, imageUrl: string): Promise<void>;
    updateOrderStatus(orderId: OrderId, status: OrderStatus): Promise<void>;
    updateRestaurant(id: RestaurantId, name: string, description: string, cuisineType: string, rating: bigint, deliveryTime: bigint, minOrder: bigint, imageUrl: string): Promise<void>;
}
