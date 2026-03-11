import React, { useState, useEffect, useRef } from 'react'
import { getProductByBarcode } from '../services/productService'
import { BASE } from '../services/api'
import { formatLkr } from '../services/currency'

export default function BarcodeScanner({ onAdd }){
  const [value, setValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [qty, setQty] = useState(1)
  const [product, setProduct] = useState(null)
  const [error, setError] = useState(null)
  const [imageVisible, setImageVisible] = useState(true)
  const timer = useRef(null)

  useEffect(() => {
    // reset image visibility when product changes
    setImageVisible(true)
  }, [product])

  const increment = () => setQty(q => Math.max(1, q + 1))
  const decrement = () => setQty(q => Math.max(1, q - 1))

  useEffect(()=>{
    // debounce lookup when barcode value changes
    setError(null)
    setProduct(null)
    if(timer.current) clearTimeout(timer.current)
    if(!value || value.trim().length < 2) return
    timer.current = setTimeout(async ()=>{
      setLoading(true)
      try{
        const prod = await getProductByBarcode(value.trim())
        if(!prod) {
          setError('Product not found')
          setProduct(null)
        } else {
          setProduct(prod)
          setQty(1)
        }
      }catch(e){
        setError('Lookup failed')
        setProduct(null)
        console.error('Barcode lookup error', e)
      }finally{setLoading(false)}
    }, 300)

    return ()=>{ if(timer.current) clearTimeout(timer.current) }
  }, [value])

  async function handleAdd(){
    if(!product) return alert('No product selected')
    try{
      const qtyToAdd = Number(qty) || 1
      const p = {
        prd_product_id: product.prd_product_id || product.id || product.prd_id,
        prd_product_name: product.prd_product_name || product.productName || product.name,
        prd_barcode: product.prd_barcode,
        prd_unit_price: Number(product.prd_unit_price) || Number(product.unitPrice) || 0,
        prd_stock_qty: Number(product.prd_stock_qty) || Number(product.prdStockQty) || 0,
        qty: qtyToAdd,
        IMAGEURL: product.IMAGEURL || product.imageUrl || product.image
      }
      onAdd && onAdd(p)
      setValue('')
      setProduct(null)
      setQty(1)
    }catch(err){
      console.error('Add failed', err)
      alert('Unable to add product: '+(err.message||err))
    }
  }

  return (
    <div className="card">
      <div className="flex gap-2 items-start">
        <input value={value} onChange={e=>setValue(e.target.value)} placeholder="Scan or type barcode" className="flex-1 border rounded px-3 py-2" />
        <div className="w-36 text-right">
          <div className="flex items-center gap-1 justify-end">
            <button type="button" onClick={decrement} className="px-3 py-1 border rounded">-</button>
            <input type="number" min="1" value={qty} onChange={e=>setQty(Number(e.target.value)||1)} className="w-16 text-center border rounded px-2 py-1" />
            <button type="button" onClick={increment} className="px-3 py-1 border rounded">+</button>
          </div>
          <button onClick={handleAdd} disabled={!product || loading} className="mt-2 w-full bg-blue-600 text-white px-4 py-1 rounded">Add</button>
        </div>
      </div>

      <div className="mt-3">
        {loading && <div className="text-sm text-gray-500">Looking up product…</div>}
        {error && <div className="text-sm text-red-600">{error}</div>}

        {product && (
          (() => {
            const raw = product.IMAGEURL || product.imageUrl || product.image || ''
            let imageSrc = raw
            if (raw && !raw.startsWith('http') && !raw.startsWith('data:') && !raw.startsWith('blob:')) {
              // ensure absolute URL using API base
              imageSrc = raw.startsWith('/') ? `${BASE}${raw}` : `${BASE}/${raw}`
            }

            const name = product.prd_product_name || product.productName || product.name || ''
            const getInitials = (s) => {
              if (!s) return '⁂'
              return s.split(' ').slice(0,2).map(x => x[0]?.toUpperCase() || '').join('')
            }
            return (
              <div className="mt-3 p-3 border rounded bg-white shadow-sm flex gap-4 items-start">
                <div className="w-24 h-24 flex-shrink-0 rounded-md overflow-hidden flex items-center justify-center">
                  {imageSrc && imageVisible ? (
                    <img src={imageSrc} alt="product" className="w-full h-full object-contain" onError={(e)=>{ setImageVisible(false); e.currentTarget.onerror=null; }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500 to-indigo-700 text-white font-semibold text-lg">
                      {getInitials(name)}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div>
                      <div className="font-semibold text-gray-900 text-lg">{product.prd_product_name || product.productName || product.name || product.prd_barcode}</div>
                      <div className="text-sm text-gray-500 mt-1">Barcode: {product.prd_barcode}</div>
                      <div className="text-sm text-gray-600 mt-2">Available: <span className="font-medium">{product.prd_stock_qty ?? product.prdStockQty ?? '—'}</span></div>
                    </div>

                    <div className="flex-shrink-0 text-right">
                      <div className="text-sm text-gray-500">Price</div>
                      <div className="text-lg font-bold text-indigo-600">{formatLkr(Number(product.prd_unit_price || product.unitPrice || 0))}</div>
                      <div className="mt-3">
                        <button onClick={handleAdd} disabled={!product} className="px-4 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700">Add to cart</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })()
        )}
      </div>

      {/* <div className="text-xs text-slate-500 mt-2">Tip: barcode lookup uses Product/GetProductById?prd_barcode=</div> */}
    </div>
  )
}
