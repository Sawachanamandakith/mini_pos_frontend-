
import React, { useState } from 'react'
import { ShoppingCart, Trash2, CreditCard, X, AlertCircle, CheckCircle } from 'lucide-react'
import { createInvoiceHeader, addProductToInvoice, printInvoice } from '../services/invoiceService'
import { getProductByBarcode } from '../services/productService'
import { renderInvoiceHTML } from './Invoice'
import { usdToFormattedLkr } from '../services/currency'

export default function Cart({ items, onRemove, onClear }) {
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [cashReceived, setCashReceived] = useState('')
  
  const subtotal = items.reduce((s, i) => s + (i.prd_unit_price || 0) * i.qty, 0)
  // No tax: display and process totals without adding tax
  const tax = 0
  const total = subtotal

  async function handleCheckout() {
    if (items.length === 0) {
      alert('Cart is empty')
      return
    }
    // Do not pre-fill customer cash from localStorage anymore
    setShowPaymentModal(true)
  }

  async function processPayment() {
    if (items.length === 0) {
      alert('Cart is empty')
      return
    }
    
    setIsCheckingOut(true)
    // Validate cash received for cash payments
    const paidAmt = Number(cashReceived) || 0
    const changeAmt = paidAmt - total
    if (paymentMethod === 'cash' && paidAmt < total) {
      alert('Received amount is less than total. Please enter the customer cash amount.')
      setIsCheckingOut(false)
      return
    }
    // validate stock before proceeding
    try {
      for (const it of items) {
        const barcode = it.prd_barcode
        if (!barcode) continue
        try {
          const prod = await getProductByBarcode(barcode)
          const available = Number(prod && (prod.prd_stock_qty || prod.prdStockQty)) || 0
          if (available > 0 && it.qty > available) {
            alert(`Cannot checkout — requested ${it.qty} of "${it.prd_product_name || barcode}" but only ${available} in stock.`)
            setIsCheckingOut(false)
            return
          }
        } catch (e) {
          // ignore API errors here; allow checkout to proceed
          console.warn('Stock check failed for', barcode, e)
        }
      }
    } catch (e) {
      console.error('Stock validation error', e)
    }
    const invoiceNo = Date.now() % 100000
    
    try {
      console.log('Processing payment...', { invoiceNo, paymentMethod, total })
      
      // Create invoice header (include customer pays & change)
      await createInvoiceHeader({ 
        sal_invoice_no: invoiceNo, 
        sal_payment_method: paymentMethod,
        sal_subtotal: subtotal,
        sal_tax: 0,
        sal_total: total,
        sal_customer_pays: String(paidAmt),
        sal_change_amount: String(changeAmt)
      })
      
      console.log('Invoice header created')
      
      // Add products to invoice
      for (const it of items) {
        await addProductToInvoice({ 
          sal_invoice_no: invoiceNo, 
          sal_product_id: it.prd_product_id || it.prd_id || it.id, 
          sal_quantity: it.qty,
          sal_unit_price: it.prd_unit_price
        })
        console.log('Product added:', it.prd_product_name || it.name)
      }
      // Stock reduction is handled by the server-side Sale_Details procedure
      // (do not call ReduceProductStock from the frontend to avoid double-reduction)
      
      // Get invoice data
      const printed = await printInvoice(invoiceNo)
      console.log('Invoice data received:', printed)
      
      // Parse the response
      let invoiceData = printed
      try {
        if (printed && typeof printed === 'object') {
          invoiceData = printed.ResultSet || printed.Result || printed
        }
      } catch (e) { 
        console.error('Error parsing invoice data:', e)
      }

      // Prepare formatted invoice data with proper structure
      // Reuse `paidAmt` and `changeAmt` computed before the try block to avoid
      // redeclaring them inside this try (which causes a TDZ error).
      // (They were already set at the top of `processPayment`.)

      const formattedInvoiceData = {
        InvoiceNo: invoiceNo,
        SaleDate: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }),
        PaymentMethod: paymentMethod,
        TotalAmount: total,
        PaidAmount: paymentMethod === 'cash' ? paidAmt : total,
        Change: paymentMethod === 'cash' ? changeAmt : 0,
        Products: items.map(item => ({
          prd_product_name: item.prd_product_name || item.name,
          prd_unit_price: item.prd_unit_price,
          Quantity: item.qty,
          TotalPrice: item.prd_unit_price * item.qty
        }))
      }

      // Generate HTML based on the data type
      let html
      if (typeof invoiceData === 'string' && invoiceData.trim().startsWith('<')) {
        html = invoiceData
      } else {
        // Try to inline logo as data URL so the blob page and PDF include it reliably
        let logoData = null
        try {
          const r = await fetch('/logo.jpg')
          if (r.ok) {
            const blob = await r.blob()
            logoData = await new Promise((res) => {
              const fr = new FileReader()
              fr.onloadend = () => res(fr.result)
              fr.readAsDataURL(blob)
            })
          }
        } catch (e) {
          console.warn('Failed to fetch logo for invoice', e)
        }
        html = renderInvoiceHTML(formattedInvoiceData, 'interactive', logoData)
      }

      // Open invoice via blob URL (safer than document.write)
      try {
        const blob = new Blob([html], { type: 'text/html' })
        const url = window.URL.createObjectURL(blob)
        const w = window.open(url, '_blank')
        if (w) {
          try { w.focus() } catch (e) { console.warn('Focus failed', e) }
          setTimeout(() => { try { window.URL.revokeObjectURL(url) } catch (e) {} }, 2000)
        } else {
          alert('Please allow popups to view the invoice. The payment was successful. A download will start instead.')
          const a = document.createElement('a')
          a.href = url
          a.download = `invoice-${invoiceNo}.html`
          a.click()
          setTimeout(() => { try { window.URL.revokeObjectURL(url) } catch (e) {} }, 2000)
        }
      } catch (e) {
        console.error('Failed to open invoice window', e)
      }
      
      // Do not persist paid amount/change to localStorage anymore

      // Close modal and clear cart
      setShowPaymentModal(false)
      setCashReceived('')
      onClear()
      
      // Success — invoice was opened/downloaded above
      console.log('Payment successful — invoice generated')
      
    } catch (e) {
      console.error('Checkout failed:', e)
      alert('Checkout failed: ' + e.message)
    } finally {
      setIsCheckingOut(false)
    }
  }

  // Helper function to test invoice generation (can be removed in production)
  const testInvoiceGeneration = () => {
    const testData = {
      InvoiceNo: Date.now() % 100000,
      SaleDate: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }),
      PaymentMethod: 'cash',
      TotalAmount: 10.00,
      Products: [
        {
          prd_product_name: 'Test Product',
          prd_unit_price: 10.00,
          Quantity: 1,
          TotalPrice: 10.00
        }
      ]
    }
    
    const html = renderInvoiceHTML(testData, 'interactive')
    const w = window.open('', '_blank')
    if (w) {
      w.document.write(html)
      w.document.close()
    } else {
      alert('Please allow popups to view the invoice')
    }
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingCart className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-gray-800 font-medium mb-2">Cart is empty</h3>
        <p className="text-sm text-gray-500">Add items to start selling</p>
        {/* Test button - remove in production */}
        <button 
          onClick={testInvoiceGeneration}
          className="mt-4 text-xs text-gray-400 hover:text-gray-600"
        >
          Test Invoice
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden sticky top-24">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
          <div className="flex items-center justify-between text-white">
            <h3 className="font-semibold flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Shopping Cart
            </h3>
            <span className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full text-xs">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>

        {/* Cart Items */}
        <div className="max-h-[400px] overflow-y-auto divide-y divide-gray-100">
          {items.map((it, idx) => (
            <div key={idx} className="p-4 hover:bg-gray-50 transition-colors group">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-800 text-sm">
                        {it.prd_product_name || it.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500">Barcode: {it.prd_barcode}</span>
                        <span className="text-xs text-gray-300">•</span>
                        <span className="text-xs font-medium text-blue-600">Qty: {it.qty}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => onRemove(idx)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-gray-600">{usdToFormattedLkr(it.prd_unit_price)} each</span>
                    <span className="font-semibold text-gray-800">
                      {usdToFormattedLkr(it.prd_unit_price * it.qty)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-gray-800">{usdToFormattedLkr(subtotal)}</span>
            </div>
            <div className="flex justify-between font-semibold text-lg pt-2 border-t border-gray-200">
              <span className="text-gray-800">Total</span>
              <span className="text-blue-600">{usdToFormattedLkr(total)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={onClear}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
            >
              <X className="w-4 h-4" />
              Clear
            </button>
            <button
              onClick={handleCheckout}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2.5 rounded-xl font-medium hover:from-green-700 hover:to-green-800 transition-all duration-300 shadow-lg shadow-green-500/30 hover:shadow-xl flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              Checkout
            </button>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowPaymentModal(false)} />
          
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slideUp">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
              <h3 className="text-xl font-semibold text-white">Complete Payment</h3>
            </div>

            {/* Body */}
            <div className="p-6">
              {/* Order Summary */}
              <div className="bg-blue-50 rounded-xl p-4 mb-6">
                <h4 className="font-medium text-gray-800 mb-3">Order Summary</h4>
                <div className="space-y-2">
                  {/* Show item names so product is visible in payment modal */}
                  <div className="max-h-36 overflow-y-auto mb-2">
                    {items.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm py-1">
                        <div className="text-gray-700 truncate" style={{maxWidth: '70%'}}>
                          {it.prd_product_name || it.name}
                          <span className="text-gray-400"> x{it.qty}</span>
                        </div>
                        <div className="text-gray-800 ml-2">{usdToFormattedLkr((it.prd_unit_price || 0) * (it.qty || 0))}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span className="text-gray-800">{usdToFormattedLkr(tax)}</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-2 border-t border-blue-200">
                    <span className="text-gray-800">Total</span>
                    <span className="text-blue-600 text-lg">{usdToFormattedLkr(total)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {['cash', 'card'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                        paymentMethod === method
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {method === 'cash' && <span className="text-2xl">💵</span>}
                      {method === 'card' && <span className="text-2xl">💳</span>}
                      <span className="text-xs font-medium capitalize">{method}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cash received input and change display */}
              {paymentMethod === 'cash' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Customer Pays</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      placeholder={total.toFixed(2)}
                      className="flex-1 pl-3 pr-3 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all border-gray-200 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                    <div className="text-right">
                      <div className="text-xs text-gray-500">Change</div>
                      <div className="text-lg font-semibold text-green-600">{usdToFormattedLkr((Number(cashReceived) || 0) - total)}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={processPayment}
                  disabled={isCheckingOut}
                  className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-3 rounded-xl font-medium hover:from-green-700 hover:to-green-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isCheckingOut ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Pay 
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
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
        
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </>
  )
}