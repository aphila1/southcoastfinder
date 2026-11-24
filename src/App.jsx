import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { Search, MapPin, Phone, Tag, Store } from 'lucide-react'

const CATEGORIES = ['All', 'Hardware & DIY', 'Surf & Outdoor', 'Specialty Food & Baking', 'Auto & Marine', 'Electronics & Repairs']
const AREAS = ['All Areas', 'Shelly Beach', 'Uvongo', 'Manaba', 'Margate', 'Ramsgate']

export default function App() {
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedArea, setSelectedArea] = useState('All Areas')

  useEffect(() => {
    fetchShops()
  }, [])

  async function fetchShops() {
    setLoading(true)
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .order('name', { ascending: true })

    if (error) console.error('Error fetching shops:', error)
    else setShops(data || [])
    setLoading(false)
  }

  // Client-side instant search across name, description, area, and stocked items
  const filteredShops = shops.filter((shop) => {
    const matchesCategory = selectedCategory === 'All' || shop.category === selectedCategory
    const matchesArea = selectedArea === 'All Areas' || shop.area === selectedArea
    
    const query = searchQuery.toLowerCase().trim()
    if (!query) return matchesCategory && matchesArea

    const inName = shop.name.toLowerCase().includes(query)
    const inDesc = shop.description?.toLowerCase().includes(query)
    const inItems = shop.items_stocked?.some((item) => item.toLowerCase().includes(query))

    return matchesCategory && matchesArea && (inName || inDesc || inItems)
  })

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header & Hero Search */}
      <header className="bg-teal-700 text-white py-12 px-4 shadow-md">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
            South Coast Local Finder
          </h1>
          <p className="text-teal-100 mb-6">
            Find hard-to-get items and independent shops from Shelly Beach to Margate.
          </p>

          {/* Search & Area Bar */}
          <div className="flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search an item or shop (e.g. surf wax, stainless bolts, cake boxes)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-300 shadow-sm"
              />
            </div>

            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="px-4 py-3 rounded-lg bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-teal-300 shadow-sm"
            >
              {AREAS.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                selectedCategory === category
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Results Grid */}
        {loading ? (
          <p className="text-center text-slate-500 py-12">Loading local shops...</p>
        ) : filteredShops.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
            <Store className="h-10 w-10 text-slate-400 mx-auto mb-2" />
            <p className="text-slate-600 font-medium">No local shops matched "{searchQuery}"</p>
            <p className="text-sm text-slate-400 mt-1">Try searching a broader item name or switching areas.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredShops.map((shop) => (
              <div key={shop.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded">
                      {shop.category}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {shop.area}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 mt-2">{shop.name}</h2>
                  <p className="text-sm text-slate-600 mt-1">{shop.description}</p>

                  {/* Stocked Items / Tags */}
                  {shop.items_stocked && shop.items_stocked.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-medium text-slate-400 mb-1.5 flex items-center gap-1">
                        <Tag className="h-3 w-3" /> Known to stock:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {shop.items_stocked.map((item, idx) => (
                          <span key={idx} className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-md">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Links */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                  <span className="text-slate-500 truncate">{shop.address}</span>
                  {shop.whatsapp && (
                    <a
                      href={`https://wa.me{shop.whatsapp}?text=${encodeURIComponent(`Hi ${shop.name}, I found you on the South Coast Local Finder! Do you have stock of...`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-emerald-600 hover:text-emerald-700 shrink-0 ml-2"
                    >
                      <Phone className="h-4 w-4" /> WhatsApp
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}