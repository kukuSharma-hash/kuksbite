import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useAllMenuItems,
  useAllOrders,
  useCreateMenuItem,
  useCreateRestaurant,
  useDeleteMenuItem,
  useDeleteRestaurant,
  useIsAdmin,
  useRestaurants,
  useUpdateMenuItem,
  useUpdateOrderStatus,
  useUpdateRestaurant,
} from "@/hooks/useQueries";
import {
  ChefHat,
  ClipboardList,
  Loader2,
  Pencil,
  Plus,
  Store,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { OrderStatus } from "../backend";
import type { MenuItem, Restaurant } from "../backend";

const ORDER_STATUS_OPTIONS = [
  { value: OrderStatus.pending, label: "Pending" },
  { value: OrderStatus.confirmed, label: "Confirmed" },
  { value: OrderStatus.preparing, label: "Preparing" },
  { value: OrderStatus.onTheWay, label: "On the Way" },
  { value: OrderStatus.delivered, label: "Delivered" },
  { value: OrderStatus.canceled, label: "Canceled" },
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  [OrderStatus.pending]: "bg-yellow-100 text-yellow-700",
  [OrderStatus.confirmed]: "bg-blue-100 text-blue-700",
  [OrderStatus.preparing]: "bg-orange-100 text-orange-700",
  [OrderStatus.onTheWay]: "bg-purple-100 text-purple-700",
  [OrderStatus.delivered]: "bg-green-100 text-green-700",
  [OrderStatus.canceled]: "bg-red-100 text-red-700",
};

function formatPrice(price: bigint) {
  return `$${Number(price).toFixed(2)}`;
}

type RestaurantFormData = {
  name: string;
  description: string;
  cuisineType: string;
  rating: string;
  deliveryTime: string;
  minOrder: string;
  imageUrl: string;
};

const defaultRestaurantForm: RestaurantFormData = {
  name: "",
  description: "",
  cuisineType: "",
  rating: "45",
  deliveryTime: "30",
  minOrder: "10",
  imageUrl: "",
};

function RestaurantsTab() {
  const { data: restaurants = [], isLoading } = useRestaurants();
  const createR = useCreateRestaurant();
  const updateR = useUpdateRestaurant();
  const deleteR = useDeleteRestaurant();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Restaurant | null>(null);
  const [form, setForm] = useState<RestaurantFormData>(defaultRestaurantForm);

  const openCreate = () => {
    setEditTarget(null);
    setForm(defaultRestaurantForm);
    setDialogOpen(true);
  };

  const openEdit = (r: Restaurant) => {
    setEditTarget(r);
    setForm({
      name: r.name,
      description: r.description,
      cuisineType: r.cuisineType,
      rating: r.rating.toString(),
      deliveryTime: r.deliveryTime.toString(),
      minOrder: r.minOrder.toString(),
      imageUrl: r.imageUrl,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editTarget) {
        await updateR.mutateAsync({
          id: editTarget.id,
          name: form.name,
          description: form.description,
          cuisineType: form.cuisineType,
          rating: BigInt(form.rating || "0"),
          deliveryTime: BigInt(form.deliveryTime || "0"),
          minOrder: BigInt(form.minOrder || "0"),
          imageUrl: form.imageUrl,
        });
        toast.success("Restaurant updated");
      } else {
        await createR.mutateAsync({
          name: form.name,
          description: form.description,
          cuisineType: form.cuisineType,
          rating: BigInt(form.rating || "0"),
          deliveryTime: BigInt(form.deliveryTime || "0"),
          minOrder: BigInt(form.minOrder || "0"),
          imageUrl: form.imageUrl,
        });
        toast.success("Restaurant created");
      }
      setDialogOpen(false);
    } catch (e: any) {
      toast.error(e?.message ?? "Error saving restaurant");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteR.mutateAsync(id);
      toast.success("Restaurant deleted");
    } catch (e: any) {
      toast.error(e?.message ?? "Error deleting restaurant");
    }
  };

  const RESTAURANT_FIELDS: {
    field: keyof RestaurantFormData;
    label: string;
  }[] = [
    { field: "name", label: "Name" },
    { field: "description", label: "Description" },
    { field: "cuisineType", label: "Cuisine Type" },
    { field: "imageUrl", label: "Image URL" },
    { field: "rating", label: "Rating (e.g. 45 = 4.5 stars)" },
    { field: "deliveryTime", label: "Delivery Time (min)" },
    { field: "minOrder", label: "Minimum Order ($)" },
  ];

  return (
    <div data-ocid="admin.restaurants.section">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-foreground">Restaurants</h2>
        <Button
          size="sm"
          onClick={openCreate}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
          data-ocid="admin.restaurant.open_modal_button"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Restaurant
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="admin.restaurants.loading_state">
          {["sk1", "sk2", "sk3"].map((k) => (
            <Skeleton key={k} className="h-12" />
          ))}
        </div>
      ) : (
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <Table data-ocid="admin.restaurants.table">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Cuisine</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {restaurants.map((r, idx) => (
                <TableRow
                  key={r.id.toString()}
                  data-ocid={`admin.restaurant.row.${idx + 1}`}
                >
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {r.cuisineType}
                  </TableCell>
                  <TableCell>{(Number(r.rating) / 10).toFixed(1)}</TableCell>
                  <TableCell>{Number(r.deliveryTime)} min</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(r)}
                        data-ocid={`admin.restaurant.edit_button.${idx + 1}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(r.id)}
                        disabled={deleteR.isPending}
                        data-ocid={`admin.restaurant.delete_button.${idx + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="admin.restaurant.dialog">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Restaurant" : "Add Restaurant"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {RESTAURANT_FIELDS.map(({ field, label }) => (
              <div key={field}>
                <Label className="text-xs text-muted-foreground mb-1 block">
                  {label}
                </Label>
                <Input
                  value={form[field]}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, [field]: e.target.value }))
                  }
                  data-ocid={`admin.restaurant.${field}.input`}
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.restaurant.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={createR.isPending || updateR.isPending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              data-ocid="admin.restaurant.save_button"
            >
              {(createR.isPending || updateR.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type MenuItemFormData = {
  name: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
  restaurantId: string;
  available: boolean;
};

const defaultMenuForm: MenuItemFormData = {
  name: "",
  description: "",
  price: "",
  category: "",
  imageUrl: "",
  restaurantId: "",
  available: true,
};

const MENU_TEXT_FIELDS: { field: keyof MenuItemFormData; label: string }[] = [
  { field: "name", label: "Name" },
  { field: "description", label: "Description" },
  { field: "price", label: "Price (e.g. 12 = $12.00)" },
  { field: "category", label: "Category" },
  { field: "imageUrl", label: "Image URL" },
];

function MenuItemsTab() {
  const { data: menuItems = [], isLoading } = useAllMenuItems();
  const { data: restaurants = [] } = useRestaurants();
  const createM = useCreateMenuItem();
  const updateM = useUpdateMenuItem();
  const deleteM = useDeleteMenuItem();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<MenuItemFormData>(defaultMenuForm);

  const openCreate = () => {
    setEditTarget(null);
    setForm(defaultMenuForm);
    setDialogOpen(true);
  };

  const openEdit = (m: MenuItem) => {
    setEditTarget(m);
    setForm({
      name: m.name,
      description: m.description,
      price: m.price.toString(),
      category: m.category,
      imageUrl: m.imageUrl,
      restaurantId: m.restaurantId.toString(),
      available: m.available,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editTarget) {
        await updateM.mutateAsync({
          id: editTarget.id,
          name: form.name,
          description: form.description,
          price: BigInt(form.price || "0"),
          category: form.category,
          available: form.available,
          restaurantId: BigInt(form.restaurantId || "0"),
          imageUrl: form.imageUrl,
        });
        toast.success("Menu item updated");
      } else {
        await createM.mutateAsync({
          name: form.name,
          description: form.description,
          price: BigInt(form.price || "0"),
          category: form.category,
          available: form.available,
          restaurantId: BigInt(form.restaurantId || "0"),
          imageUrl: form.imageUrl,
        });
        toast.success("Menu item created");
      }
      setDialogOpen(false);
    } catch (e: any) {
      toast.error(e?.message ?? "Error saving menu item");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteM.mutateAsync(id);
      toast.success("Menu item deleted");
    } catch (e: any) {
      toast.error(e?.message ?? "Error deleting menu item");
    }
  };

  return (
    <div data-ocid="admin.menuitems.section">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-foreground">Menu Items</h2>
        <Button
          size="sm"
          onClick={openCreate}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
          data-ocid="admin.menuitem.open_modal_button"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Item
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="admin.menuitems.loading_state">
          {["sk1", "sk2", "sk3", "sk4"].map((k) => (
            <Skeleton key={k} className="h-12" />
          ))}
        </div>
      ) : (
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <Table data-ocid="admin.menuitems.table">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Available</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menuItems.map((m, idx) => (
                <TableRow
                  key={m.id.toString()}
                  data-ocid={`admin.menuitem.row.${idx + 1}`}
                >
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {m.category}
                  </TableCell>
                  <TableCell>{formatPrice(m.price)}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        m.available
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }
                    >
                      {m.available ? "Yes" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(m)}
                        data-ocid={`admin.menuitem.edit_button.${idx + 1}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(m.id)}
                        disabled={deleteM.isPending}
                        data-ocid={`admin.menuitem.delete_button.${idx + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="admin.menuitem.dialog">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Menu Item" : "Add Menu Item"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">
                Restaurant
              </Label>
              <Select
                value={form.restaurantId}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, restaurantId: v }))
                }
              >
                <SelectTrigger data-ocid="admin.menuitem.restaurant.select">
                  <SelectValue placeholder="Select restaurant" />
                </SelectTrigger>
                <SelectContent>
                  {restaurants.map((r) => (
                    <SelectItem key={r.id.toString()} value={r.id.toString()}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {MENU_TEXT_FIELDS.map(({ field, label }) => (
              <div key={field}>
                <Label className="text-xs text-muted-foreground mb-1 block">
                  {label}
                </Label>
                <Input
                  value={form[field] as string}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, [field]: e.target.value }))
                  }
                  data-ocid={`admin.menuitem.${field}.input`}
                />
              </div>
            ))}
            <div className="flex items-center gap-3">
              <Switch
                checked={form.available}
                onCheckedChange={(v) =>
                  setForm((p) => ({ ...p, available: v }))
                }
                data-ocid="admin.menuitem.available.switch"
              />
              <Label>Available</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.menuitem.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={createM.isPending || updateM.isPending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              data-ocid="admin.menuitem.save_button"
            >
              {(createM.isPending || updateM.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrdersTab() {
  const { data: orders = [], isLoading } = useAllOrders();
  const updateStatus = useUpdateOrderStatus();

  const sortedOrders = [...orders].sort((a, b) =>
    Number(b.createdAt - a.createdAt),
  );

  const handleStatusChange = async (orderId: bigint, status: OrderStatus) => {
    try {
      await updateStatus.mutateAsync({ orderId, status });
      toast.success("Order status updated");
    } catch (e: any) {
      toast.error(e?.message ?? "Error updating status");
    }
  };

  return (
    <div data-ocid="admin.orders.section">
      <h2 className="font-semibold text-foreground mb-4">All Orders</h2>
      {isLoading ? (
        <div className="space-y-3" data-ocid="admin.orders.loading_state">
          {["sk1", "sk2", "sk3", "sk4"].map((k) => (
            <Skeleton key={k} className="h-12" />
          ))}
        </div>
      ) : (
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <Table data-ocid="admin.orders.table">
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Update Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedOrders.map((order, idx) => (
                <TableRow
                  key={order.id.toString()}
                  data-ocid={`admin.order.row.${idx + 1}`}
                >
                  <TableCell className="font-medium text-xs">
                    #{order.id.toString()}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                    {order.items.map((i) => i.name).join(", ")}
                  </TableCell>
                  <TableCell>{formatPrice(order.total)}</TableCell>
                  <TableCell>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status]}`}
                    >
                      {
                        ORDER_STATUS_OPTIONS.find(
                          (o) => o.value === order.status,
                        )?.label
                      }
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Select
                      value={order.status}
                      onValueChange={(v) =>
                        handleStatusChange(order.id, v as OrderStatus)
                      }
                    >
                      <SelectTrigger
                        className="w-36 h-8"
                        data-ocid={`admin.order.status.select.${idx + 1}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ORDER_STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  const { data: isAdmin, isLoading } = useIsAdmin();

  if (isLoading) {
    return (
      <div
        className="max-w-[1100px] mx-auto px-4 py-20 text-center"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="max-w-[600px] mx-auto px-4 py-20 text-center"
        data-ocid="admin.unauthorized.section"
      >
        <Store className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">
          Admin Access Required
        </h2>
        <p className="text-muted-foreground">
          You need admin privileges to access this page.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-8" data-ocid="admin.page">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Manage restaurants, menus, and orders.
        </p>
      </motion.div>

      <Tabs defaultValue="restaurants" data-ocid="admin.tabs">
        <TabsList className="mb-6">
          <TabsTrigger
            value="restaurants"
            className="gap-2"
            data-ocid="admin.restaurants.tab"
          >
            <Store className="w-4 h-4" /> Restaurants
          </TabsTrigger>
          <TabsTrigger
            value="menuitems"
            className="gap-2"
            data-ocid="admin.menuitems.tab"
          >
            <ChefHat className="w-4 h-4" /> Menu Items
          </TabsTrigger>
          <TabsTrigger
            value="orders"
            className="gap-2"
            data-ocid="admin.orders.tab"
          >
            <ClipboardList className="w-4 h-4" /> Orders
          </TabsTrigger>
        </TabsList>
        <TabsContent value="restaurants">
          <RestaurantsTab />
        </TabsContent>
        <TabsContent value="menuitems">
          <MenuItemsTab />
        </TabsContent>
        <TabsContent value="orders">
          <OrdersTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
