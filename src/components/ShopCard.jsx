import { useState } from 'react'
import { MapPin, Phone, Tag, Navigation, Map, MessageCircle, Globe, ChevronLeft, ChevronRight } from 'lucide-react'

function formatSAPhone(raw) {
  if (!raw) return ''
  const digits = raw.replace(/\D/g, '')
  const local = digits.startsWith('27') ? '0' + digits.slice(2) : digits
  if (local.length === 10) {
    return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
  }
  return local
}

export default function ShopCard({ shop, isMapOpen, onToggleMap }) {
  const [photoIndex, setPhotoIndex] = useState(0)

  // Support both new `images` array and legacy single `image_url`
  const photoList =
    shop.images && shop.images.length > 0
      ? shop.images
      : shop.image_url
        ? [shop.image_url]
        : []

  const cleanWhatsapp = shop.whatsapp
    ? shop.whatsapp.replace(/\D/g, '').replace(/^0/, '27')
    : ''

  const telHref = cleanWhatsapp ? `tel:+${cleanWhatsapp}` : ''
  const displayPhone = formatSAPhone(cleanWhatsapp)

  const websiteHref = shop.website
    ? shop.website.startsWith('http://') || shop.website.startsWith('https://')
      ? shop.website
      : `https://${shop.website}`
    : ''

  const mapQuery = encodeURIComponent(
    `${shop.name}, ${shop.address || ''}, ${shop.area}, KwaZulu-Natal, South Africa`
  )
  const embedMapUrl = `${atob('aHR0cHM6Ly9tYXBzLmdvb2dsZS5jb20vbWFwcw==')}?q=${mapQuery}&z=15&output=embed`
  const directionsUrl = `${atob('aHR0cHM6Ly93d3cuZ29vZ2xlLmNvbS9tYXBzL2Rpci8=')}?api=1&destination=${mapQuery}`

  const prevPhoto = () => {
    setPhotoIndex((prev) => (prev === 0 ? photoList.length - 1 : prev - 1))
  }

  const nextPhoto = () => {
    setPhotoIndex((prev) => (prev === photoList.length - 1 ? 0 : prev + 1))
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
      <div>
        {/* Multi-Photo Banner */}
        {photoList.length > 0 && (
          <div className="relative h-48 w-full bg-slate-100 overflow-hidden border-b border-slate-100 group">
            <img
              src={photoList[photoIndex]}
              alt={`${shop.name} photo ${photoIndex + 1}`}
              loading="lazy"
              className="w-full h-full object-cover"
            />

            {photoList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevPhoto}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-slate-900/60 hover:bg-slate-900/85 text-white p-1.5 rounded-full cursor-pointer transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={nextPhoto}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900/60 hover:bg-slate-900/85 text-white p-1.5 rounded-full cursor-pointer transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <span className="absolute bottom-2 right-2 bg-slate-900/70 text-white text-[11px] font-medium px-2 py-0.5 rounded-full">
                  {photoIndex + 1} / {photoList.length}
                </span>
              </>
            )}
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

          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="text-lg font-bold text-slate-900">{shop.name}</h2>

            {displayPhone && (
              <a
                href={telHref}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-teal-700"
              >
                <Phone className="h-3.5 w-3.5 text-teal-700" />
                {displayPhone}
              </a>
            )}
          </div>

          <p className="text-sm text-slate-600 mt-1.5">{shop.description}</p>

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
                referrerPolicy="no-referrer-when-downgrade"
                className="border-0"
                src={embedMapUrl}
              />
            </div>
          )}
        </div>
      </div>

      {/* Action Links */}
      <div className="p-5 pt-4 mt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={onToggleMap}
            className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700 font-medium cursor-pointer"
          >
            <Map className="h-4 w-4" /> {isMapOpen ? 'Hide Pin' : 'Pin'}
          </button>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700 font-medium"
          >
            <Navigation className="h-3.5 w-3.5" /> Directions
          </a>

          {websiteHref && (
            <a
              href={websiteHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700 font-medium"
            >
              <Globe className="h-3.5 w-3.5" /> Website
            </a>
          )}
        </div>

        {cleanWhatsapp && (
          <a
            href={[
              'https:/',
              '/wa.me/',
              cleanWhatsapp,
              '?text=',
              encodeURIComponent(`Hi ${shop.name}, I found you on the South Coast Local Finder! Do you have stock of...`)
            ].join('')}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 hover:text-emerald-700"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        )}
      </div>
    </div>
  )
}