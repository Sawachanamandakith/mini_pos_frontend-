// import React, { useState } from 'react'
// import { addProductWithImage } from '../services/productService'

// export default function AddProductModal({ open, onClose, onAdded }){
//   const [name, setName] = useState('')
//   const [barcode, setBarcode] = useState('')
//   const [price, setPrice] = useState('')
//   const [stock, setStock] = useState('')
//   const [file, setFile] = useState(null)
//   const [loading, setLoading] = useState(false)

//   if(!open) return null

//   async function handleSubmit(e){
//     e.preventDefault()
//     setLoading(true)
//     try{
//       const payload = {
//         prd_product_name: name,
//         prd_barcode: barcode,
//         prd_unit_price: price,
//         prd_stock_qty: stock
//       }
//       const res = await addProductWithImage(payload, file)
//       // success
//       onAdded && onAdded(res)
//       // reset
//       setName(''); setBarcode(''); setPrice(''); setStock(''); setFile(null)
//       onClose && onClose()
//     }catch(err){
//       alert('Add product failed: ' + err.message)
//     }finally{ setLoading(false) }
//   }

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center">
//       <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
//       <form onSubmit={handleSubmit} className="relative bg-white rounded-lg shadow-lg p-6 w-full max-w-lg z-10">
//         <h3 className="text-lg font-semibold mb-4">Add Product</h3>
//         <div className="grid grid-cols-1 gap-3">
//           <input required value={name} onChange={e=>setName(e.target.value)} placeholder="Product name" className="border rounded px-3 py-2" />
//           <input required value={barcode} onChange={e=>setBarcode(e.target.value)} placeholder="Barcode" className="border rounded px-3 py-2" />
//           <div className="flex gap-2">
//             <input required value={price} onChange={e=>setPrice(e.target.value)} placeholder="Unit price" className="border rounded px-3 py-2 flex-1" />
//             <input required value={stock} onChange={e=>setStock(e.target.value)} placeholder="Stock qty" className="border rounded px-3 py-2 w-32" />
//           </div>
//           <div>
//             <label className="text-sm text-slate-600">Image</label>
//             <input type="file" accept="image/*" onChange={e=>setFile(e.target.files && e.target.files[0])} className="block mt-1" />
//           </div>
//         </div>
//         <div className="mt-4 flex justify-end gap-2">
//           <button type="button" onClick={onClose} className="px-3 py-1 border rounded">Cancel</button>
//           <button type="submit" disabled={loading} className="px-4 py-1 bg-blue-600 text-white rounded">{loading ? 'Saving...' : 'Add Product'}</button>
//         </div>
//       </form>
//     </div>
//   )
// }
import React, { useState, useRef } from 'react'
import { addProductWithImage } from '../services/productService'
import { X, Upload, Image as ImageIcon, DollarSign, Package, Barcode } from 'lucide-react'

export default function AddProductModal({ open, onClose, onAdded }) {
  const [name, setName] = useState('')
  const [barcode, setBarcode] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [file, setFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [unitType, setUnitType] = useState('kg')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const fileInputRef = useRef(null)

  if (!open) return null

  const validateForm = () => {
    const newErrors = {}
    if (!name.trim()) newErrors.name = 'Product name is required'
    if (!barcode.trim()) newErrors.barcode = 'Barcode is required'
    if (!price) newErrors.price = 'Price is required'
    if (price && isNaN(price)) newErrors.price = 'Price must be a number'
    if (price && parseFloat(price) < 0) newErrors.price = 'Price cannot be negative'
    if (!stock) newErrors.stock = 'Stock quantity is required'
    if (stock && isNaN(stock)) newErrors.stock = 'Stock must be a number'
    if (stock && parseInt(stock) < 0) newErrors.stock = 'Stock cannot be negative'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleImageChange = (e) => {
    const selectedFile = e.target.files && e.target.files[0]
    if (selectedFile) {
      // Check file size (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB')
        return
      }
      
      // Check file type
      if (!selectedFile.type.startsWith('image/')) {
        alert('Please select an image file')
        return
      }

      setFile(selectedFile)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(selectedFile)
    }
  }

  const removeImage = () => {
    setFile(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)
    try {
      const payload = {
        prd_product_name: name.trim(),
        prd_barcode: barcode.trim(),
        prd_unit_type: unitType,
        prd_unit_price: parseFloat(price).toFixed(2),
        prd_stock_qty: parseInt(stock)
      }
      
      const res = await addProductWithImage(payload, file)
      
      // Success
      onAdded && onAdded(res)
      
      // Reset form
      setName('')
      setBarcode('')
      setPrice('')
      setStock('')
      setFile(null)
      setImagePreview(null)
      setErrors({})
      
      onClose && onClose()
    } catch (err) {
      alert('Add product failed: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <form 
        onSubmit={handleSubmit} 
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl z-10 overflow-hidden animate-slideUp"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white">Add New Product</h3>
            <p className="text-blue-100 text-sm mt-1">Fill in the details below</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column - Image Upload */}
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Image
              </label>
              
              {/* Image Preview */}
              <div className="relative group">
                {imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden border-2 border-gray-200">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-full h-48 object-cover"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="p-3 bg-blue-100 rounded-full group-hover:bg-blue-200 transition-colors">
                        <Upload className="w-6 h-6 text-blue-600" />
                      </div>
                      <p className="text-sm text-gray-600">
                        <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>
            </div>

            {/* Right Column - Form Fields */}
            <div className="space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Wireless Headphones"
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                      errors.name 
                        ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                        : 'border-gray-200 focus:ring-blue-500/20 focus:border-blue-500'
                    }`}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              {/* Barcode */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Barcode <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    required
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="e.g., 123456789"
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                      errors.barcode 
                        ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                        : 'border-gray-200 focus:ring-blue-500/20 focus:border-blue-500'
                    }`}
                  />
                </div>
                {errors.barcode && (
                  <p className="mt-1 text-xs text-red-600">{errors.barcode}</p>
                )}
              </div>

                {/* Unit Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit Type
                  </label>
                  <div className="relative">
                    <select
                      value={unitType}
                      onChange={(e) => setUnitType(e.target.value)}
                      className="w-full pl-3 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all border-gray-200 focus:ring-blue-500/20 focus:border-blue-500"
                    >
                      <option value="kg">kg</option>
                      <option value="pcs">pcs</option>
                
                      <option value="unit">unit</option>
                    </select>
                  </div>
                </div>

              {/* Price and Stock */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (Rs) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      required
                      type="number"
                      step="0.01"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="0.00"
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                        errors.price 
                          ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                          : 'border-gray-200 focus:ring-blue-500/20 focus:border-blue-500'
                      }`}
                    />
                  </div>
                  {errors.price && (
                    <p className="mt-1 text-xs text-red-600">{errors.price}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stock <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      required
                      type="number"
                      min="0"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      placeholder="0"
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                        errors.stock 
                          ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                          : 'border-gray-200 focus:ring-blue-500/20 focus:border-blue-500'
                      }`}
                    />
                  </div>
                  {errors.stock && (
                    <p className="mt-1 text-xs text-red-600">{errors.stock}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500/20"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none min-w-[120px] flex items-center justify-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              'Add Product'
            )}
          </button>
        </div>
      </form>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-slideUp {
          animation: slideUp 0.4s ease-out;
        }
      `}</style>
    </div>
  )
}