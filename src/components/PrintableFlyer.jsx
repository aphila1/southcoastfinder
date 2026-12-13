import { QRCodeSVG } from 'qrcode.react'
import { Printer, ArrowLeft, Search, MessageCircle, MapPin } from 'lucide-react'

export default function PrintableFlyer({ onExit }) {
  // Automatically grabs your live Netlify URL (or falls back if on localhost)
  const liveUrl =
    window.location.hostname === 'localhost'
      ? 'https://netlify.app'
      : window.location.origin

  return (
    <div className="min-h-screen bg-slate-200 py-8 px-4 print:bg-white print:p-0">
      {/* Top Toolbar (Hidden when printing) */}
      <div className="max-w-xl mx-auto mb-6 flex items-center justify-between print:hidden">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Directory
        </button>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
        >
          <Printer className="h-4 w-4" /> Print / Save as PDF
        </button>
      </div>

      {/* Printable Flyer Sheet (Sized cleanly for A5 / A4 counter display) */}
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-300 print:shadow-none print:border-2 print:border-teal-800 print:rounded-xl">
        {/* Header Banner */}
        <div className="bg-teal-800 text-white px-8 py-8 text-center print:bg-teal-800">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-200 mb-2">
            Shelly Beach • Uvongo • Margate • Ramsgate
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            South Coast Local Finder
          </h1>
          <p className="text-teal-100 text-sm mt-2 max-w-md mx-auto">
            Proudly listed here! Support independent KZN South Coast businesses.
          </p>
        </div>

        {/* QR Code Centerpiece */}
        <div className="p-8 text-center">
          <div className="inline-block p-5 bg-white border-4 border-teal-700 rounded-2xl shadow-xs">
            <QRCodeSVG
              value={liveUrl}
              size={200}
              bgColor="#ffffff"
              fgColor="#0f172a"
              level="H"
            />
          </div>

          <p className="mt-4 text-lg font-bold text-slate-900">
            Scan with your phone camera
          </p>
          <p className="text-xs font-mono text-teal-700 mt-1">{liveUrl}</p>

          {/* 3 Quick Benefits for Walk-In Customers */}
          <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 text-left">
            <div>
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mb-2">
                <Search className="h-4 w-4" />
              </div>
              <p className="text-xs font-bold text-slate-900">Find Local Stock</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Search hard-to-get items across independent local shops.
              </p>
            </div>

            <div>
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mb-2">
                <MessageCircle className="h-4 w-4" />
              </div>
              <p className="text-xs font-bold text-slate-900">Direct WhatsApp</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Message shops directly to check stock before driving.
              </p>
            </div>

            <div>
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mb-2">
                <MapPin className="h-4 w-4" />
              </div>
              <p className="text-xs font-bold text-slate-900">Local Specials</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Discover fresh arrivals and weekly South Coast deals.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 text-center">
          <p className="text-xs text-slate-600 font-medium">
            Know another great local shop? Tap <span className="font-bold text-teal-800">“Suggest a Shop”</span> on the site to add them for free!
          </p>
        </div>
      </div>
    </div>
  )
}