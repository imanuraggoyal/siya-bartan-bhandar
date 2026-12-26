import React, { useState } from 'react';
import { X, Lock, Check, Eye, EyeOff, PackageCheck, RotateCcw } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';

export default function StockManagerModal({ open, onClose, overrides, onSaveOverrides }) {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');
  const [draft, setDraft] = useState(overrides || {});
  const [statusMsg, setStatusMsg] = useState('');

  if (!open) return null;

  const expectedPin = import.meta.env.VITE_ADMIN_PIN || '7067';

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pin.trim() === expectedPin) {
      setUnlocked(true);
      setPinError('');
      setDraft(overrides || {});
    } else {
      setPinError('Incorrect Owner PIN (default: 1234)');
    }
  };

  const toggleField = (productId, field, defaultVal) => {
    setDraft((prev) => {
      const curr = prev[productId] || {};
      const nextVal = curr[field] !== undefined ? !curr[field] : !defaultVal;
      return {
        ...prev,
        [productId]: { ...curr, [field]: nextVal },
      };
    });
    setStatusMsg('');
  };

  const handleSave = async () => {
    const result = await onSaveOverrides(draft, pin.trim() || expectedPin);
    setStatusMsg(
      result === 'kv'
        ? 'Saved globally to Vercel KV database!'
        : 'Saved on this browser. For global updates across all phones, connect Vercel KV or update catalog.js.'
    );
  };

  const handleReset = async () => {
    setDraft({});
    await onSaveOverrides({}, pin.trim() || expectedPin);
    setStatusMsg('Reset all items back to In Stock & Visible.');
  };

  return (
    <div className="drawer-backdrop modal-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Owner Stock Manager">
      <div className="policy-modal stock-modal" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <small>OWNER CONTROL PANEL</small>
            <h3>Manage Live Stock &amp; Visibility</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close stock manager">
            <X size={18} />
          </button>
        </div>

        {!unlocked ? (
          <form className="stock-pin-form" onSubmit={handleUnlock}>
            <Lock size={28} />
            <p>Enter Owner PIN to mark items Out of Stock or Hide/Disable products anytime.</p>
            <input
              type="password"
              inputMode="numeric"
              placeholder="Enter Owner PIN (default: 7067)"
              value={pin}
              onChange={(e) => {
                setPinError('');
                setPin(e.target.value);
              }}
              required
            />
            {pinError && <p className="form-error-msg">{pinError}</p>}
            <button type="submit" className="btn btn-dark">
              Unlock Stock Panel
            </button>
          </form>
        ) : (
          <div className="stock-body">
            <div className="stock-list">
              {PRODUCTS.map((p) => {
                const ov = draft[p.id] || {};
                const inStock = ov.inStock ?? p.inStock;
                const enabled = ov.enabled ?? p.enabled;
                return (
                  <div className={`stock-row ${!enabled ? 'is-disabled' : ''}`} key={p.id}>
                    <div>
                      <strong>{p.name}</strong>
                      <small>{p.category} · ₹{p.retailPrice}</small>
                    </div>
                    <div className="stock-toggles">
                      <button
                        type="button"
                        className={`stock-pill ${inStock ? 'ok' : 'oos'}`}
                        onClick={() => toggleField(p.id, 'inStock', p.inStock)}
                      >
                        <PackageCheck size={13} />
                        {inStock ? 'In Stock' : 'Out of Stock'}
                      </button>
                      <button
                        type="button"
                        className={`stock-pill ${enabled ? 'ok' : 'hidden'}`}
                        onClick={() => toggleField(p.id, 'enabled', p.enabled)}
                      >
                        {enabled ? <Eye size={13} /> : <EyeOff size={13} />}
                        {enabled ? 'Visible' : 'Disabled'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {statusMsg && <p className="stock-status-note">{statusMsg}</p>}

            <div className="stock-footer">
              <button type="button" className="btn btn-outline" onClick={handleReset}>
                <RotateCcw size={15} /> Reset All
              </button>
              <button type="button" className="btn btn-dark" onClick={handleSave}>
                <Check size={15} /> Save Stock Changes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
