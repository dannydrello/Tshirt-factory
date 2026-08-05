import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ShippingAddress, ShippingMethodType, PaymentMethod } from '../../types';
import { formatNaira } from '../../lib/utils';
import { Lock, ShieldCheck, Truck, Building2, Upload, CreditCard, Check, Banknote } from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const { cart, cartTotal, createOrder, user, showToast } = useApp();

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: user?.fullName || 'Babatunde Adeleke',
    email: user?.email || 'customer@tshirtfactory.ng',
    phone: user?.phone || '+234 803 123 4567',
    streetAddress: user?.savedAddresses[0]?.streetAddress || '14 Admiralty Way, Lekki Phase 1',
    city: user?.savedAddresses[0]?.city || 'Lekki',
    state: user?.savedAddresses[0]?.state || 'Lagos',
    country: 'Nigeria',
  });

  const [shippingMethod, setShippingMethod] = useState<ShippingMethodType>('home-delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');

  // Direct card state
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  // Bank transfer receipt state
  const [bankReceipt, setBankReceipt] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shippingCost = shippingMethod === 'pickup' ? 0 : 2500;
  const grandTotal = cartTotal + shippingCost;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (!address.fullName || !address.email || !address.phone || !address.streetAddress) {
      showToast('Please complete all required address fields', 'error');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const reference = `TSF_${Date.now().toString().slice(-8)}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

      if (paymentMethod === 'card') {
        createOrder({
          shippingAddress: address,
          shippingMethod,
          paymentMethod: 'card',
          paymentReference: reference,
        });
      } else if (paymentMethod === 'bank-transfer') {
        createOrder({
          shippingAddress: address,
          shippingMethod,
          paymentMethod: 'bank-transfer',
          bankReceiptUrl: bankReceipt || 'Direct Bank Transfer Logged',
          paymentReference: reference,
        });
      } else {
        createOrder({
          shippingAddress: address,
          shippingMethod,
          paymentMethod: 'pay-on-delivery',
          paymentReference: reference,
        });
      }
    }, 1000);
  };

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-10 border-b border-zinc-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="border-b border-zinc-800 pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
              <Lock className="w-6 h-6 text-yellow-400" />
              <span>Checkout & Order Payment</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Secured 256-bit encryption. All custom print jobs verified prior to dispatch.
            </p>
          </div>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Contact & Delivery Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Contact Info */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4">
              <h3 className="font-extrabold text-base text-white border-b border-zinc-800 pb-3">
                1. Customer & Delivery Address
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={address.email}
                    onChange={(e) => setAddress({ ...address, email: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">State *</label>
                  <select
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2.5 text-white"
                  >
                    <option value="Lagos">Lagos State</option>
                    <option value="Abuja">Abuja (FCT)</option>
                    <option value="Rivers">Rivers (Port Harcourt)</option>
                    <option value="Oyo">Oyo (Ibadan)</option>
                    <option value="Kano">Kano State</option>
                    <option value="Edo">Edo (Benin City)</option>
                    <option value="Enugu">Enugu State</option>
                    <option value="Delta">Delta State</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-zinc-400 font-semibold mb-1">Street Address *</label>
                  <input
                    type="text"
                    required
                    value={address.streetAddress}
                    onChange={(e) => setAddress({ ...address, streetAddress: e.target.value })}
                    placeholder="e.g. 14 Admiralty Way, Lekki Phase 1"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2.5 text-white"
                  />
                </div>
              </div>
            </div>

            {/* Shipping Method */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4">
              <h3 className="font-extrabold text-base text-white border-b border-zinc-800 pb-3">
                2. Shipping Method
              </h3>

              <div className="grid grid-cols-2 gap-4 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setShippingMethod('home-delivery')}
                  className={`p-4 rounded-2xl border text-left space-y-1 transition-all ${
                    shippingMethod === 'home-delivery'
                      ? 'bg-yellow-400 text-zinc-950 border-yellow-400 shadow-lg'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Truck className="w-5 h-5" />
                    <span>{formatNaira(2500)}</span>
                  </div>
                  <p className="font-extrabold text-sm">Doorstep Home Delivery</p>
                  <p className="text-[11px] opacity-80 font-normal">2 - 4 Business Days Dispatch</p>
                </button>

                <button
                  type="button"
                  onClick={() => setShippingMethod('pickup')}
                  className={`p-4 rounded-2xl border text-left space-y-1 transition-all ${
                    shippingMethod === 'pickup'
                      ? 'bg-yellow-400 text-zinc-950 border-yellow-400 shadow-lg'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Building2 className="w-5 h-5" />
                    <span>FREE</span>
                  </div>
                  <p className="font-extrabold text-sm">Showroom Pickup (Lagos)</p>
                  <p className="text-[11px] opacity-80 font-normal">Plot 12 Commercial Ave, Yaba</p>
                </button>
              </div>
            </div>

            {/* Payment Options */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4">
              <h3 className="font-extrabold text-base text-white border-b border-zinc-800 pb-3">
                3. Payment Method
              </h3>

              <div className="space-y-3 text-xs font-bold">
                {/* Instant Card / Online Payment */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all ${
                    paymentMethod === 'card'
                      ? 'bg-yellow-400/20 border-yellow-400 text-white'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-yellow-400" />
                    <div className="text-left">
                      <p className="font-bold">Instant Credit / Debit Card Payment</p>
                      <p className="text-[11px] text-zinc-400 font-normal">Mastercard, Visa & Verve Card Online Direct Processing</p>
                    </div>
                  </div>
                  {paymentMethod === 'card' && <Check className="w-5 h-5 text-yellow-400" />}
                </button>

                {/* Direct Bank Transfer */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank-transfer')}
                  className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all ${
                    paymentMethod === 'bank-transfer'
                      ? 'bg-blue-600/20 border-blue-500 text-white'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-blue-400" />
                    <div className="text-left">
                      <p className="font-bold">Direct Corporate Bank Transfer</p>
                      <p className="text-[11px] text-zinc-400 font-normal">Zenith Bank & GTBank Corporate Accounts</p>
                    </div>
                  </div>
                  {paymentMethod === 'bank-transfer' && <Check className="w-5 h-5 text-blue-400" />}
                </button>

                {/* Pay on Delivery */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('pay-on-delivery')}
                  className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all ${
                    paymentMethod === 'pay-on-delivery'
                      ? 'bg-emerald-600/20 border-emerald-500 text-white'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Banknote className="w-5 h-5 text-emerald-400" />
                    <div className="text-left">
                      <p className="font-bold">Pay on Delivery / Pickup (POS & Cash)</p>
                      <p className="text-[11px] text-zinc-400 font-normal">Available for Showroom Pickup or Lagos Delivery</p>
                    </div>
                  </div>
                  {paymentMethod === 'pay-on-delivery' && <Check className="w-5 h-5 text-emerald-400" />}
                </button>
              </div>

              {/* Card Details Box */}
              {paymentMethod === 'card' && (
                <div className="bg-zinc-950 border border-yellow-400/30 p-4 rounded-2xl space-y-3 text-xs">
                  <p className="font-bold text-white">Enter Card Information:</p>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Card Number</label>
                    <input
                      type="text"
                      placeholder="5399 0000 0000 0000"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Expiry Date</label>
                      <input
                        type="text"
                        placeholder="11/28"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">CVV / CVC</label>
                      <input
                        type="password"
                        placeholder="123"
                        maxLength={4}
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Bank Transfer Details Box */}
              {paymentMethod === 'bank-transfer' && (
                <div className="bg-zinc-950 border border-blue-500/30 p-4 rounded-2xl space-y-3 text-xs text-zinc-300">
                  <p className="font-bold text-white">Transfer Exact Amount To Official Bank Account:</p>
                  <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800 space-y-2 font-mono text-xs">
                    <div>
                      <p className="text-yellow-400 font-bold">Zenith Bank: 1228394012</p>
                      <p className="text-zinc-300 font-semibold text-[11px] font-sans">Account: T-Shirt Factory Apparel LTD</p>
                    </div>
                    <div className="border-t border-zinc-800 pt-2">
                      <p className="text-yellow-400 font-bold">GTBank: 0192837465</p>
                      <p className="text-zinc-300 font-semibold text-[11px] font-sans">Account: T-Shirt Factory Apparel LTD</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      Upload Payment Receipt / Transfer Ref (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          setBankReceipt(e.target.files[0].name);
                          showToast('Receipt attachment recorded!', 'success');
                        }
                      }}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Order Summary & Pay Action */}
          <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-6 h-fit sticky top-24">
            <h3 className="font-extrabold text-base text-white border-b border-zinc-800 pb-3">
              Order Breakdown
            </h3>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-xs text-zinc-300 border-b border-zinc-800/50 pb-2">
                  <div>
                    <p className="font-bold text-white line-clamp-1">{item.isCustom ? item.customDesign?.title : item.product?.name}</p>
                    <p className="text-[10px] text-zinc-500">Qty: {item.quantity} | {item.selectedColor.name}</p>
                  </div>
                  <span className="font-bold text-white">{formatNaira(item.totalPrice)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-zinc-300 border-t border-zinc-800 pt-3">
              <div className="flex justify-between">
                <span>Cart Subtotal:</span>
                <span className="font-bold text-white">{formatNaira(cartTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping ({shippingMethod === 'pickup' ? 'Pickup' : 'Delivery'}):</span>
                <span className="font-bold text-white">{formatNaira(shippingCost)}</span>
              </div>
              <div className="border-t border-zinc-800 pt-3 flex justify-between font-black text-white text-lg">
                <span>Grand Total:</span>
                <span className="text-yellow-400">{formatNaira(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black py-4 rounded-xl text-base shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Place Order ({formatNaira(grandTotal)})</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

