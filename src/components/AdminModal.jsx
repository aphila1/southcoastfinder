import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { X, Check, Trash2, MapPin, Tag, ShieldCheck } from 'lucide-react'

export default function AdminModal({ isOpen, onClose, onShopApproved }) {
  const [pendingShops, setPendingShops] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isOpen) return
    async function loadPending() {
      setLoading(true)
      const { data, error } = await supabase.rpc('get_pending_shops')
      if (!error) setPendingShops(data || [])
      setLoading(false)
    }
    loadPending()
  }, [isOpen])

  if (!isOpen) return null

  async function handleApprove(shopId) {
    const { error } = await supabase.rpc('approve_shop', { p_shop_id: shopId })
    if (!error) {
      setPendingShops((prev) => prev.filter((s) => s.id !== shopId))
      onShopApproved() // Refresh public directory immediately
    }
  }

  async function handleDelete(shopId) {
    const { error } = await supabase.rpc('delete_shop', { p_shop_id: shopId })
    if (!error) {
      setPendingShops((prev) => prev.filter((s) => s.id !== shopId))
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-2xl max-w-xl w-full p-6 shadow-xl relative my-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
          aria-label="Close admin panel"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-amber-600 mb-1">
          <ShieldCheck className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Admin Moderation</span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">Pending Submissions</h2>
        <p className="text-xs text-slate-500 mb-4">
          Review community suggestions before they go live on the South Coast Finder.
        </p>

        {loading ? (
          <p className="text-center text-slate-500 py-8 text-sm">Checking queue...</p>
        ) : pendingShops.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            All caught up! No pending shops waiting for approval.
          </div>
        ) : (
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            {pendingShops.map((shop) => (
              <div key={shop.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/60">
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs font-semibold uppercase text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                    {shop.category}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {shop.area}
                  </span>
                </div>

                {shop.image_url && (
  <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 h-36 bg-slate-100">
    <img
      src={shop.image_url}
      alt={shop.name}
      className="w-full h-full object-cover"
    />
  </div>
)}

                <h3 className="text-base font-bold text-slate-900 mt-2">{shop.name}</h3>
                <p className="text-xs text-slate-600 mt-1">{shop.description}</p>

                {shop.submitted_by && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Submitted by: {shop.submitted_by}
                  </p>
                )}

                {shop.items_stocked?.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1 items-center">
                    <Tag className="h-3 w-3 text-slate-400" />
                    {shop.items_stocked.map((item, idx) => (
                      <span key={idx} className="text-[11px] bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded">
                        {item}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3.5 pt-3 border-t border-slate-200 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleApprove(shop.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Check className="h-4 w-4" /> Approve & Go Live
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(shop.id)}
                    className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}