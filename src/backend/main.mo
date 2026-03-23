import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Order "mo:core/Order";

actor {
  // Types
  type UserId = Principal;
  type RestaurantId = Nat;
  type MenuItemId = Nat;
  type OrderId = Nat;
  type CartItemId = Nat;

  // User Profile
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  type CartItem = {
    id : CartItemId;
    name : Text;
    price : Nat;
    quantity : Nat;
    menuItemId : MenuItemId;
    restaurantId : RestaurantId;
  };

  type Cart = {
    items : [CartItem];
    total : Nat;
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  let carts = Map.empty<UserId, Cart>();
  var nextCartItemId = 0;

  type Address = {
    street : Text;
    city : Text;
    state : Text;
    zip : Text;
  };

  type OrderItem = {
    menuItemId : MenuItemId;
    name : Text;
    price : Nat;
    quantity : Nat;
    restaurantId : RestaurantId;
  };

  type OrderStatus = {
    #pending;
    #confirmed;
    #preparing;
    #onTheWay;
    #delivered;
    #canceled;
  };

  type Order = {
    id : OrderId;
    items : [OrderItem];
    total : Nat;
    address : Address;
    status : OrderStatus;
    createdAt : Time.Time;
    userId : UserId;
    restaurantId : RestaurantId;
  };

  var nextOrderId = 0 : OrderId;

  let orders = Map.empty<OrderId, Order>();

  let restaurants = Map.empty<RestaurantId, Restaurant>();
  var nextRestaurantId = 0;

  type Restaurant = {
    id : RestaurantId;
    name : Text;
    description : Text;
    cuisineType : Text;
    rating : Nat;
    deliveryTime : Nat;
    minOrder : Nat;
    imageUrl : Text;
  };

  let menuItems = Map.empty<MenuItemId, MenuItem>();
  var nextMenuItemId = 0;

  type MenuItem = {
    id : MenuItemId;
    name : Text;
    description : Text;
    price : Nat;
    category : Text;
    available : Bool;
    restaurantId : Nat;
    imageUrl : Text;
  };

  module RestaurantModule {
    public func compare(a : Restaurant, b : Restaurant) : Order.Order {
      switch (Text.compare(a.name, b.name)) {
        case (#equal) { Nat.compare(a.id, b.id) };
        case (other) { other };
      };
    };
  };

  module OrderModule {
    public func compare(a : Order, b : Order) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  module MenuItemModule {
    public func compare(a : MenuItem, b : MenuItem) : Order.Order {
      switch (Text.compare(a.name, b.name)) {
        case (#equal) { Nat.compare(a.id, b.id) };
        case (other) { other };
      };
    };
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Restaurant Functions
  public query ({ caller }) func listRestaurants() : async [Restaurant] {
    // Public access - anyone can browse restaurants
    restaurants.values().toArray().sort();
  };

  public query ({ caller }) func getRestaurant(restaurantId : RestaurantId) : async Restaurant {
    // Public access - anyone can view restaurant details
    switch (restaurants.get(restaurantId)) {
      case (null) { Runtime.trap("Restaurant does not exist.") };
      case (?restaurant) { restaurant };
    };
  };

  public shared ({ caller }) func createRestaurant(
    name : Text,
    description : Text,
    cuisineType : Text,
    rating : Nat,
    deliveryTime : Nat,
    minOrder : Nat,
    imageUrl : Text
  ) : async RestaurantId {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create restaurants");
    };

    let id = nextRestaurantId;
    nextRestaurantId += 1;

    let restaurant : Restaurant = {
      id;
      name;
      description;
      cuisineType;
      rating;
      deliveryTime;
      minOrder;
      imageUrl;
    };

    restaurants.add(id, restaurant);
    id;
  };

  public shared ({ caller }) func updateRestaurant(
    id : RestaurantId,
    name : Text,
    description : Text,
    cuisineType : Text,
    rating : Nat,
    deliveryTime : Nat,
    minOrder : Nat,
    imageUrl : Text
  ) : async () {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update restaurants");
    };

    switch (restaurants.get(id)) {
      case (null) { Runtime.trap("Restaurant does not exist.") };
      case (?_) {
        let restaurant : Restaurant = {
          id;
          name;
          description;
          cuisineType;
          rating;
          deliveryTime;
          minOrder;
          imageUrl;
        };
        restaurants.add(id, restaurant);
      };
    };
  };

  public shared ({ caller }) func deleteRestaurant(restaurantId : RestaurantId) : async () {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete restaurants");
    };

    switch (restaurants.containsKey(restaurantId)) {
      case (false) { Runtime.trap("Restaurant does not exist.") };
      case (true) {
        restaurants.remove(restaurantId);
      };
    };
  };

  // Menu Item Functions
  public query ({ caller }) func listMenuItems() : async [MenuItem] {
    // Public access - anyone can browse menu items
    menuItems.values().toArray().sort();
  };

  public query ({ caller }) func getMenuItemsByRestaurant(restaurantId : RestaurantId) : async [MenuItem] {
    // Public access - anyone can view menu items
    menuItems.values().toArray().filter(func(item) { item.restaurantId == restaurantId }).sort();
  };

  public query ({ caller }) func getMenuItem(menuItemId : MenuItemId) : async MenuItem {
    // Public access - anyone can view menu item details
    switch (menuItems.get(menuItemId)) {
      case (null) { Runtime.trap("Menu item does not exist.") };
      case (?menuItem) { menuItem };
    };
  };

  public shared ({ caller }) func createMenuItem(
    name : Text,
    description : Text,
    price : Nat,
    category : Text,
    available : Bool,
    restaurantId : RestaurantId,
    imageUrl : Text
  ) : async MenuItemId {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create menu items");
    };

    // Verify restaurant exists
    switch (restaurants.get(restaurantId)) {
      case (null) { Runtime.trap("Restaurant does not exist.") };
      case (?_) {};
    };

    let id = nextMenuItemId;
    nextMenuItemId += 1;

    let menuItem : MenuItem = {
      id;
      name;
      description;
      price;
      category;
      available;
      restaurantId;
      imageUrl;
    };

    menuItems.add(id, menuItem);
    id;
  };

  public shared ({ caller }) func updateMenuItem(
    id : MenuItemId,
    name : Text,
    description : Text,
    price : Nat,
    category : Text,
    available : Bool,
    restaurantId : RestaurantId,
    imageUrl : Text
  ) : async () {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update menu items");
    };

    switch (menuItems.get(id)) {
      case (null) { Runtime.trap("Menu item does not exist.") };
      case (?_) {
        let menuItem : MenuItem = {
          id;
          name;
          description;
          price;
          category;
          available;
          restaurantId;
          imageUrl;
        };
        menuItems.add(id, menuItem);
      };
    };
  };

  public shared ({ caller }) func deleteMenuItem(menuItemId : MenuItemId) : async () {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete menu items");
    };

    switch (menuItems.containsKey(menuItemId)) {
      case (false) { Runtime.trap("Menu item does not exist.") };
      case (true) {
        menuItems.remove(menuItemId);
      };
    };
  };

  // Cart Functions
  public query ({ caller }) func getCart() : async ?Cart {
    // Users only - can only view their own cart
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };
    carts.get(caller);
  };

  public shared ({ caller }) func addToCart(menuItemId : MenuItemId, quantity : Nat) : async () {
    // Users only
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to cart");
    };

    let menuItem = switch (menuItems.get(menuItemId)) {
      case (null) { Runtime.trap("Menu item does not exist.") };
      case (?item) { item };
    };

    if (not menuItem.available) {
      Runtime.trap("Menu item is not available.");
    };

    let currentCart = switch (carts.get(caller)) {
      case (null) {
        {
          items = [];
          total = 0;
          createdAt = Time.now();
          updatedAt = Time.now();
        };
      };
      case (?cart) { cart };
    };

    let cartItemId = nextCartItemId;
    nextCartItemId += 1;

    let newItem : CartItem = {
      id = cartItemId;
      name = menuItem.name;
      price = menuItem.price;
      quantity;
      menuItemId;
      restaurantId = menuItem.restaurantId;
    };

    let updatedItems = currentCart.items.concat([newItem]);
    let newTotal = currentCart.total + (menuItem.price * quantity);

    let updatedCart : Cart = {
      items = updatedItems;
      total = newTotal;
      createdAt = currentCart.createdAt;
      updatedAt = Time.now();
    };

    carts.add(caller, updatedCart);
  };

  public shared ({ caller }) func removeFromCart(cartItemId : CartItemId) : async () {
    // Users only
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove from cart");
    };

    let currentCart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart does not exist.") };
      case (?cart) { cart };
    };

    let itemToRemove = currentCart.items.find(func(item) { item.id == cartItemId });

    switch (itemToRemove) {
      case (null) { Runtime.trap("Cart item does not exist.") };
      case (?item) {
        let updatedItems = currentCart.items.filter(func(i) { i.id != cartItemId });
        let newTotal = currentCart.total - (item.price * item.quantity);

        let updatedCart : Cart = {
          items = updatedItems;
          total = newTotal;
          createdAt = currentCart.createdAt;
          updatedAt = Time.now();
        };

        carts.add(caller, updatedCart);
      };
    };
  };

  public shared ({ caller }) func updateCartItemQuantity(cartItemId : CartItemId, quantity : Nat) : async () {
    // Users only
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update cart");
    };

    let currentCart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart does not exist.") };
      case (?cart) { cart };
    };

    let updatedItems = currentCart.items.map(
      func(item) {
        if (item.id == cartItemId) {
          {
            id = item.id;
            name = item.name;
            price = item.price;
            quantity;
            menuItemId = item.menuItemId;
            restaurantId = item.restaurantId;
          };
        } else {
          item;
        };
      }
    );

    let newTotal = updatedItems.foldLeft(
      0,
      func(acc, item) { acc + (item.price * item.quantity) }
    );

    let updatedCart : Cart = {
      items = updatedItems;
      total = newTotal;
      createdAt = currentCart.createdAt;
      updatedAt = Time.now();
    };

    carts.add(caller, updatedCart);
  };

  public shared ({ caller }) func clearCart() : async () {
    // Users only
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear cart");
    };

    carts.remove(caller);
  };

  // Order Functions
  public shared ({ caller }) func placeOrder(address : Address) : async OrderId {
    // Users only
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    let currentCart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty.") };
      case (?cart) { cart };
    };

    if (currentCart.items.size() == 0) {
      Runtime.trap("Cart is empty.");
    };

    // Get restaurant ID from first item (assuming all items from same restaurant)
    let restaurantId = currentCart.items[0].restaurantId;

    let orderItems = currentCart.items.map(
      func(cartItem) : OrderItem {
        {
          menuItemId = cartItem.menuItemId;
          name = cartItem.name;
          price = cartItem.price;
          quantity = cartItem.quantity;
          restaurantId = cartItem.restaurantId;
        };
      }
    );

    let orderId = nextOrderId;
    nextOrderId += 1;

    let order : Order = {
      id = orderId;
      items = orderItems;
      total = currentCart.total;
      address;
      status = #pending;
      createdAt = Time.now();
      userId = caller;
      restaurantId;
    };

    orders.add(orderId, order);
    carts.remove(caller);
    orderId;
  };

  public query ({ caller }) func getOrder(orderId : OrderId) : async Order {
    // Users can view their own orders, admins can view any order
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let order = switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order does not exist.") };
      case (?order) { order };
    };

    if (order.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };

    order;
  };

  public query ({ caller }) func listUserOrders() : async [Order] {
    // Users can list their own orders
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    orders.values().toArray().filter(func(order) { order.userId == caller }).sort();
  };

  public query ({ caller }) func listAllOrders() : async [Order] {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };

    orders.values().toArray().sort();
  };

  public shared ({ caller }) func updateOrderStatus(orderId : OrderId, status : OrderStatus) : async () {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    let order = switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order does not exist.") };
      case (?order) { order };
    };

    let updatedOrder : Order = {
      id = order.id;
      items = order.items;
      total = order.total;
      address = order.address;
      status;
      createdAt = order.createdAt;
      userId = order.userId;
      restaurantId = order.restaurantId;
    };

    orders.add(orderId, updatedOrder);
  };

  // Seed data for demo
  private func seedData() {
    // Create sample restaurants
    let restaurant1 : Restaurant = {
      id = 0;
      name = "Pizza Palace";
      description = "Best pizza in town";
      cuisineType = "Italian";
      rating = 5;
      deliveryTime = 30;
      minOrder = 15;
      imageUrl = "https://example.com/pizza.jpg";
    };
    restaurants.add(0, restaurant1);

    let restaurant2 : Restaurant = {
      id = 1;
      name = "Burger Barn";
      description = "Gourmet burgers and fries";
      cuisineType = "American";
      rating = 4;
      deliveryTime = 25;
      minOrder = 10;
      imageUrl = "https://example.com/burger.jpg";
    };
    restaurants.add(1, restaurant2);

    nextRestaurantId := 2;

    // Create sample menu items
    let menuItem1 : MenuItem = {
      id = 0;
      name = "Margherita Pizza";
      description = "Classic tomato and mozzarella";
      price = 12;
      category = "Pizza";
      available = true;
      restaurantId = 0;
      imageUrl = "https://example.com/margherita.jpg";
    };
    menuItems.add(0, menuItem1);

    let menuItem2 : MenuItem = {
      id = 1;
      name = "Pepperoni Pizza";
      description = "Loaded with pepperoni";
      price = 15;
      category = "Pizza";
      available = true;
      restaurantId = 0;
      imageUrl = "https://example.com/pepperoni.jpg";
    };
    menuItems.add(1, menuItem2);

    let menuItem3 : MenuItem = {
      id = 2;
      name = "Classic Burger";
      description = "Beef patty with lettuce and tomato";
      price = 10;
      category = "Burgers";
      available = true;
      restaurantId = 1;
      imageUrl = "https://example.com/classic-burger.jpg";
    };
    menuItems.add(2, menuItem3);

    let menuItem4 : MenuItem = {
      id = 3;
      name = "Cheese Fries";
      description = "Crispy fries with melted cheese";
      price = 6;
      category = "Sides";
      available = true;
      restaurantId = 1;
      imageUrl = "https://example.com/cheese-fries.jpg";
    };
    menuItems.add(3, menuItem4);

    nextMenuItemId := 4;
  };

  // Initialize seed data
  seedData();
};
