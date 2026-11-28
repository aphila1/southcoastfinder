import { useEffect, useState, useMemo } from "react";
import Fuse from "fuse.js";
import { supabase } from "./lib/supabase";
import ShopCard from "./components/ShopCard";
import SuggestShopModal from "./components/SuggestShopModal";
import AdminModal from './components/AdminModal';
import { Search, Store, Sparkles, PlusCircle,ShieldCheck } from "lucide-react";

// Swap this placeholder with '/hero-coast.jpg' once you drop a photo in /public
const HERO_IMAGE_URL = "https://unsplash.com";

const CATEGORIES = [
  "All",
  "Hardware & DIY",
  "Surf & Outdoor",
  "Specialty Food & Baking",
  "Auto & Marine",
  "Electronics & Repairs",
];
const AREAS = [
  "All Areas",
  "Shelly Beach",
  "Uvongo",
  "Manaba",
  "Margate",
  "Ramsgate",
];

export default function App() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedArea, setSelectedArea] = useState("All Areas");
  const [openMapId, setOpenMapId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  useEffect(() => {
    async function fetchShops() {
      setLoading(true);
      const { data, error } = await supabase
        .from("shops")
        .select("*")
        .order("name", { ascending: true });

      if (error) console.error("Error fetching shops:", error);
      else setShops(data || []);
      setLoading(false);
    }

    fetchShops();
  }, []);

  useEffect(() => {
  async function checkAdminStatus() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      setIsAdmin(false)
      return
    }
    const { data } = await supabase.rpc('is_admin')
    setIsAdmin(Boolean(data))
  }

  checkAdminStatus()

  const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
    checkAdminStatus()
  })

  return () => subscription.unsubscribe()
}, []);

  const featuredShops = useMemo(() => {
    return shops.filter(
      (shop) => shop.featured_special && shop.featured_special.trim() !== "",
    );
  }, [shops]);

  const fuse = useMemo(() => {
    return new Fuse(shops, {
      keys: [
        { name: "items_stocked", weight: 0.5 },
        { name: "name", weight: 0.3 },
        { name: "description", weight: 0.2 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
    });
  }, [shops]);

  const filteredShops = useMemo(() => {
    const query = searchQuery.trim();
    const baseList = query
      ? fuse.search(query).map((result) => result.item)
      : shops;

    return baseList.filter((shop) => {
      const matchesCategory =
        selectedCategory === "All" || shop.category === selectedCategory;
      const matchesArea =
        selectedArea === "All Areas" || shop.area === selectedArea;
      return matchesCategory && matchesArea;
    });
  }, [shops, fuse, searchQuery, selectedCategory, selectedArea]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-200">
      {/* Header & Hero Image */}
      <header
        className="relative bg-teal-300 text-white py-16 px-4 shadow-md bg-cover bg-center"
        style={{ backgroundImage: `url('${HERO_IMAGE_URL}')` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-teal-950/80 via-teal-900/75 to-slate-900/85" />


        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest bg-teal-200/10 border border-teal-200/10 text-teal-80 px-3 py-1 rounded-full mb-3">
            Shelly Beach • Uvongo • Margate • Ramsgate
            <button
    onClick={() => setIsModalOpen(true)}
    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/25 text-white px-3.5 py-2 rounded-full transition cursor-pointer"
  >
    <PlusCircle className="h-4 w-4" /> Add a Shop
  </button>
          </span>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3">
            South Coast Local Finder
          </h1>
          <p className="text-slate-200 max-w-xl mx-auto mb-8 text-sm md:text-base">
            Find what you are looking for.
          </p>

          <div className="relative z-10 max-w-4xl mx-auto flex justify-end gap-2 mb-8">
  {isAdmin && (
    <button
      onClick={() => setIsAdminOpen(true)}
      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-2 rounded-full shadow-sm transition cursor-pointer"
    >
      <ShieldCheck className="h-4 w-4" /> Admin Queue
    </button>
  )}

  <button
    onClick={() => setIsModalOpen(true)}
    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/25 text-white px-3.5 py-2 rounded-full transition cursor-pointer"
  >
    <PlusCircle className="h-4 w-4" /> Suggest a Shop
  </button>
</div>
          <div className="flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search an item or shop (e.g. surf wax, stainless bolts, cake boxes)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 shadow-lg"
              />
            </div>

            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="px-4 py-3 rounded-lg bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-teal-400 shadow-lg"
            >
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Local Specials & Suggestions */}
      {!loading && featuredShops.length > 0 && !searchQuery && (
        <section className="bg-white border-b border-slate-200 py-6 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Local Specials & Fresh Stock Alerts
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {featuredShops.map((shop) => (
                <div
                  key={`special-${shop.id}`}
                  onClick={() => setSearchQuery(shop.name)}
                  className="group cursor-pointer rounded-xl border border-amber-200/80 bg-amber-50/50 hover:bg-amber-50 p-3.5 transition"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-teal-800 group-hover:underline">
                      {shop.name}
                    </span>
                    <span className="text-slate-500">{shop.area}</span>
                  </div>
                  <p className="text-sm text-slate-800 font-medium">
                    {shop.featured_special}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Directory */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                selectedCategory === category
                  ? "bg-teal-700 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-center text-slate-500 py-12">
            Loading local shops...
          </p>
        ) : filteredShops.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
            <Store className="h-10 w-10 text-slate-400 mx-auto mb-2" />
            <p className="text-slate-600 font-medium">
              No local shops matched "{searchQuery}"
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Try searching a broader item name or switching areas.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredShops.map((shop) => (
              <ShopCard
                key={shop.id}
                shop={shop}
                isMapOpen={openMapId === shop.id}
                onToggleMap={() =>
                  setOpenMapId(openMapId === shop.id ? null : shop.id)
                }
              />
            ))}
          </div>
        )}
      </main>
      <SuggestShopModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        <AdminModal
  isOpen={isAdminOpen}
  onClose={() => setIsAdminOpen(false)}
  onShopApproved={() => window.location.reload()}
/>
    </div>
  );
}
