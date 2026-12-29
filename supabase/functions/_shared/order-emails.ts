// Branded HTML and plain-text versions of the buyer receipt and the shop's order alert.
// Email apps ignore most modern CSS, so the layout uses tables and inline styles.

const SITE_URL = 'https://tshirtfactorynig.com/';
const FONT = "font-family:'Segoe UI',Helvetica,Arial,sans-serif;";
const LABEL = `${FONT}font-size:11px;line-height:16px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#71717a;`;
const BODY = `${FONT}font-size:15px;line-height:23px;color:#27272a;`;

const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]!);
const money = (value: unknown) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(Number(value));
const formatDate = (value: unknown) => new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' }).format(new Date(String(value)));

const deliveryLabels: Record<string, string> = {
  'home-delivery': 'Home delivery',
  'pickup-lagos': 'Pickup in Lagos',
  'pickup-enugu': 'Pickup in Enugu',
  pickup: 'Pickup (location to be confirmed)',
};

export interface OrderEmail {
  subject: string;
  html: string;
  text: string;
}

const layout = (preview: string, content: string, footer: string) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#f4f4f5;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f4f5"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;">
<tr><td bgcolor="#09090b" style="padding:24px 28px;background:#09090b;border-bottom:4px solid #facc15;${FONT}font-size:20px;line-height:26px;font-weight:800;color:#ffffff;">T-SHIRT <span style="color:#facc15;">FACTORY</span></td></tr>
${content}
<tr><td bgcolor="#fafafa" style="padding:20px 28px;background:#fafafa;border-top:1px solid #e4e4e7;${FONT}font-size:12px;line-height:19px;color:#71717a;">${footer}</td></tr>
</table>
</td></tr></table>
</body>
</html>`;

const row = (content: string, padding = '0 28px 24px') => `<tr><td style="padding:${padding};">${content}</td></tr>`;

const heading = (badge: string, title: string, intro: string) => row(
  `<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:#dcfce7;${FONT}font-size:12px;line-height:16px;font-weight:700;color:#166534;">${badge}</span>
<h1 style="margin:14px 0 8px;${FONT}font-size:26px;line-height:32px;font-weight:800;color:#09090b;">${title}</h1>
<p style="margin:0;${BODY}">${intro}</p>`, '28px 28px 24px');

const panel = (label: string, content: string, background = '#fafafa', border = '#e4e4e7') =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${background}" style="padding:16px 18px;background:${background};border:1px solid ${border};border-radius:12px;"><div style="${LABEL}margin-bottom:6px;">${label}</div><div style="${BODY}">${content}</div></td></tr></table>`;

const itemRows = (items: any[]) => items.map((item) => {
  const snapshot = item.item_snapshot ?? {};
  return `<tr>
<td valign="top" style="padding:14px 0;border-bottom:1px solid #e4e4e7;${BODY}"><strong style="color:#09090b;">${escapeHtml(snapshot.name)}</strong><br><span style="font-size:13px;color:#52525b;">Size: <strong>${escapeHtml(snapshot.selectedSize || 'Not specified')}</strong> &nbsp;|&nbsp; Colour: <strong>${escapeHtml(snapshot.selectedColor?.name || 'Not specified')}</strong><br>Qty: <strong>${escapeHtml(item.quantity)}</strong> &times; ${money(item.unit_price)}</span></td>
<td valign="top" align="right" style="padding:14px 0 14px 12px;border-bottom:1px solid #e4e4e7;white-space:nowrap;${BODY}"><strong style="color:#09090b;">${money(item.total_price)}</strong></td>
</tr>`;
}).join('');

const totalRow = (label: string, value: string) =>
  `<tr><td style="padding:4px 0;${BODY}font-size:14px;color:#52525b;">${label}</td><td align="right" style="padding:4px 0;${BODY}font-size:14px;">${value}</td></tr>`;

const summary = (order: any) => {
  const discount = Number(order.discount_amount) || 0;
  return row(`<div style="${LABEL}">Items</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${itemRows(order.order_items ?? [])}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;">
${totalRow('Subtotal', money(order.subtotal))}
${discount > 0 ? totalRow(`Discount${order.coupon_code ? ` (${escapeHtml(order.coupon_code)})` : ''}`, `-${money(discount)}`) : ''}
${totalRow('Shipping', Number(order.shipping_cost) > 0 ? money(order.shipping_cost) : 'Free')}
<tr><td bgcolor="#facc15" style="padding:12px 14px;background:#facc15;border-radius:10px 0 0 10px;${FONT}font-size:16px;font-weight:800;color:#09090b;">Total paid</td><td align="right" bgcolor="#facc15" style="padding:12px 14px;background:#facc15;border-radius:0 10px 10px 0;${FONT}font-size:18px;font-weight:800;color:#09090b;">${money(order.grand_total)}</td></tr>
</table>`);
};

const addressLines = (address: any): string[] => [
  address.fullName,
  address.streetAddress,
  [address.city, address.state, address.postalCode].filter(Boolean).join(', '),
  address.country,
  address.phone,
].filter(Boolean).map(String);

const plainText = (title: string, order: any, reference: string, delivery: string, extra: string[]) => [
  title, '',
  `Order: ${order.order_number}`,
  `Payment reference: ${reference}`,
  `Delivery method: ${delivery}`,
  ...extra, '', 'Items:',
  ...(order.order_items ?? []).map((item: any) => `- ${item.item_snapshot?.name} | Size: ${item.item_snapshot?.selectedSize || 'Not specified'} | Colour: ${item.item_snapshot?.selectedColor?.name || 'Not specified'} | Qty: ${item.quantity} | ${money(item.total_price)}`),
  '', `Subtotal: ${money(order.subtotal)}`,
  ...(Number(order.discount_amount) > 0 ? [`Discount: -${money(order.discount_amount)}`] : []),
  `Shipping: ${money(order.shipping_cost)}`,
  `Total paid: ${money(order.grand_total)}`, '',
  'Customer address:', ...addressLines(order.shipping_address ?? {}),
].join('\n');

const shared = (order: any, reference: string, paidAt: unknown) => {
  const isPickup = String(order.shipping_method).startsWith('pickup');
  const delivery = deliveryLabels[order.shipping_method] ?? String(order.shipping_method);
  const address = addressLines(order.shipping_address ?? {}).map(escapeHtml).join('<br>');
  const orderPanel = panel('Order details', `<strong style="color:#09090b;">${escapeHtml(order.order_number)}</strong><br>Paid ${escapeHtml(formatDate(paidAt))}<br><span style="font-size:12px;color:#71717a;word-break:break-all;">Payment ref: ${escapeHtml(reference)}</span>`);
  return { isPickup, delivery, address, orderPanel };
};

export const buildCustomerReceipt = (order: any, reference: string, paidAt: unknown): OrderEmail => {
  const { isPickup, delivery, address, orderPanel } = shared(order, reference, paidAt);
  const next = isPickup
    ? 'We will contact you with the pickup details when your order is ready.'
    : 'We will contact you as your order progresses.';
  return {
    subject: `Receipt for order ${order.order_number}`,
    html: layout(`Payment confirmed: ${money(order.grand_total)} for order ${order.order_number}`,
      heading('Payment confirmed', 'Thank you for your order!', `Hi ${escapeHtml(order.customer_name)}, we have received your payment. Here is your receipt.`)
      + row(orderPanel)
      + summary(order)
      + row(panel(isPickup ? 'Pickup' : 'Delivery', `<strong style="color:#09090b;">${escapeHtml(delivery)}</strong><br>${isPickup ? '' : `${address}<br>`}${next}`))
      + row(`<a href="${SITE_URL}" style="display:inline-block;padding:13px 24px;background:#09090b;border-radius:10px;${FONT}font-size:14px;font-weight:700;color:#facc15;text-decoration:none;">Visit our shop</a>`),
      `Questions about your order? Reply to this email and quote <strong>${escapeHtml(order.order_number)}</strong>.<br>T-Shirt Factory Nigeria`),
    text: plainText(`Hi ${order.customer_name}, thank you for your order. Your payment is confirmed.`, order, reference, delivery, [next]),
  };
};

export const buildAdminNotification = (order: any, reference: string, paidAt: unknown): OrderEmail => {
  const { isPickup, delivery, address, orderPanel } = shared(order, reference, paidAt);
  const phone = String(order.customer_phone ?? '');
  const email = String(order.customer_email ?? '');
  return {
    subject: `New paid order ${order.order_number}`,
    html: layout(`${order.customer_name} paid ${money(order.grand_total)} | ${delivery}`,
      heading('Paid', `New order: ${money(order.grand_total)}`, `${escapeHtml(order.customer_name)} has paid. This order is ready to process.`)
      + row(panel('Delivery method', `<strong style="font-size:18px;color:#09090b;">${escapeHtml(delivery)}</strong>${order.shipping_method === 'pickup' ? '<br>Ask the customer: Lagos or Enugu?' : ''}`, '#fefce8', '#facc15'))
      + summary(order)
      + row(panel('Customer', `<strong style="color:#09090b;">${escapeHtml(order.customer_name)}</strong><br><a href="tel:${escapeHtml(phone.replace(/[^+\d]/g, ''))}" style="color:#1d4ed8;">${escapeHtml(phone)}</a><br><a href="mailto:${escapeHtml(email)}" style="color:#1d4ed8;">${escapeHtml(email)}</a>`))
      + row(panel(isPickup ? 'Customer address (order is for pickup)' : 'Deliver to', address))
      + row(orderPanel),
      'Reply to this email to write directly to the customer.'),
    text: plainText(`New paid order from ${order.customer_name}`, order, reference, delivery, [`Customer phone: ${phone}`, `Customer email: ${email}`]),
  };
};
