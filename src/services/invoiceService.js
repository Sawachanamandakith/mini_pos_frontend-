import { request, qs } from './api'

export async function createInvoiceHeader(payload = {}) {
  // Prefer sending JSON body so fields like sal_customer_pays and sal_change_amount
  // are passed in the POST body (works with the backend API as in Postman).
  return request('/Invoice/InvoiceHeader', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
}

export async function addProductToInvoice({ sal_invoice_no, sal_product_id, sal_quantity }) {
  const q = qs({ sal_invoice_no, sal_product_id, sal_quantity })
  return request(`/Invoice/AddproductToInvoice?${q}`, { method: 'POST' })
}

export async function printInvoice(sal_invoice_no) {
  return request(`/Invoice/PrintInvoice?sal_invoice_no=${encodeURIComponent(sal_invoice_no)}`)
}
