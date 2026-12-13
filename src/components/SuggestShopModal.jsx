import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { X, CheckCircle2, Store, Mail, KeyRound } from 'lucide-react'

const CATEGORIES = [
  'Hardware & DIY',
  'Surf & Outdoor',
  'Specialty Food & Baking',
  'Auto & Marine',
  'Electrical Supplies',
  'Internet Cafe & Repairs'
]
const AREAS = ['Shelly Beach', 'Uvongo', 'Manaba', 'Margate', 'Ramsgate']

export default function SuggestShopModal({ isOpen, onClose }) {
  const [userEmail, setUserEmail] = useState(null)
  const [authStep, setAuthStep] = useState('email') // 'email' | 'otp'
  const [emailInput, setEmailInput] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [photoFiles, setPhotoFiles] = useState([])

  const [formData, setFormData] = useState({
    name: '',
    category: 'Hardware & DIY',
    area: 'Shelly Beach',
    address: '',
    whatsapp: '',
    description: '',
    items: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!isOpen) return
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data?.user?.email || null)
    })
  }, [isOpen])

  if (!isOpen) return null

  async function handleSendOtp(e) {
    e.preventDefault()
    setAuthLoading(true)
    setErrorMsg('')

    const { error } = await supabase.auth.signInWithOtp({
      email: emailInput.trim(),
      options: { shouldCreateUser: true }
    })

    setAuthLoading(false)
    if (error) {
      setErrorMsg(error.message)
    } else {
      setAuthStep('otp')
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault()
    setAuthLoading(true)
    setErrorMsg('')

    const { data, error } = await supabase.auth.verifyOtp({
      email: emailInput.trim(),
      token: otpInput.trim(),
      type: 'email'
    })

    setAuthLoading(false)
    if (error) {
      setErrorMsg('Invalid or expired code. Please check your email and try again.')
    } else {
      setUserEmail(data?.user?.email || emailInput.trim())
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setErrorMsg('')

    const itemsArray = (formData.items || '')
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item !== '')

    let cleanPhone = (formData.whatsapp || '').replace(/\D/g, '')
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '27' + cleanPhone.slice(1)
    }

    const uploadedUrls = []

    for (const file of photoFiles) {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('shop-photos')
        .upload(fileName, file, { cacheControl: '3600', upsert: false })

      if (uploadError) {
        setSubmitting(false)
        setErrorMsg('Photo upload failed: ' + uploadError.message)
        return
      }

      const { data: publicUrlData } = supabase.storage
        .from('shop-photos')
        .getPublicUrl(fileName)

      uploadedUrls.push(publicUrlData.publicUrl)
    }

    const { error } = await supabase.rpc('submit_shop', {
      p_name: (formData.name || '').trim(),
      p_category: formData.category || 'Hardware & DIY',
      p_area: formData.area || 'Shelly Beach',
      p_address: (formData.address || '').trim(),
      p_whatsapp: cleanPhone || null,
      p_description: (formData.description || '').trim(),
      p_items_stocked: itemsArray,
      p_image_url: uploadedUrls[0] || null,
      p_website: (formData.website || '').trim() || null,
      p_images: uploadedUrls
    })

    setSubmitting(false)

    if (error) {
      setErrorMsg(error.message || 'Could not submit right now.')
    } else {
      setSubmitted(true)
    }
  }

  function handleResetAndClose() {
    setSubmitted(false)
    setErrorMsg('')
    setAuthStep('email')
    setOtpInput('')
    setFormData({
      name: '',
      category: 'Hardware & DIY',
      area: 'Shelly Beach',
      address: '',
      whatsapp: '',
      description: '',
      items: ''
    })
    onClose()
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-black rounded-2xl max-w-lg w-full p-6 shadow-xl relative my-8">
        <button
          type="button"
          onClick={handleResetAndClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {/* STEP 1: Verify Email via 6-Digit OTP */}
        {!userEmail ? (
          <div>
            <div className="w-10 h-10 bg-teal-50 text-teal-700 rounded-full flex items-center justify-center mb-3">
              {authStep === 'email' ? <Mail className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
            </div>

            {authStep === 'email' ? (
              <>
                <h2 className="text-xl font-bold text-slate-900">Quick Email Check</h2>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  To prevent spam listings, enter your email and we’ll send a 6-digit code—no password needed.
                </p>
                <form onSubmit={handleSendOtp} className="space-y-3 text-sm">
                  <input
                    required
                    type="email"
                    placeholder="you@example.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 bg-teal-700 text-white rounded-lg font-medium hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
                  >
                    {authLoading ? 'Sending code...' : 'Send 6-Digit Code'}
                  </button>
                </form>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-slate-900">Enter Your 6-Digit Code</h2>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  We sent a code to <span className="font-semibold text-slate-700">{emailInput}</span>.
                </p>
                <form onSubmit={handleVerifyOtp} className="space-y-3 text-sm">
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-center tracking-widest text-lg font-bold focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 bg-teal-700 text-white rounded-lg font-medium hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
                  >
                    {authLoading ? 'Verifying...' : 'Verify & Continue'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthStep('email'); setErrorMsg('') }}
                    className="w-full text-xs text-slate-500 hover:underline cursor-pointer"
                  >
                    Use a different email
                  </button>
                </form>
              </>
            )}
          </div>
        ) : submitted ? (
          /* STEP 3: Confirmation Screen */
          <div className="text-center py-6">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-slate-900">Dankie! Shop Submitted</h3>
            <p className="text-sm text-slate-600 mt-2 max-w-sm mx-auto">
              Your suggestion has been sent for quick verification and will appear on the South Coast Finder shortly.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-6 px-6 py-2.5 bg-teal-700 text-white font-medium rounded-lg hover:bg-teal-800 cursor-pointer"
            >
              Back to Directory
            </button>
          </div>
        ) : (/* STEP 2: Shop Submission Form */
          <>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2 text-teal-700">
                <Store className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Suggest a Local Shop</span>
              </div>
              <span className="text-[11px] text-slate-400 truncate max-w-[180px]">
                Verified: {userEmail}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Know a great independent spot between Shelly Beach and Ramsgate? Add it below.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
              <div>
                <label htmlFor="shop-name" className="block font-medium text-slate-700 mb-1">Shop Name *</label>
                <input
                  id="shop-name"
                  required
                  type="text"
                  placeholder="e.g. Margate Bolt & Nut"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="shop-area" className="block font-medium text-slate-700 mb-1">Area *</label>
                  <select
                    id="shop-area"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-black focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {AREAS.map((area) => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="shop-category" className="block font-medium text-slate-700 mb-1">Category *</label>
                  <select
                    id="shop-category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-black focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="shop-address" className="block font-medium text-slate-700 mb-1">Street / Landmark</label>
                  <input
                    id="shop-address"
                    type="text"
                    placeholder="e.g. Marine Drive"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="shop-whatsapp" className="block font-medium text-slate-700 mb-1">WhatsApp Number</label>
                  <input
                    id="shop-whatsapp"
                    type="tel"
                    placeholder="e.g. 082 123 4567"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
  <label htmlFor="shop-website" className="block font-medium text-slate-700 mb-1">
    Website or Facebook Page <span className="text-slate-400 font-normal">(optional)</span>
  </label>
  <input
    id="shop-website"
    type="text"
    placeholder="e.g. www.hibiscushardware.co.za"
    value={formData.website}
    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
  />
</div>
              </div>

              <div>
                <label htmlFor="shop-items" className="block font-medium text-slate-700 mb-1">
                  Special stocked items * <span className="text-slate-400 font-normal">(comma separated)</span>
                </label>
                <input
                  id="shop-items"
                  required
                  type="text"
                  placeholder="e.g. stainless screws, brass fittings, drill bits"
                  value={formData.items}
                  onChange={(e) => setFormData({ ...formData, items: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label htmlFor="shop-description" className="block font-medium text-slate-700 mb-1">Short Description *</label>
                <textarea
                  id="shop-description"
                  required
                  rows={2}
                  placeholder="What makes this shop worth visiting?"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
  <label htmlFor="shop-photo" className="block font-medium text-slate-700 mb-1">
    Storefront Photo <span className="text-slate-400 font-normal">(optional)</span>
  </label>
  <input
  id="shop-photo"
  type="file"
  accept="image/*"
  multiple
  onChange={(e) => setPhotoFiles(Array.from(e.target.files || []).slice(0, 5))}
  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
/>
{photoFiles.length > 0 && (
  <p className="text-[11px] text-teal-700 mt-1 font-medium">
    {photoFiles.length} photo{photoFiles.length === 1 ? '' : 's'} selected (up to 5)
  </p>
)}
</div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-teal-700 text-white rounded-lg font-medium hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Shop'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}