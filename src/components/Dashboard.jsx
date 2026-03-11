// import React, { useState } from 'react'
// import BarcodeScanner from './BarcodeScanner'
// import Cart from './Cart'
// import ManualAddModal from './ManualAddModal'

// export default function Dashboard(){
//   const [items, setItems] = useState([])
//   const [showManual, setShowManual] = useState(false)

//   function addProduct(prod){
//     if(!prod) return
//     // unify product fields
//     const p = {
//       prd_product_id: prod.prd_product_id || prod.id || prod.prd_id,
//       prd_product_name: prod.prd_product_name || prod.name,
//       prd_barcode: prod.prd_barcode,
//       prd_unit_price: Number(prod.prd_unit_price) || 0,
//       qty: 1
//     }
//     // merge if same barcode
//     setItems(prev=>{
//       const idx = prev.findIndex(x=>x.prd_barcode===p.prd_barcode)
//       if(idx>=0){
//         const cp = [...prev]
//         cp[idx].qty += 1
//         return cp
//       }
//       return [p, ...prev]
//     })
//   }

//   function addManual(item){
//     setItems(prev=>{
//       // merge if same barcode
//       const idx = prev.findIndex(x=>x.prd_barcode && item.prd_barcode && x.prd_barcode===item.prd_barcode)
//       if(idx>=0){
//         const cp = [...prev]
//         cp[idx].qty += item.qty
//         return cp
//       }
//       return [item, ...prev]
//     })
//   }

//   function removeAt(i){
//     setItems(prev=> prev.filter((_,idx)=>idx!==i))
//   }

//   function clear(){ setItems([]) }

//   return (
//     <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//       <div className="lg:col-span-2 space-y-4">
//         <div className="flex items-center gap-3">
//           <BarcodeScanner onAdd={addProduct} />
//           <button onClick={()=>setShowManual(true)} className="bg-indigo-600 text-white px-4 py-2 rounded">Manual Add</button>
//         </div>
//         <div className="card">
//           <h3 className="font-bold mb-2">Scanned Items</h3>
//           {items.length===0 && <div className="text-sm text-slate-500">No items yet</div>}
//           <ul>
//             {items.map((it, i)=> (
//               <li key={i} className="flex justify-between py-2 border-b items-center">
//                 <div>
//                   <div className="font-medium">{it.prd_product_name}</div>
//                   <div className="text-xs text-slate-500">{it.prd_barcode}</div>
//                 </div>
//                 <div className="text-right">{it.qty} × {it.prd_unit_price}</div>
//               </li>
//             ))}
//           </ul>
//         </div>
//       </div>
//       <div>
//         <Cart items={items} onRemove={removeAt} onClear={clear} />
//       </div>
//       <ManualAddModal open={showManual} onClose={()=>setShowManual(false)} onAdd={addManual} />
//     </div>
//   )
// }
import React, { useState } from 'react'
import { Barcode, PlusCircle, ShoppingCart, Package, Search, X } from 'lucide-react'
import { usdToFormattedLkr } from '../services/currency'
import BarcodeScanner from './BarcodeScanner'
import Cart from './Cart'
import ManualAddModal from './ManualAddModal'

export default function Dashboard() {
  const [items, setItems] = useState([])
  const [showManual, setShowManual] = useState(false)
  const [activeTab, setActiveTab] = useState('barcode')
  const [searchTerm, setSearchTerm] = useState('')

  function addProduct(prod) {
    if (!prod) return
    const qtyToAdd = Number(prod.qty) || 1
    const p = {
      prd_product_id: prod.prd_product_id || prod.id || prod.prd_id,
      prd_product_name: prod.prd_product_name || prod.name,
      prd_barcode: prod.prd_barcode,
      prd_unit_price: Number(prod.prd_unit_price) || 0,
      qty: qtyToAdd,
      image: prod.IMAGEURL || prod.imageUrl
    }

    // validate against product stock if provided
    const available = Number(prod.prd_stock_qty) || 0

    setItems(prev => {
      const idx = prev.findIndex(x => x.prd_barcode === p.prd_barcode)
      const existingQty = idx >= 0 ? (Number(prev[idx].qty) || 0) : 0
      const remaining = available - existingQty
      if (available > 0 && qtyToAdd > remaining) {
        const name = p.prd_product_name || p.prd_barcode
        const canAdd = remaining > 0 ? remaining : 0
        alert(`Cannot add ${qtyToAdd} "${name}" — only ${canAdd} left in stock.`)
        return prev
      }

      if (idx >= 0) {
        const cp = [...prev]
        cp[idx].qty += qtyToAdd
        return cp
      }
      return [p, ...prev]
    })
  }

  function addManual(item) {
    try {
      // validate manual add against stock if provided on the item
      const qtyToAdd = Number(item.qty) || 1
      const available = Number(item.prd_stock_qty) || 0

      setItems(prev => {
        const idx = prev.findIndex(x => x.prd_barcode && item.prd_barcode && x.prd_barcode === item.prd_barcode)
        const existingQty = idx >= 0 ? (Number(prev[idx].qty) || 0) : 0
        const remaining = available - existingQty
        if (available > 0 && qtyToAdd > remaining) {
          const name = item.prd_product_name || item.prd_barcode
          const canAdd = remaining > 0 ? remaining : 0
          alert(`Cannot add ${qtyToAdd} "${name}" — only ${canAdd} left in stock.`)
          return prev
        }

        if (idx >= 0) {
          const cp = [...prev]
          cp[idx].qty += qtyToAdd
          return cp
        }
        return [item, ...prev]
      })
      console.log('Dashboard: added manual item', item)
    } catch (err) {
      console.error('Dashboard.addManual error', err)
    }
  }

  function removeAt(i) {
    setItems(prev => prev.filter((_, idx) => idx !== i))
  }

  function clear() { setItems([]) }

  const filteredItems = items.filter(item => 
    item.prd_product_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.prd_barcode?.includes(searchTerm)
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header stats were moved to the Products page per requirements */}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Scanner & Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Action Bar */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('barcode')}
                      className={`px-4 py-2 rounded-tl-lg rounded-bl-lg border-b-2 ${activeTab==='barcode' ? 'border-indigo-600 bg-indigo-50' : 'border-transparent'}`}
                    >
                      <div className="flex items-center gap-2"><Barcode className="w-4 h-4"/> Barcode</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('manual')}
                      className={`px-4 py-2 rounded-tr-lg rounded-br-lg border-b-2 ${activeTab==='manual' ? 'border-indigo-600 bg-indigo-50' : 'border-transparent'}`}
                    >
                      <div className="flex items-center gap-2"><PlusCircle className="w-4 h-4"/> Manual</div>
                    </button>
                  </div>

                  <div className="mt-4">
                    {activeTab === 'barcode' ? (
                      <BarcodeScanner onAdd={addProduct} />
                    ) : (
                      <div className="p-0">
                        <ManualAddModal open={true} inline={true} onClose={() => setActiveTab('barcode')} onAdd={addManual} />
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  {/* <button
                    type="button"
                    onClick={() => setActiveTab('manual')}
                    className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-xl font-medium hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg shadow-indigo-500/30 hover:shadow-xl flex items-center justify-center gap-2"
                  >
                    <PlusCircle className="w-5 h-5" />
                    Manual Add
                  </button> */}
                </div>
              </div>

              {/* Search Bar */}
              {items.length > 0 && (
                <div className="mt-4 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search in scanned items..."
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Scanned Items */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Package className="w-5 h-5 text-blue-600" />
                    Scanned Items
                  </h3>
                  <span className="bg-blue-100 text-blue-600 text-xs font-medium px-2 py-1 rounded-full">
                    {items.length} {items.length === 1 ? 'item' : 'items'}
                  </span>
                </div>
              </div>

              {items.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Barcode className="w-10 h-10 text-gray-400" />
                  </div>
                  <h4 className="text-gray-800 font-medium mb-2">No items scanned</h4>
                  <p className="text-sm text-gray-500">Scan a barcode or add items manually</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
                  {(searchTerm ? filteredItems : items).map((it, i) => (
                    <div key={i} className="p-4 hover:bg-gray-50 transition-colors group">
                      <div className="flex items-center gap-4">
                        {/* Product Image */}
                        <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          {it.image ? (
                            <img 
                              src={it.image} 
                              alt={it.prd_product_name}
                              className="w-full h-full object-cover"
                              onError={(e) => e.currentTarget.style.display = 'none'}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                        </div>

                        {/* Product Details */}
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium text-gray-800">{it.prd_product_name}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-600">
                                  {it.prd_barcode}
                                </span>
                                <span className="text-xs text-gray-400">•</span>
                                <span className="text-xs text-gray-600">Qty: {it.qty}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-gray-800">
                                {usdToFormattedLkr((it.prd_unit_price * it.qty))}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {usdToFormattedLkr(it.prd_unit_price)} each
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={() => removeAt(items.findIndex(x => x.prd_barcode === it.prd_barcode))}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg text-red-500 hover:text-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Cart */}
          <div>
            <Cart items={items} onRemove={removeAt} onClear={clear} />
          </div>
        </div>
      </div>

      {/* note: manual add now renders inline in the action bar via tabs */}
    </div>
  )
}