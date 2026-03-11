import React, { useState, useEffect, useRef } from 'react'
import { X, Package, DollarSign, Barcode, Plus, Minus } from 'lucide-react'
import { usdToFormattedLkr } from '../services/currency'
import { getAllProducts } from '../services/productService'

export default function ManualAddModal({ open, onClose, onAdd, inline = false }) {
  const [name, setName] = useState('')
  const [barcode, setBarcode] = useState('')
  const [price, setPrice] = useState('')
  const [qty, setQty] = useState(1)
  const [mode, setMode] = useState('unit') // 'unit' or 'weight'
  const [grams, setGrams] = useState(100)
  const [productId, setProductId] = useState(null)
  const [productStock, setProductStock] = useState('')
  const [errors, setErrors] = useState({})
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const wrapperRef = useRef(null)

  if (!open) return null

  const validateForm = () => {
    const newErrors = {}
    if (!name.trim()) newErrors.name = 'Product name is required'
    if (!barcode.trim()) newErrors.barcode = 'Barcode is required'
    if (!price) newErrors.price = 'Price is required'
    if (price && isNaN(price)) newErrors.price = 'Price must be a number'
    if (price && parseFloat(price) <= 0) newErrors.price = 'Price must be greater than 0'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validateForm()) return

    const item = {
      prd_product_name: name.trim(),
      prd_barcode: barcode.trim(),
      prd_product_id: productId || ('manual_' + Date.now()),
      isManual: true
    }

    if (mode === 'unit') {
      item.prd_unit_price = parseFloat(price) || 0
      item.qty = Number(qty) || 1
      item.prd_unit_type = 'unit'
    } else {
      // For weight mode, treat qty as kilograms (decimal) and unit price as per-kg price
      const perKg = parseFloat(price) || 0
      const weightKg = (Number(grams || 0) || 0) / 1000
      item.prd_unit_price = perKg
      item.qty = weightKg
      item.weightGrams = Number(grams || 0)
      item.pricePerKg = perKg
      item.prd_unit_type = 'kg'
    }

    // include stock info when available so caller can validate
    if (productStock !== '') item.prd_stock_qty = Number(productStock) || 0

    onAdd && onAdd(item)
    resetForm()
    onClose && onClose()
  }

  const resetForm = () => {
    setName('')
    setBarcode('')
    setPrice('')
    setQty(1)
    // default to 1000 grams (1 kg) for weight mode
    setGrams(1000)
    setProductId(null)
    setErrors({})
    setSuggestions([])
    setShowSuggestions(false)
    setMode('unit')
    setProductStock('')
  }

  const incIntervalRef = React.useRef(null)
  const decIntervalRef = React.useRef(null)

  const incrementQty = (step = 1) => setQty(prev => {
    const next = Number(prev || 0) + Number(step || 1)
    return next < 1 ? 1 : next
  })
  const decrementQty = (step = 1) => setQty(prev => {
    const next = Number(prev || 0) - Number(step || 1)
    return next < 1 ? 1 : next
  })

  const startAutoInc = (step = 1) => {
    clearInterval(incIntervalRef.current)
    incIntervalRef.current = setInterval(() => incrementQty(step), 120)
  }
  const stopAutoInc = () => {
    clearInterval(incIntervalRef.current)
    incIntervalRef.current = null
  }

  const startAutoDec = (step = 1) => {
    clearInterval(decIntervalRef.current)
    decIntervalRef.current = setInterval(() => decrementQty(step), 120)
  }
  const stopAutoDec = () => {
    clearInterval(decIntervalRef.current)
    decIntervalRef.current = null
  }

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoadingProducts(true)
      try {
        const res = await getAllProducts()
        if (!mounted) return
        const list = Array.isArray(res) ? res : (res.ResultSet || [])
        setProducts(list)
      } catch (e) {
        console.warn('Failed to load products for suggestions', e)
      } finally {
        setLoadingProducts(false)
      }
    }
    if (open) load()
    return () => { mounted = false }
  }, [open])

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (!name) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }
    const q = name.trim().toLowerCase()
    const matched = products.filter(p => (p.prd_product_name || '').toLowerCase().includes(q))
    setSuggestions(matched.slice(0, 6))
    setShowSuggestions(matched.length > 0)
  }, [name, products])

  return (
    <div className={inline ? 'w-full' : 'fixed inset-0 z-50 flex items-center justify-center p-4'}>
      {!inline && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => { resetForm(); onClose && onClose() }} />
      )}

      <div className={`${inline ? 'bg-white rounded-2xl shadow-md w-full' : 'relative bg-white rounded-2xl shadow-2xl w-full max-w-md'} overflow-hidden animate-slideUp`}>
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-xl"><Package className="w-5 h-5 text-white" /></div>
            <div>
              <h3 className="text-xl font-semibold text-white">Add Product Manually</h3>
              <p className="text-indigo-100 text-sm mt-1">Enter product details below</p>
            </div>
          </div>
          <button onClick={() => { resetForm(); onClose && onClose() }} className="text-white/80 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name <span className="text-red-500">*</span></label>
              <div ref={wrapperRef} className="relative">
                <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} onFocus={() => setShowSuggestions(suggestions.length > 0)} placeholder="e.g., T-Shirt, Notebook, etc." className={`w-full pl-10 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.name ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-200 focus:ring-indigo-500/20 focus:border-indigo-500'}`} />

                {showSuggestions && (
                  <div className="absolute z-50 left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-auto">
                    {loadingProducts && (<div className="p-3 text-sm text-gray-500">Loading...</div>)}
                        {!loadingProducts && suggestions.length === 0 && (<div className="p-3 text-sm text-gray-500">No matches</div>)}
                        {!loadingProducts && suggestions.map((p) => (
                          <button key={p.prd_product_id} type="button" onClick={() => {
                            setName(p.prd_product_name || '')
                            setBarcode(p.prd_barcode || '')
                            setPrice(p.prd_unit_price || '')
                            setProductId(p.prd_product_id || p.prd_product_id)
                            setProductStock(p.prd_stock_qty || '')
                            // if product is sold by weight, switch mode and default to 1000 grams (1 kg)
                            const unitType = (p.prd_unit_type || '').toString().toLowerCase()
                            if (unitType === 'kg' || unitType === 'g' || p.pricePerKg) {
                              setMode('weight')
                              setGrams(p.weightGrams || 1000)
                            } else {
                              setMode('unit')
                            }
                            setShowSuggestions(false)
                          }} className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-3">
                        <div className="flex-1"><div className="font-medium text-sm text-gray-800">{p.prd_product_name}</div><div className="text-xs text-gray-500">Barcode: {p.prd_barcode} • {usdToFormattedLkr(p.prd_unit_price)}</div></div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {errors.name && (<p className="mt-1 text-xs text-red-600">{errors.name}</p>)}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Barcode <span className="text-red-500">*</span></label>
              <div className="relative">
                <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="Enter barcode number" className={`w-full pl-10 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.barcode ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-200 focus:ring-indigo-500/20 focus:border-indigo-500'}`} />
              </div>
              {errors.barcode && (<p className="mt-1 text-xs text-red-600">{errors.barcode}</p>)}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price (Rs) <span className="text-red-500">*</span></label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="number" step="0.01" min="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" className={`w-full pl-10 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.price ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-200 focus:ring-indigo-500/20 focus:border-indigo-500'}`} />
              </div>
              <div className="flex items-center gap-3 mt-2">
                <label className="flex items-center gap-2"><input name="mode" type="radio" checked={mode==='unit'} onChange={()=>setMode('unit')} /> <span className="text-sm">Unit</span></label>
                <label className="flex items-center gap-2"><input name="mode" type="radio" checked={mode==='weight'} onChange={()=>setMode('weight')} /> <span className="text-sm">Weight (per kg)</span></label>
              </div>
              {errors.price && (<p className="mt-1 text-xs text-red-600">{errors.price}</p>)}
            </div>

            {mode === 'unit' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onMouseDown={(e) => startAutoDec(e.shiftKey ? 10 : 1)}
                    onMouseUp={() => stopAutoDec()}
                    onMouseLeave={() => stopAutoDec()}
                    onClick={(e) => decrementQty(e.shiftKey ? 10 : 1)}
                    className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600 hover:text-indigo-600"
                    aria-label="Decrease quantity"
                  ><Minus className="w-4 h-4" /></button>

                  <input
                    type="number"
                    min="1"
                    value={qty}
                    onChange={(e) => {
                      const v = Number(e.target.value)
                      setQty(isNaN(v) || v < 1 ? 1 : v)
                    }}
                    className="flex-1 text-center text-2xl font-semibold text-gray-800 px-2 py-1 border rounded-xl"
                  />

                  <button
                    type="button"
                    onMouseDown={(e) => startAutoInc(e.shiftKey ? 10 : 1)}
                    onMouseUp={() => stopAutoInc()}
                    onMouseLeave={() => stopAutoInc()}
                    onClick={(e) => incrementQty(e.shiftKey ? 10 : 1)}
                    className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600 hover:text-indigo-600"
                    aria-label="Increase quantity"
                  ><Plus className="w-4 h-4" /></button>
                </div>
                <div className="mt-2 text-xs text-gray-500">Tip: hold buttons for fast change, or hold Shift while clicking to change by 10</div>
              </div>
            )}

            {mode === 'weight' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Weight (grams)</label>
                <div className="flex items-center gap-3">
                  <input type="number" min="1" value={grams} onChange={(e) => setGrams(e.target.value)} className="w-36 px-3 py-2 border rounded-xl" />
                  <div className="text-sm text-gray-600">Price per kg: <span className="font-medium">{usdToFormattedLkr(parseFloat(price) || 0)}</span></div>
                </div>
              </div>
            )}

            {price && (
              <div className="bg-indigo-50 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total:</span>
                  <span className="text-xl font-bold text-indigo-600">{usdToFormattedLkr(
                    mode === 'unit' ? (parseFloat(price) || 0) * qty : (parseFloat(price) || 0) * (Number(grams || 0) / 1000)
                  )}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <button type="button" onClick={() => { resetForm(); onClose && onClose() }} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors font-medium">Cancel</button>
            <button type="submit" className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg shadow-indigo-500/30 hover:shadow-xl">Add to Cart</button>
          </div>
        </form>
      </div>

      <style jsx>{`\n        @keyframes slideUp {\n          from { opacity: 0; transform: translateY(20px); }\n          to { opacity: 1; transform: translateY(0); }\n        }\n        .animate-slideUp { animation: slideUp 0.3s ease-out; }\n      `}</style>
    </div>
  )
}
