import { MapPin, Phone, Tag, ExternalLink, Map } from 'lucide-react'

export default function ShopCard({ shop, isMapOpen, onToggleMap }) {
  const mapQuery = encodeURIComponent(
    `${shop.name}, ${shop.address || ''}, ${shop.area}, South Africa`
  )

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
      <div>
        {/* Storefront Photo (renders only if available) */}
        {shop.image_url && (
          <div className="h-44 w-full bg-slate-100 overflow-hidden border-b border-slate-100">
            <img
              src={shop.image_url}
              alt={shop.name}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-5 pb-0">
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

          {shop.items_stocked && shop.items_stocked.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-400 mb-1.5 flex items-center gap-1">
                <Tag className="h-3 w-3" /> Known to stock:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {shop.items_stocked.map((item, idx) => (
                  <span
                    key={idx}
                    className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-md"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {isMapOpen && (
            <div className="mt-4 rounded-lg overflow-hidden border border-slate-200">
              <iframe
                title={`Map for ${shop.name}`}
                width="100%"
                height="180"
                loading="lazy"
                className="border-0"
                src={`https://google.com{mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              />
            </div>
          )}
        </div>
      </div>

      {/* Action Links */}
      <div className="p-5 pt-4 mt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMap}
            className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700 font-medium cursor-pointer"
          >
            <Map className="h-4 w-4" /> {isMapOpen ? 'Hide Pin' : 'Pin'}
          </button>

          <a
            href={`https://google.com{mapQuery}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700 font-medium"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Directions
          </a>
        </div>

        {shop.whatsapp && (
          <a
            href={`https://wa.me{shop.whatsapp}?text=${encodeURIComponent(
              `Hi ${shop.name}, I found you on the South Coast Local Finder! Do you have stock of...`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-emerald-600 hover:text-emerald-700"
          >
            <Phone className="h-4 w-4" /> WhatsApp
          </a>
        )}
      </div>
    </div>
  )
}