import React, { useEffect, useState } from 'react'
import { updateProduct } from '../services/productService'

export default function EditProductModal({ open, product, onClose, onUpdated }){
  const [name, setName] = useState('')
  const [barcode, setBarcode] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(()=>{
    if(product){
      setName(product.prd_product_name || product.name || '')
      setBarcode(product.prd_barcode || '')
      setPrice(product.prd_unit_price || '')
      setStock(product.prd_stock_qty || '')
    }
  },[product])

  if(!open) return null

  async function handleSubmit(e){
    e.preventDefault()
    setLoading(true)
    try{
      const payload = {
        prd_product_name: name,
        prd_barcode: barcode,
        prd_unit_price: price,
        prd_stock_qty: stock,
        prd_product_id: product.prd_product_id || product.id || product.prd_id
      }
      // Send update as POST (backend expects POST). Image updates are not supported here.
      await updateProduct(payload)
      onUpdated && onUpdated(payload)
      onClose && onClose()
    }catch(err){
      alert('Update failed: ' + err.message)
    }finally{ setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <form onSubmit={handleSubmit} className="relative bg-white rounded-lg shadow-lg p-6 w-full max-w-lg z-10">
        <h3 className="text-lg font-semibold mb-4">Edit Product</h3>
        <div className="grid grid-cols-1 gap-3">
          <input required value={name} onChange={e=>setName(e.target.value)} placeholder="Product name" className="border rounded px-3 py-2" />
          <input required value={barcode} onChange={e=>setBarcode(e.target.value)} placeholder="Barcode" className="border rounded px-3 py-2" />
          <div className="flex gap-2">
            <input required value={price} onChange={e=>setPrice(e.target.value)} placeholder="Unit price" className="border rounded px-3 py-2 flex-1" />
            <input required value={stock} onChange={e=>setStock(e.target.value)} placeholder="Stock qty" className="border rounded px-3 py-2 w-32" />
          </div>
          {/* Image replacement removed - backend does not support image updates via this endpoint */}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-1 border rounded">Cancel</button>
          <button type="submit" disabled={loading} className="px-4 py-1 bg-green-600 text-white rounded">{loading ? 'Updating...' : 'Update'}</button>
        </div>
      </form>
    </div>
  )
}
