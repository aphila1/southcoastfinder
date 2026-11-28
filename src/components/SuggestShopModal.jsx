import { useState } from "react";
import { supabase } from "../lib/supabase";
import { X, CheckCircle2, Store } from "lucide-react";

const CATEGORIES = [
  "Hardware & DIY",
  "Surf & Outdoor",
  "Specialty Food & Baking",
  "Auto & Marine",
  "Electronics & Repairs",
];
const AREAS = ["Shelly Beach", "Uvongo", "Manaba", "Margate", "Ramsgate"];

export default function SuggestShopModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    category: "Hardware & DIY",
    area: "Shelly Beach",
    address: "",
    whatsapp: "",
    description: "",
    items: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    const itemsArray = formData.items
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item !== "");

    let cleanPhone = formData.whatsapp.replace(/\D/g, "");
    if (cleanPhone.startsWith("0")) {
      cleanPhone = "27" + cleanPhone.slice(1);
    }

    const { error } = await supabase.from("shops").insert([
      {
        name: formData.name.trim(),
        category: formData.category,
        area: formData.area,
        address: formData.address.trim(),
        whatsapp: cleanPhone || null,
        description: formData.description.trim(),
        items_stocked: itemsArray,
        is_approved: false,
      },
    ]);

    setSubmitting(false);

    if (error) {
      console.error("Supabase insert error:", error);
      setErrorMsg(error.message || "Could not submit right now.");
    } else {
      setSubmitted(true);
    }
  }

  function handleResetAndClose() {
    setSubmitted(false);
    setErrorMsg("");
    setFormData({
      name: "",
      category: "Hardware & DIY",
      area: "Shelly Beach",
      address: "",
      whatsapp: "",
      description: "",
      items: "",
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl relative my-8">
        <button
          type="button"
          onClick={handleResetAndClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="text-center py-6">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-slate-900">
              Dankie! Shop Submitted
            </h3>
            <p className="text-sm text-slate-600 mt-2 max-w-sm mx-auto">
              Your suggestion has been sent for quick verification and will
              appear on the South Coast Finder shortly.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-6 px-6 py-2.5 bg-teal-700 text-white font-medium rounded-lg hover:bg-teal-800 cursor-pointer"
            >
              Back to Directory
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-teal-700 mb-1">
              <Store className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Community Directory
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Suggest a Local Shop
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Know a great independent spot between Shelly Beach and Ramsgate?
              Add it below.
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
              <div>
                <label
                  htmlFor="shop-name"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Shop Name *
                </label>
                <input
                  id="shop-name"
                  name="name"
                  required
                  type="text"
                  placeholder="e.g. Margate Bolt & Nut"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="shop-area"
                    className="block font-medium text-slate-700 mb-1"
                  >
                    Area *
                  </label>
                  <select
                    id="shop-area"
                    name="area"
                    value={formData.area}
                    onChange={(e) =>
                      setFormData({ ...formData, area: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="shop-category"
                    className="block font-medium text-slate-700 mb-1"
                  >
                    Category *
                  </label>
                  <select
                    id="shop-category"
                    name="category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="shop-address"
                    className="block font-medium text-slate-700 mb-1"
                  >
                    Street / Landmark
                  </label>
                  <input
                    id="shop-address"
                    name="address"
                    type="text"
                    placeholder="e.g. Marine Drive"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="shop-whatsapp"
                    className="block font-medium text-slate-700 mb-1"
                  >
                    WhatsApp Number
                  </label>
                  <input
                    id="shop-whatsapp"
                    name="whatsapp"
                    type="tel"
                    placeholder="e.g. 082 123 4567"
                    value={formData.whatsapp}
                    onChange={(e) =>
                      setFormData({ ...formData, whatsapp: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="shop-items"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Hard-to-Find Items Stocked *{" "}
                  <span className="text-slate-400 font-normal">
                    (comma separated)
                  </span>
                </label>
                <input
                  id="shop-items"
                  name="items"
                  required
                  type="text"
                  placeholder="e.g. stainless screws, brass fittings, drill bits"
                  value={formData.items}
                  onChange={(e) =>
                    setFormData({ ...formData, items: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label
                  htmlFor="shop-description"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Short Description *
                </label>
                <textarea
                  id="shop-description"
                  name="description"
                  required
                  rows={2}
                  placeholder="What makes this shop worth visiting?"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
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
                  {submitting ? "Submitting..." : "Submit Shop"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
