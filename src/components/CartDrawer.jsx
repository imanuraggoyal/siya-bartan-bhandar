import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
  MessageCircle,
  Copy,
  Check,
  QrCode,
  Banknote,
  Smartphone,
} from 'lucide-react';
import { SHOP_CONFIG, calculateCourierCharge, orderWaLink } from '../data/catalog';
import { cleanPhoneDigits, validateAddress, validateName, validatePhone10 } from '../utils/validation';

const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const getNextOrderId = () => {
  try {
    const last = Number(localStorage.getItem('sbb_last_order_seq') || '1000');
    const next = last + 1;
    localStorage.setItem('sbb_last_order_seq', String(next));
    return `SBB-${next}`;
  } catch {
    return `SBB-${Date.now().toString().slice(-4)}`;
  }
};

export default function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onToggleTier,
  onRemove,
  onClear,
  onOpenPolicy,
}) {
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    deliveryPhone: '',
    deliveryMode: 'Home Delivery',
    address: '',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // 'UPI' | 'COD'
  const [claimedPaid, setClaimedPaid] = useState(true);
  const [upiRef, setUpiRef] = useState('');
  const [upiCopied, setUpiCopied] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => {
    const unit = item.tier === 'bulk' ? item.bulkPrice : item.retailPrice;
    return sum + unit * item.qty;
  }, 0);

  const totalWeightKg = items.reduce((sum, item) => sum + (item.weightKg || 1.2) * item.qty, 0);
  const courier = calculateCourierCharge(totalWeightKg, customer.deliveryMode, subtotal);
  const grandTotal = subtotal + courier.charge;

  const retailEquivalent = items.reduce((sum, item) => sum + item.retailPrice * item.qty, 0);
  const bulkSavings = Math.max(0, retailEquivalent - subtotal);

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(SHOP_CONFIG.upiId)}&pn=${encodeURIComponent(
    SHOP_CONFIG.name
  )}&am=${grandTotal}&cu=INR&tn=${encodeURIComponent('Siya Bartan Bhandar Order')}`;

  const buildOrderMessage = (orderId) => {
    const productLines = items.map((item) => {
      const unit = item.tier === 'bulk' ? item.bulkPrice : item.retailPrice;
      const tierTag = item.tier === 'bulk' ? ' (Bulk)' : '';
      return `- ${item.name}${tierTag} × ${item.qty} – ${formatINR(unit * item.qty)}`;
    });

    const paymentStatus =
      paymentMethod === 'UPI'
        ? claimedPaid
          ? upiRef.trim()
            ? `Customer claims paid (UTR: ${upiRef.trim()})`
            : 'Customer claims paid'
          : 'Pending UPI payment'
        : 'Cash on Delivery';

    return [
      SHOP_CONFIG.name,
      'WhatsApp',
      '',
      `New Order – ${orderId}`,
      '',
      `Customer: ${customer.name.trim()}`,
      '',
      `Phone: ${customer.phone.trim()}`,
      '',
      `Delivery Phone: ${customer.deliveryPhone.trim()}`,
      '',
      `Address (${customer.deliveryMode}): ${customer.address.trim()}`,
      '',
      'Products',
      ...productLines,
      `Subtotal: ${formatINR(subtotal)}`,
      `Est. Weight: ${totalWeightKg.toFixed(1)} kg`,
      `Courier (${courier.label}): ${courier.charge === 0 ? 'FREE' : formatINR(courier.charge)}`,
      `Total: ${formatINR(grandTotal)}`,
      '',
      `Payment: ${paymentMethod === 'UPI' ? 'UPI' : 'COD (Cash on Delivery)'}`,
      '',
      `Payment status: ${paymentStatus}`,
      customer.notes.trim() ? `\nNote: ${customer.notes.trim()}` : null,
      '',
      'Please confirm my order.',
    ]
      .filter((line) => line !== null)
      .join('\n');
  };

  const sendEmailBackup = async (orderId, message) => {
    const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
    if (!accessKey) return;
    try {
      await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          from_name: SHOP_CONFIG.name,
          name: customer.name.trim(),
          subject: `New Order ${orderId} (${paymentMethod}) — ${formatINR(grandTotal)}`,
          message,
        }),
      });
    } catch {
      // Non-blocking backup
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!items.length) return;

    const err =
      validateName(customer.name) ||
      validatePhone10(customer.phone, 'Phone number') ||
      validatePhone10(customer.deliveryPhone, 'Delivery phone number') ||
      validateAddress(customer.address);

    if (err) {
      setFormError(err);
      return;
    }
    setFormError('');
    const orderId = getNextOrderId();
    const message = buildOrderMessage(orderId);
    const whatsappUrl = orderWaLink(message);

    sendEmailBackup(orderId, message);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    setSubmittedOrder({
      orderId,
      message,
      whatsappUrl,
      total: grandTotal,
      count: items.reduce((s, i) => s + i.qty, 0),
    });
    onClear();
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_CONFIG.upiId);
      setUpiCopied(true);
      setTimeout(() => setUpiCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopy = async () => {
    if (!submittedOrder) return;
    try {
      await navigator.clipboard.writeText(submittedOrder.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleClose = () => {
    setSubmittedOrder(null);
    onClose();
  };

  return (
    <div className="drawer-backdrop" onClick={handleClose} role="dialog" aria-modal="true" aria-label="Online Order Bag">
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <small>ONLINE ORDER BAG</small>
            <h3>{submittedOrder ? 'Order Confirmed' : `Your Selection (${items.reduce((s, i) => s + i.qty, 0)})`}</h3>
          </div>
          <button className="icon-btn" onClick={handleClose} aria-label="Close order bag">
            <X size={20} />
          </button>
        </div>

        {submittedOrder ? (
          <div className="order-success">
            <div className="success-badge">
              <CheckCircle2 size={34} />
            </div>
            <h4>Thank you, {customer.name}!</h4>
            <p>
              Order <b>{submittedOrder.orderId}</b> ({submittedOrder.count} items ·{' '}
              <b>{formatINR(submittedOrder.total)}</b>) is ready. Tap below if WhatsApp did not open automatically.
            </p>
            <pre className="order-summary-box">{submittedOrder.message}</pre>
            <div className="success-actions">
              <a className="btn btn-dark" href={submittedOrder.whatsappUrl} target="_blank" rel="noreferrer">
                <MessageCircle size={17} /> Send Order on WhatsApp (9755766739)
              </a>
              <button type="button" className="btn btn-outline" onClick={handleCopy}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied Summary' : 'Copy Order Summary'}
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingBag size={36} />
            <h4>Your order bag is empty</h4>
            <p>Add utensil samples, marriage sets, pooja kits, or gift hampers to place an online retail or bulk order.</p>
            <button type="button" className="btn btn-dark" onClick={handleClose}>
              Browse Utensils &amp; Offers
            </button>
          </div>
        ) : (
          <div className="drawer-body">
            <div className="cart-list">
              {items.map((item) => {
                const unitPrice = item.tier === 'bulk' ? item.bulkPrice : item.retailPrice;
                return (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-item-top">
                      <div>
                        <span className="cart-cat">{item.category || item.metal}</span>
                        <h4>{item.name}</h4>
                      </div>
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div className="cart-item-controls">
                      <div className="tier-switch">
                        <button
                          type="button"
                          className={item.tier === 'retail' ? 'active' : ''}
                          onClick={() => onToggleTier(item.id, 'retail')}
                        >
                          Retail {formatINR(item.retailPrice)}
                        </button>
                        {item.bulkPrice && (
                          <button
                            type="button"
                            className={item.tier === 'bulk' ? 'active' : ''}
                            onClick={() => onToggleTier(item.id, 'bulk')}
                          >
                            Bulk {formatINR(item.bulkPrice)}
                          </button>
                        )}
                      </div>
                      <div className="qty-box">
                        <button type="button" onClick={() => onUpdateQty(item.id, item.qty - 1)} aria-label="Decrease quantity">
                          <Minus size={14} />
                        </button>
                        <span>{item.qty}</span>
                        <button type="button" onClick={() => onUpdateQty(item.id, item.qty + 1)} aria-label="Increase quantity">
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="cart-line-total">
                      {item.tier === 'bulk' && item.bulkMin && <small>Bulk slab: {item.bulkMin}</small>}
                      <strong>{formatINR(unitPrice * item.qty)}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-totals">
              <div>
                <span>Items Subtotal ({totalWeightKg.toFixed(1)} kg est.)</span>
                <strong>{formatINR(subtotal)}</strong>
              </div>
              <div>
                <span>{courier.label}</span>
                <strong>{courier.charge === 0 ? 'FREE' : formatINR(courier.charge)}</strong>
              </div>
              <div className="grand-total-row">
                <span>Grand Total (incl. Courier)</span>
                <strong>{formatINR(grandTotal)}</strong>
              </div>
              {bulkSavings > 0 && (
                <div className="savings-row">
                  <span>Bulk Rate Savings</span>
                  <strong>− {formatINR(bulkSavings)}</strong>
                </div>
              )}
            </div>

            <form className="checkout-form" onSubmit={handleSubmit}>
              <h5>Customer &amp; Delivery Details</h5>
              <input
                type="text"
                required
                minLength={2}
                placeholder="Your Full Name *"
                value={customer.name}
                onChange={(e) => {
                  setFormError('');
                  setCustomer({ ...customer, name: e.target.value });
                }}
              />
              <input
                type="tel"
                required
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                title="Enter a 10-digit mobile number"
                placeholder="10-Digit Phone / WhatsApp Number *"
                value={customer.phone}
                onChange={(e) => {
                  setFormError('');
                  setCustomer({ ...customer, phone: cleanPhoneDigits(e.target.value) });
                }}
              />
              <input
                type="tel"
                required
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                title="Enter a 10-digit delivery phone number"
                placeholder="10-Digit Delivery Contact Phone *"
                value={customer.deliveryPhone}
                onChange={(e) => {
                  setFormError('');
                  setCustomer({ ...customer, deliveryPhone: cleanPhoneDigits(e.target.value) });
                }}
              />
              <select
                required
                value={customer.deliveryMode}
                onChange={(e) => setCustomer({ ...customer, deliveryMode: e.target.value })}
                aria-label="Order fulfilment mode"
              >
                <option value="Home Delivery">Outstation Courier (DTDC / Surface)</option>
                <option value="Local Morena Delivery">Local Morena Delivery (₹50 / Free ₹2,500+)</option>
                <option value="Store Pickup">Store Pickup — Sadar Bazaar, Morena (Free)</option>
                <option value="Bulk Transport Dispatch">Bulk Transport / Bilty (~₹28/kg)</option>
              </select>
              <input
                type="text"
                required
                minLength={8}
                placeholder="Full Address / City & Pincode *"
                value={customer.address}
                onChange={(e) => {
                  setFormError('');
                  setCustomer({ ...customer, address: e.target.value });
                }}
              />

              {/* PAYMENT SELECTION: UPI QR OR COD */}
              <div className="payment-box">
                <h5>Payment Method</h5>
                <div className="payment-tabs">
                  <button
                    type="button"
                    className={paymentMethod === 'UPI' ? 'active' : ''}
                    onClick={() => setPaymentMethod('UPI')}
                  >
                    <QrCode size={15} /> UPI / Scan QR
                  </button>
                  <button
                    type="button"
                    className={paymentMethod === 'COD' ? 'active' : ''}
                    onClick={() => setPaymentMethod('COD')}
                  >
                    <Banknote size={15} /> COD Available
                  </button>
                </div>

                {paymentMethod === 'UPI' ? (
                  <div className="upi-qr-panel">
                    <img
                      src={SHOP_CONFIG.upiQrImage}
                      alt="Siya Bartan Bhandar PhonePe QR Code"
                      className="upi-qr-img"
                    />
                    <div className="upi-id-row">
                      <span>UPI: <b>{SHOP_CONFIG.upiId}</b></span>
                      <button type="button" onClick={handleCopyUpi} className="copy-upi-btn">
                        {upiCopied ? <Check size={13} /> : <Copy size={13} />}
                        {upiCopied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <a className="upi-app-btn" href={upiDeepLink}>
                      <Smartphone size={14} /> Pay {formatINR(grandTotal)} via UPI App
                    </a>
                    <label className="paid-checkbox">
                      <input
                        type="checkbox"
                        checked={claimedPaid}
                        onChange={(e) => setClaimedPaid(e.target.checked)}
                      />
                      <span>I have paid {formatINR(grandTotal)} via UPI / QR</span>
                    </label>
                    <input
                      type="text"
                      placeholder="UPI Ref / UTR No. (optional)"
                      value={upiRef}
                      onChange={(e) => setUpiRef(e.target.value)}
                    />
                  </div>
                ) : (
                  <p className="cod-note">
                    Cash on Delivery selected. Pay {formatINR(grandTotal)} in cash or UPI upon delivery/pickup.
                  </p>
                )}
              </div>

              <textarea
                rows={2}
                placeholder="Gift wrap, engraving, marriage date, or size notes (optional)"
                value={customer.notes}
                onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
              />
              {formError && <p className="form-error-msg">{formError}</p>}
              <p className="policy-inline-note">
                By placing this order you agree to our{' '}
                <button type="button" onClick={() => onOpenPolicy && onOpenPolicy('shipping')}>
                  Shipping/DTDC
                </button>{' '}
                &amp;{' '}
                <button type="button" onClick={() => onOpenPolicy && onOpenPolicy('returnRefund')}>
                  Return/Refund Policy
                </button>
                .
              </p>
              <button type="submit" className="btn btn-dark submit-order-btn">
                <MessageCircle size={16} /> Place Order on WhatsApp · {formatINR(grandTotal)}
              </button>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}
