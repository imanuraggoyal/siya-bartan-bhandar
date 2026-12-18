import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2, MessageCircle, Copy, Check } from 'lucide-react';
import { SHOP_CONFIG, waLink } from '../data/catalog';

const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export default function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onToggleTier,
  onRemove,
  onClear,
}) {
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    deliveryMode: 'Home Delivery',
    address: '',
    notes: '',
  });
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => {
    const unit = item.tier === 'bulk' ? item.bulkPrice : item.retailPrice;
    return sum + unit * item.qty;
  }, 0);

  const retailEquivalent = items.reduce((sum, item) => sum + item.retailPrice * item.qty, 0);
  const bulkSavings = Math.max(0, retailEquivalent - subtotal);

  const buildOrderMessage = (orderId) => {
    const lines = items.map((item, idx) => {
      const unit = item.tier === 'bulk' ? item.bulkPrice : item.retailPrice;
      const tierLabel = item.tier === 'bulk' ? `Bulk (${item.bulkMin || 'Wholesale'})` : 'Retail';
      return `${idx + 1}. ${item.name} [${tierLabel}] x ${item.qty} = ${formatINR(unit * item.qty)}`;
    });
    return [
      `*New Online Order — ${SHOP_CONFIG.name}*`,
      `Order ID: ${orderId}`,
      `Customer: ${customer.name}`,
      `Phone: ${customer.phone}`,
      `Fulfilment: ${customer.deliveryMode}`,
      customer.address ? `Address/City: ${customer.address}` : null,
      customer.notes ? `Notes: ${customer.notes}` : null,
      '',
      '*Items:*',
      ...lines,
      '',
      `*Estimated Total: ${formatINR(subtotal)}*`,
      bulkSavings > 0 ? `(Bulk savings applied: ${formatINR(bulkSavings)})` : null,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!items.length || !customer.name.trim() || !customer.phone.trim()) return;
    const orderId = `SBB-${Date.now().toString().slice(-6)}`;
    const message = buildOrderMessage(orderId);
    setSubmittedOrder({ orderId, message, total: subtotal, count: items.reduce((s, i) => s + i.qty, 0) });
    onClear();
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
              Your order <b>{submittedOrder.orderId}</b> ({submittedOrder.count} items ·{' '}
              <b>{formatINR(submittedOrder.total)}</b>) is ready. Send it on WhatsApp for instant confirmation, stock check & dispatch timing.
            </p>
            <pre className="order-summary-box">{submittedOrder.message}</pre>
            <div className="success-actions">
              <a
                className="btn btn-dark"
                href={waLink(submittedOrder.message)}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={17} /> Send Order on WhatsApp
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
              Browse Utensils & Offers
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
                <span>Estimated Order Total</span>
                <strong>{formatINR(subtotal)}</strong>
              </div>
              {bulkSavings > 0 && (
                <div className="savings-row">
                  <span>Bulk Rate Savings</span>
                  <strong>− {formatINR(bulkSavings)}</strong>
                </div>
              )}
            </div>

            <form className="checkout-form" onSubmit={handleSubmit}>
              <h5>Customer & Delivery Details</h5>
              <input
                type="text"
                required
                placeholder="Your Full Name *"
                value={customer.name}
                onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
              />
              <input
                type="tel"
                required
                placeholder="Phone / WhatsApp Number *"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
              />
              <select
                value={customer.deliveryMode}
                onChange={(e) => setCustomer({ ...customer, deliveryMode: e.target.value })}
                aria-label="Order fulfilment mode"
              >
                <option value="Home Delivery">Home Delivery (Local & Courier)</option>
                <option value="Store Pickup">Store Pickup (Ready in 2 hrs)</option>
                <option value="Bulk Transport Dispatch">Bulk Transport / Mandi Dispatch</option>
              </select>
              <input
                type="text"
                placeholder="Delivery Address / City & Pincode"
                value={customer.address}
                onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
              />
              <textarea
                rows={2}
                placeholder="Gift wrap, engraving, marriage date, or size notes (optional)"
                value={customer.notes}
                onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
              />
              <button type="submit" className="btn btn-dark submit-order-btn">
                Place Online Order · {formatINR(subtotal)}
              </button>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}
