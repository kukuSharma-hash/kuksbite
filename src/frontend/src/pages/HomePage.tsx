import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useRestaurants } from "@/hooks/useQueries";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Clock, Search, Star } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";

const PLACEHOLDER_IMG =
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80";

export default function HomePage() {
  const { data: restaurants = [], isLoading } = useRestaurants();
  const [search, setSearch] = useState("");
  const [activeCuisine, setActiveCuisine] = useState("All");

  const cuisines = useMemo(() => {
    const types = restaurants.map((r) => r.cuisineType).filter(Boolean);
    return ["All", ...Array.from(new Set(types))];
  }, [restaurants]);

  const filtered = useMemo(() => {
    return restaurants.filter((r) => {
      const matchSearch =
        !search ||
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisineType.toLowerCase().includes(search.toLowerCase());
      const matchCuisine =
        activeCuisine === "All" || r.cuisineType === activeCuisine;
      return matchSearch && matchCuisine;
    });
  }, [restaurants, search, activeCuisine]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-foreground">
          Hungry? We’ve got you covered 🍔
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Order from top local restaurants, delivered in minutes.
        </p>
      </motion.div>

      <div className="relative mb-6 max-w-lg" data-ocid="home.search.section">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search restaurants or cuisines..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-11"
          data-ocid="home.search_input"
        />
      </div>

      <div
        className="flex gap-2 flex-wrap mb-8"
        data-ocid="home.cuisine.section"
      >
        {cuisines.map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => setActiveCuisine(c)}
            data-ocid="home.cuisine.tab"
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
              activeCuisine === c
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card text-foreground border-border hover:border-primary hover:text-primary"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          data-ocid="home.loading_state"
        >
          {["sk1", "sk2", "sk3", "sk4", "sk5", "sk6"].map((k) => (
            <Skeleton key={k} className="h-72 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20" data-ocid="home.empty_state">
          <p className="text-4xl mb-3">🍽️</p>
          <p className="text-lg font-semibold text-foreground">
            No restaurants found
          </p>
          <p className="text-muted-foreground mt-1">
            Try a different search or cuisine filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((restaurant, idx) => (
            <motion.div
              key={restaurant.id.toString()}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.35 }}
              data-ocid={`home.restaurant.item.${idx + 1}`}
            >
              <Link
                to="/restaurant/$id"
                params={{ id: restaurant.id.toString() }}
                className="block bg-card rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-shadow group"
                data-ocid={`home.restaurant.link.${idx + 1}`}
              >
                <div className="aspect-[16/9] overflow-hidden bg-muted">
                  <img
                    src={restaurant.imageUrl || PLACEHOLDER_IMG}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = PLACEHOLDER_IMG;
                    }}
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-bold text-foreground group-hover:text-primary transition-colors">
                        {restaurant.name}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {restaurant.cuisineType}
                      </p>
                    </div>
                    <Badge variant="secondary" className="shrink-0 text-xs">
                      {restaurant.cuisineType}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {(Number(restaurant.rating) / 10).toFixed(1)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {Number(restaurant.deliveryTime)} min
                    </span>
                    <span className="ml-auto flex items-center gap-1 text-primary font-medium">
                      View menu <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
