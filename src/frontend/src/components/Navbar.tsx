import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCartUI } from "@/context/CartContext";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useCart, useIsAdmin } from "@/hooks/useQueries";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Loader2, ShoppingCart, User, Zap } from "lucide-react";

export default function Navbar() {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const { toggleCart } = useCartUI();
  const { data: cart } = useCart();
  const { data: isAdmin } = useIsAdmin();

  const cartCount =
    cart?.items?.reduce((sum, item) => sum + Number(item.quantity), 0) ?? 0;
  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal
    ? `${principal.slice(0, 6)}...${principal.slice(-4)}`
    : "";

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname.startsWith(to);

  const navLinks = [
    { label: "Home", to: "/" as const },
    { label: "Orders", to: "/orders" as const },
  ];

  return (
    <header className="bg-card border-b border-border sticky top-0 z-40">
      <div className="max-w-[1200px] mx-auto px-4 h-16 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" data-ocid="nav.link">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-primary tracking-tight">
            KuksBite
          </span>
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              data-ocid="nav.link"
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors relative ${
                isActive(link.to)
                  ? "text-primary"
                  : "text-foreground hover:text-primary hover:bg-accent"
              }`}
            >
              {link.label}
              {isActive(link.to) && (
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-primary rounded-full" />
              )}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              data-ocid="nav.link"
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors relative ${
                isActive("/admin")
                  ? "text-primary"
                  : "text-foreground hover:text-primary hover:bg-accent"
              }`}
            >
              Admin
              {isActive("/admin") && (
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-primary rounded-full" />
              )}
            </Link>
          )}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            className="relative"
            onClick={toggleCart}
            data-ocid="nav.cart.button"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-4 min-w-4 p-0 flex items-center justify-center text-[10px] bg-primary text-primary-foreground">
                {cartCount}
              </Badge>
            )}
          </Button>

          {isInitializing ? (
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          ) : identity ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center gap-2"
                  data-ocid="nav.user.dropdown"
                >
                  <Avatar className="w-7 h-7">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {shortPrincipal.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:block text-sm max-w-[80px] truncate">
                    {shortPrincipal}
                  </span>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to="/orders" data-ocid="nav.orders.link">
                    My Orders
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" data-ocid="nav.admin.link">
                      Admin Panel
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={clear}
                  data-ocid="nav.logout.button"
                  className="text-destructive"
                >
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              size="sm"
              onClick={login}
              disabled={isLoggingIn}
              data-ocid="nav.login.button"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isLoggingIn ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <User className="w-4 h-4 mr-1" />
              )}
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
