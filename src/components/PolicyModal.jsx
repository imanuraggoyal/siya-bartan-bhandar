import React from 'react';
import { X, MapPin, ShieldCheck } from 'lucide-react';
import { POLICIES, SHOP_CONFIG } from '../data/catalog';

const TAB_KEYS = [
  { key: 'returnRefund', label: 'Return & Refund' },
  { key: 'shipping', label: 'Shipping & DTDC' },
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms' },
];

export default function PolicyModal({ activeKey, onSelectTab, onClose }) {
  if (!activeKey) return null;
  const policy = POLICIES[activeKey] || POLICIES.returnRefund;

  return (
    <div className="drawer-backdrop modal-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Shop Policies">
      <div className="policy-modal" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <small>STORE POLICIES &amp; LEGAL</small>
            <h3>{policy.title}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close policies">
            <X size={18} />
          </button>
        </div>

        <div className="policy-tabs">
          {TAB_KEYS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={activeKey === t.key ? 'active' : ''}
              onClick={() => onSelectTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="policy-body">
          <ul>
            {policy.points.map((pt) => (
              <li key={pt}>
                <ShieldCheck size={15} />
                <span>{pt}</span>
              </li>
            ))}
          </ul>

          <div className="policy-address-box">
            <MapPin size={16} />
            <div>
              <strong>Shop / Return Address:</strong>
              <span>{SHOP_CONFIG.address}</span>
              <a href={SHOP_CONFIG.mapsUrl} target="_blank" rel="noreferrer">
                Open in Google Maps →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
