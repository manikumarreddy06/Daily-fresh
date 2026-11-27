// ============================================================
// FreshCart — Formatting Utilities
// ============================================================

/** Convert integer paise to rupee string: ₹12.50 */
export function formatPrice(paise: number): string {
  const rupees = paise / 100;
  return `₹${rupees % 1 === 0 ? rupees.toFixed(0) : rupees.toFixed(2)}`;
}

/** Savings: regular - group price in paise */
export function calculateSavingsPaise(
  regularPricePaise: number,
  groupPricePaise: number,
): number {
  return Math.max(0, regularPricePaise - groupPricePaise);
}

/** Return explicit marketPricePaise or a realistic ~22% higher market price */
export function getMarketPricePaise(product: {
  regularPricePaise: number;
  marketPricePaise?: number;
}): number {
  if (
    typeof product.marketPricePaise === 'number' &&
    product.marketPricePaise > product.regularPricePaise
  ) {
    return product.marketPricePaise;
  }
  const computed = Math.round((product.regularPricePaise * 1.22) / 100) * 100;
  return Math.max(product.regularPricePaise + 200, computed);
}

/** Discount percentage vs market price */
export function getSavingsPercent(
  ourPricePaise: number,
  marketPricePaise: number,
): number {
  if (marketPricePaise <= ourPricePaise || marketPricePaise <= 0) return 0;
  return Math.round(((marketPricePaise - ourPricePaise) / marketPricePaise) * 100);
}

/** Campaign progress (0–100) */
export function campaignProgress(
  reservedQuantity: number,
  targetQuantity: number,
): number {
  return Math.min(100, (reservedQuantity / targetQuantity) * 100);
}

/** Format date: "Mon, 25 Nov 2026" */
export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Format time: "10:00 AM – 12:00 PM" */
export function formatTimeRange(start: string, end: string): string {
  const toAmPm = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    return `${hour}:${m.toString().padStart(2, '0')} ${period}`;
  };
  return `${toAmPm(start)} – ${toAmPm(end)}`;
}

/** Time remaining label: "2d 4h left" or "Deadline passed" */
export function timeRemainingLabel(deadlineIso: string): string {
  const now = Date.now();
  const deadline = new Date(deadlineIso).getTime();
  const diff = deadline - now;
  if (diff <= 0) return 'Deadline passed';
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${mins}m left`;
}

/** Generate a simple local UUID */
export function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Build a WhatsApp order message */
export function buildWhatsAppMessage(params: {
  customerName: string;
  phoneNumber: string;
  apartmentName: string;
  deliveryAddress: string;
  landmark?: string;
  deliverySlot: string;
  items: { name: string; qty: number; unit: string; price: string }[];
  subtotal: string;
  deliveryFee: string;
  total: string;
}): string {
  const lines = [
    '🛒 *FreshCart Order Request*',
    '',
    '*Customer Details:*',
    `• Name: ${params.customerName}`,
    `• Phone: ${params.phoneNumber}`,
    `• Apartment: ${params.apartmentName}`,
    `• Address: ${params.deliveryAddress}`,
    params.landmark ? `• Landmark: ${params.landmark}` : null,
    `• Delivery Slot: ${params.deliverySlot}`,
    '',
    '*Items Requested:*',
    ...params.items.map(
      (i, idx) =>
        `${idx + 1}. ${i.name} × ${i.qty} ${i.unit} (${i.price})`,
    ),
    '',
    `Subtotal: ${params.subtotal}`,
    `Delivery Fee: ${params.deliveryFee}`,
    `*Total Amount: ${params.total}*`,
    '',
    '⚠️ *Note:* Order is submitted and awaiting operator confirmation. Payment is collected after confirmation.',
  ].filter((l): l is string => l !== null);
  return lines.join('\n');
}
