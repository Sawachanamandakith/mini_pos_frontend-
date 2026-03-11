
import React, { useEffect, useState } from 'react'

function formatCurrency(v, currency = 'LKR') {
  try {
    return new Intl.NumberFormat('en-LK', { 
      style: 'currency', 
      currency: 'LKR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Number(v))
  } catch (e) {
    return 'LKR ' + Number(v || 0).toFixed(2)
  }
}

function escapeHtml(str) {
  if (str === null || str === undefined) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function renderInvoiceHTML(data, mode = 'print', logoDataUrl) {
  const invoice = data || {}
  const products = invoice.Products || []
  const total = invoice.TotalAmount || products.reduce((s, p) => s + (Number(p.TotalPrice) || 0), 0)

  const rows = products.map(p => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${escapeHtml(p.prd_product_name)}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">${formatCurrency(p.prd_unit_price)}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${escapeHtml(p.Quantity)}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">${formatCurrency(p.TotalPrice)}</td>
    </tr>
  `).join('')

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ${escapeHtml(invoice.InvoiceNo || '')}</title>
    <style>
      /* Compact receipt-friendly styles */
      @page { size: 80mm auto; margin: 0 }
      html, body { width: 78mm }
      body {
        font-family: Arial, Helvetica, sans-serif;
        margin: 0;
        padding: 4px;
        color: #222;
        line-height: 1.2;
        font-size: 12px;
      }
      .invoice-container {
        width: 78mm;
        margin: 0 auto;
        background: white;
      }
      h1 {
        font-size: 16px;
        margin: 0 0 6px 0;
        color: #000;
      }
      .invoice-details { margin-bottom: 6px; }
      .detail-row { margin-bottom: 6px; }
      .detail-label { font-weight: bold; display: inline-block; width: 110px; color: #444; font-size:12px }
      .detail-value { display: inline-block; font-size:12px }
      .total-amount { margin: 8px 0; font-size:14px }
      .total-amount .detail-value { font-weight: bold }
      table { width: 100%; border-collapse: collapse; margin: 8px 0; font-size:12px }
      th { text-align: left; padding: 6px 4px; border-bottom: 1px solid #ccc; font-weight: bold; font-size:12px }
      td { padding: 6px 4px; border-bottom: 1px solid #eee; font-size:12px }
      .summary { margin: 6px 0; text-align: right; font-size:12px }
      .summary-row { margin-bottom: 4px }
      .summary-label { display: inline-block; width: 80px; text-align: left }
      .summary-value { display: inline-block; width: 100px; text-align: right; font-weight:500 }
      .grand-total { margin-top: 8px; font-size:13px; font-weight:bold; border-top: 1px solid #ddd; padding-top: 8px }
      .footer { margin-top: 10px; text-align: center; color: #666; font-size: 11px }
      .footer p { margin: 3px 0 }
      .logo { width: 14mm; height: 14mm; object-fit:contain; }
      table, thead, tbody, tr, td, th { page-break-inside: avoid; }
      tr { page-break-after: auto }
      hr { border: none; border-top: 1px solid #ddd; margin: 8px 0 }
      @media print {
        body { padding: 0; font-size: 11px }
        .invoice-container { max-width: 320px }
        .print-buttons, .btn { display: none }
      }
    </style>
  </head>
  <body>
    <div class="invoice-container">
      <table style="width:100%; margin-bottom:6px; border-collapse:collapse;">
        <tr>
          <td style="width:18mm; vertical-align:top; padding-right:6px;">
            <!-- Use embedded logo data-url when provided, otherwise fallback to /logo.jpg -->
            <img src="${logoDataUrl || '/logo.jpg'}" class="logo" alt="logo" />
          </td>
          <td style="vertical-align:top;">
            <h1>W.A.J Super</h1>
            <div style="color:#666;font-size:11px;margin-bottom:2px">Main street, Rakwana</div>
          </td>
        </tr>
      </table>
      
      <div class="invoice-details">
        <div class="detail-row">
          <span class="detail-label">INVOICE NUMBER</span>
          <span class="detail-value">#${escapeHtml(invoice.InvoiceNo || '')}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">DATE</span>
          <span class="detail-value">${escapeHtml(invoice.SaleDate || '')}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">PAYMENT METHOD</span>
          <span class="detail-value">${escapeHtml(invoice.PaymentMethod || '').toUpperCase()}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">PAID</span>
          <span class="detail-value">${formatCurrency(invoice.PaidAmount || 0)}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">CHANGE</span>
          <span class="detail-value">${formatCurrency(invoice.Change || 0)}</span>
        </div>
      </div>
      
      <div class="total-amount">
        <span class="detail-label">TOTAL AMOUNT</span>
        <span class="detail-value">${formatCurrency(total)}</span>
      </div>
      
      <hr>
      
      <table>
        <thead>
          <tr>
            <th>PRODUCT</th>
            <th style="text-align: right;">UNIT PRICE</th>
            <th style="text-align: center;">QUANTITY</th>
            <th style="text-align: right;">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
      
      <hr>
      
      <div class="summary">
        <div class="summary-row">
          <span class="summary-label">Subtotal</span>
          <span class="summary-value">${formatCurrency(total)}</span>
        </div>
      </div>
      
      <hr>
      
      <div class="summary">
        <div class="grand-total">
          <span class="summary-label">Grand Total</span>
          <span class="summary-value">${formatCurrency(total)}</span>
        </div>
      </div>
      
      <div class="footer">
        <p>Thank you for your purchase!</p>
        <p>Contact: 070 1822 635 / 071 1837 128</p>
        <br>
        <p>Powered by SYCS - 076 8555 717</p>
      </div>
      
      ${mode === 'interactive' ? `
      <div class="print-buttons" style="margin-top:8px; display:flex; gap:8px; justify-content:center;">
        <button class="btn btn-print" onclick="window.print()" style="padding:8px 10px; border:1px solid #ccc; background:#fff; cursor:pointer;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle; margin-right:6px">
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
            <path d="M6 9V3h12v6"/>
            <rect x="6" y="15" width="12" height="6" rx="2"/>
          </svg>
          Print
        </button>
        <button class="btn btn-download" onclick="generatePDF('invoice-${escapeHtml(invoice.InvoiceNo || '')}.pdf')" style="padding:8px 10px; border:1px solid #ccc; background:#fff; cursor:pointer;">Download</button>
      </div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.9.2/html2pdf.bundle.min.js"></script>
      <script>
        function generatePDF(filename) {
          try {
            const el = document.querySelector('.invoice-container') || document.body
            const opt = { margin: 0.2, filename: filename || 'invoice.pdf', html2canvas: { scale: 2 } }
            if (window && window.html2pdf) {
              window.html2pdf().set(opt).from(el).save()
            } else {
              const blob = new Blob([document.documentElement.outerHTML], { type: 'text/html' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = (filename || 'invoice') + '.html'
              a.click()
              setTimeout(() => URL.revokeObjectURL(url), 1000)
            }
          } catch (e) {
            console.error('generatePDF failed', e)
            try { window.print() } catch (e) { console.error(e) }
          }
        }
      </script>
      ` : ''}
    </div>
  </body>
  </html>
  `

  return html
}

export default function InvoiceViewer({ invoiceNo, autoPrint = false }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!invoiceNo) return
    let mounted = true
    
    async function load() {
      setLoading(true)
      setError(null)
      
      try {
        const res = await fetch(`http://localhost:8081/Invoice/PrintInvoice?sal_invoice_no=${encodeURIComponent(invoiceNo)}`)
        const json = await res.json()
        const payload = json && (json.ResultSet || json.Result || json)
        
        if (mounted) {
          setData(payload)
          
          if (autoPrint && payload) {
            handlePrint()
          }
        }
      } catch (err) {
        if (mounted) setError(err.message || String(err))
      } finally {
        if (mounted) setLoading(false)
      }
    }
    
    load()
    return () => mounted = false
  }, [invoiceNo, autoPrint])

  const handlePrint = () => {
    if (!data) return
    ;(async () => {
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
        console.warn('Failed to fetch logo for print', e)
      }

      const html = renderInvoiceHTML(data, 'interactive', logoData)
      try {
        const blob = new Blob([html], { type: 'text/html' })
        const url = window.URL.createObjectURL(blob)
        const w = window.open(url, '_blank')
        if (!w) return
        try { w.focus() } catch (e) {}
        setTimeout(() => {
          try { w.print() } catch (e) { console.error('Print failed:', e) }
        }, 500)
        setTimeout(() => { try { window.URL.revokeObjectURL(url) } catch (e) {} }, 2000)
      } catch (e) {
        console.error('Failed to open print window', e)
      }
    })()
  }

  const handlePDF = () => {
    if (!data) return
    ;(async () => {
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
        console.warn('Failed to fetch logo for PDF', e)
      }

      const html = renderInvoiceHTML(data, 'interactive', logoData)
      const container = document.createElement('div')
      container.style.position = 'fixed'
      container.style.left = '-9999px'
      container.style.top = '0'
      container.style.width = '800px'
      container.innerHTML = html
      document.body.appendChild(container)

      function loadScript(src) {
        return new Promise((resolve, reject) => {
          if (window.html2pdf) return resolve()
          const s = document.createElement('script')
          s.src = src
          s.onload = () => resolve()
          s.onerror = () => reject(new Error('Failed to load ' + src))
          document.head.appendChild(s)
        })
      }

      try {
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.9.2/html2pdf.bundle.min.js')
        const filename = 'invoice-' + (data.InvoiceNo || Date.now()) + '.pdf'
        await window.html2pdf().set({ margin: 10, filename, html2canvas: { scale: 2 } }).from(container).save()
      } catch (err) {
        console.error('PDF generation failed, falling back to print:', err)
        try { window.print() } catch (e) { console.error('Print fallback failed', e) }
      } finally {
        try { document.body.removeChild(container) } catch (e) {}
      }
    })()
  }

  if (!invoiceNo) {
    return (
      <div style={{
        padding: '20px',
        backgroundColor: '#fff3cd',
        border: '1px solid #ffeeba',
        borderRadius: '4px',
        color: '#856404'
      }}>
        No invoice specified
      </div>
    )
  }

  if (loading) {
    return (
      <div style={{
        padding: '20px',
        textAlign: 'center',
        color: '#666'
      }}>
        Loading invoice...
      </div>
    )
  }

  if (error) {
    return (
      <div style={{
        padding: '20px',
        backgroundColor: '#f8d7da',
        border: '1px solid #f5c6cb',
        borderRadius: '4px',
        color: '#721c24'
      }}>
        Error: {error}
      </div>
    )
  }

  if (!data) {
    return (
      <div style={{
        padding: '20px',
        textAlign: 'center',
        color: '#666'
      }}>
        No invoice data available.
      </div>
    )
  }

  const products = data.Products || []
  const total = data.TotalAmount || products.reduce((s, p) => s + (Number(p.TotalPrice) || 0), 0)

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      padding: '30px',
      maxWidth: '800px',
      margin: '0 auto'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <img src="/logo.jpg" alt="logo" style={{ width: 72, height: 72, objectFit: 'contain', borderRadius: 8, background: '#fff', padding: 4 }} />
        <div>
          <h1 style={{ fontSize: '28px', margin: '0 0 6px 0', color: '#000' }}>W.A.J Super</h1>
          <div style={{ color: '#666', fontSize: '13px', marginBottom: 0 }}>Main street, Rakwana</div>
        </div>
      </div>
      
      <div style={{ marginBottom: '30px' }}>
        <div style={{ marginBottom: '10px' }}>
          <span style={{ fontWeight: 'bold', display: 'inline-block', width: '140px', color: '#555' }}>INVOICE NUMBER</span>
          <span style={{ display: 'inline-block' }}>#{data.InvoiceNo}</span>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <span style={{ fontWeight: 'bold', display: 'inline-block', width: '140px', color: '#555' }}>DATE</span>
          <span style={{ display: 'inline-block' }}>{data.SaleDate}</span>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <span style={{ fontWeight: 'bold', display: 'inline-block', width: '140px', color: '#555' }}>PAYMENT METHOD</span>
          <span style={{ display: 'inline-block', textTransform: 'uppercase' }}>{data.PaymentMethod}</span>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <span style={{ fontWeight: 'bold', display: 'inline-block', width: '140px', color: '#555' }}>PAID</span>
          <span style={{ display: 'inline-block' }}>{formatCurrency(data.PaidAmount || 0)}</span>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <span style={{ fontWeight: 'bold', display: 'inline-block', width: '140px', color: '#555' }}>CHANGE</span>
          <span style={{ display: 'inline-block' }}>{formatCurrency(data.Change || 0)}</span>
        </div>
      </div>
      
      <div style={{ margin: '20px 0', fontSize: '18px' }}>
        <span style={{ fontWeight: 'bold', display: 'inline-block', width: '140px', color: '#555' }}>TOTAL AMOUNT</span>
        <span style={{ fontWeight: 'bold', display: 'inline-block' }}>{formatCurrency(total)}</span>
      </div>
      
      <hr style={{ border: 'none', borderTop: '1px solid #ddd', margin: '20px 0' }} />
      
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        margin: '30px 0'
      }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>PRODUCT</th>
            <th style={{ textAlign: 'right', padding: '10px 8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>UNIT PRICE</th>
            <th style={{ textAlign: 'center', padding: '10px 8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>QUANTITY</th>
            <th style={{ textAlign: 'right', padding: '10px 8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>TOTAL</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p, i) => (
            <tr key={i}>
              <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{p.prd_product_name}</td>
              <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'right' }}>{formatCurrency(p.prd_unit_price)}</td>
              <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'center' }}>{p.Quantity}</td>
              <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'right' }}>{formatCurrency(p.TotalPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <hr style={{ border: 'none', borderTop: '1px solid #ddd', margin: '20px 0' }} />
      
      <div style={{ margin: '20px 0', textAlign: 'right' }}>
        <div style={{ marginBottom: '8px' }}>
          <span style={{ display: 'inline-block', width: '100px', textAlign: 'left' }}>Subtotal</span>
          <span style={{ display: 'inline-block', width: '120px', textAlign: 'right', fontWeight: '500' }}>{formatCurrency(total)}</span>
        </div>
      </div>
      
      <hr style={{ border: 'none', borderTop: '1px solid #ddd', margin: '20px 0' }} />
      
      <div style={{ margin: '20px 0', textAlign: 'right' }}>
        <div style={{
          marginTop: '15px',
          fontSize: '18px',
          fontWeight: 'bold',
          borderTop: '2px solid #ddd',
          paddingTop: '15px'
        }}>
          <span style={{ display: 'inline-block', width: '100px', textAlign: 'left', fontWeight: 'bold' }}>Grand Total</span>
          <span style={{ display: 'inline-block', width: '120px', textAlign: 'right', fontWeight: 'bold', color: '#000' }}>{formatCurrency(total)}</span>
        </div>
      </div>
      
      <div style={{
        marginTop: '40px',
        textAlign: 'center',
        color: '#666',
        fontSize: '14px'
      }}>
        <p style={{ margin: '5px 0' }}>Thank you for your purchase!</p>
        <p style={{ margin: '5px 0' }}>Contact:070 1822 635 / 071 1837 128</p>
        <br></br>
        <p style={{ margin: '5px 0' }}>Powered by POS System-076 8555 717</p>
      </div>
      
      <div style={{
        marginTop: '30px',
        textAlign: 'center',
        display: 'flex',
        gap: '15px',
        justifyContent: 'center'
      }}>
        <button
          onClick={handlePrint}
          style={{
            padding: '12px 30px',
            border: 'none',
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#000',
            color: 'white'
          }}
          onMouseOver={(e) => e.target.style.background = '#333'}
          onMouseOut={(e) => e.target.style.background = '#000'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
            <path d="M6 9V3h12v6"/>
            <rect x="6" y="15" width="12" height="6" rx="2"/>
          </svg>
          Print
        </button>
        
        {/* <button
          onClick={handlePDF}
          style={{
            padding: '12px 30px',
            border: 'none',
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#4CAF50',
            color: 'white'
          }}
          onMouseOver={(e) => e.target.style.background = '#45a049'}
          onMouseOut={(e) => e.target.style.background = '#4CAF50'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
         
        </button> */}
      </div>
    </div>
  )
}