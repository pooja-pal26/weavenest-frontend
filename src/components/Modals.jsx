import React, { useEffect, useState } from 'react';
import { CloseIcon, ArrowRightIcon } from './Icons';
import { calculateCartTotals, toPriceNumber } from '../utils/pricing';

export function BagDrawer({
  open,
  items,
  summary,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onViewCart,
  onCheckout,
}) {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const { subtotal, freeShippingRemaining, totalCount } = summary || calculateCartTotals(items);
  const couponDiscount = Number(appliedCoupon?.discountAmount || 0);
  const netSubtotal = Math.max(0, subtotal - couponDiscount);

  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    if (!onApplyCoupon) return;
    setCouponError('');
    setCouponBusy(true);
    try {
      const res = await onApplyCoupon(couponInput);
      if (!res?.valid) {
        setCouponError(res?.message || 'Invalid coupon code.');
      } else {
        setCouponInput('');
      }
    } finally {
      setCouponBusy(false);
    }
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={onClose}
    >
      <aside className="side-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2 className="drawer-title">Your Bag ({totalCount})</h2>
          <button type="button" className="drawer-close-btn" aria-label="Close bag" onClick={onClose}>
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="drawer-shipping-banner">
          {freeShippingRemaining === 0
            ? 'You have unlocked complimentary shipping across India.'
            : `Add ₹${freeShippingRemaining.toLocaleString('en-IN')} more for complimentary shipping.`}
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="drawer-empty">
              <p>Your bag is currently empty.</p>
              <button type="button" className="btn-primary-espresso" onClick={onClose}>
                Explore Collection
              </button>
            </div>
          ) : (
            <ul className="drawer-item-list">
              {items.map((item) => {
                const key = item.cartKey || item.id;
                return (
                  <li key={key} className="drawer-item">
                    <img src={item.image} alt={item.title} className="drawer-item-img" />
                    <div className="drawer-item-info">
                      <div className="drawer-item-top">
                        <h3>{item.title}</h3>
                        <button
                          type="button"
                          className="drawer-remove-btn"
                          onClick={() => onRemoveItem(key)}
                        >
                          Remove
                        </button>
                      </div>
                      <p className="drawer-item-sub">{item.subtitle || item.color}</p>
                      <div className="drawer-item-bottom">
                        <span className="qty-fixed-badge">Qty: 1</span>
                        <span className="drawer-item-price">
                          &#8377;{toPriceNumber(item.price).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            {appliedCoupon ? (
              <div className="coupon-applied-pill">
                <span>
                  Code <strong>{appliedCoupon.code}</strong> (&minus;&#8377;
                  {couponDiscount.toLocaleString('en-IN')})
                </span>
                <button
                  type="button"
                  className="btn-link-underline"
                  onClick={() => {
                    setCouponError('');
                    onRemoveCoupon?.();
                  }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <form className="coupon-inline-form" onSubmit={handleCouponSubmit}>
                <input
                  type="text"
                  placeholder="Coupon code (e.g. WELCOME10)"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase());
                    if (couponError) setCouponError('');
                  }}
                  aria-label="Coupon code"
                />
                <button type="submit" disabled={couponBusy}>
                  {couponBusy ? '...' : 'Apply'}
                </button>
              </form>
            )}
            {couponError && <p className="form-error-msg">{couponError}</p>}

            <div className="drawer-subtotal-row">
              <span>Subtotal</span>
              <strong>&#8377;{subtotal.toLocaleString('en-IN')}</strong>
            </div>
            {couponDiscount > 0 && (
              <div className="drawer-subtotal-row coupon-discount-row">
                <span>Coupon ({appliedCoupon.code})</span>
                <strong>&minus;&#8377;{couponDiscount.toLocaleString('en-IN')}</strong>
              </div>
            )}
            {couponDiscount > 0 && (
              <div className="drawer-subtotal-row">
                <span>Estimated Total</span>
                <strong>&#8377;{netSubtotal.toLocaleString('en-IN')}</strong>
              </div>
            )}
            <button
              type="button"
              className="btn-primary-espresso drawer-checkout-btn"
              onClick={onCheckout}
            >
              <span>Proceed to Checkout</span>
              <ArrowRightIcon size={15} />
            </button>
            <button
              type="button"
              className="drawer-view-cart-link"
              onClick={onViewCart}
            >
              View Full Cart
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
