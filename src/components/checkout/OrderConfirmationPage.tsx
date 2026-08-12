import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../lib/utils';
import confetti from 'canvas-confetti';
import { CheckCircle2, Truck, Printer, FileText, ArrowRight, ShieldCheck } from 'lucide-react';

export const OrderConfirmationPage: React.FC = () => {
  const { activeOrderConfirmation, setCurrentPage } = useApp();

  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // Confetti fallback
    }
  }, []);

  if (!activeOrderConfirmation) {
    const isPaystackReturn = new URLSearchParams(window.location.search).get('payment') === 'complete';
    const pendingOrder = localStorage.getItem('tsf_pending_order_number');
    return (
      <div className="bg-zinc-950 text-white min-h-screen py-20 text-center">
        <p className="text-yellow-400 font-black text-xl">{isPaystackReturn ? 'Payment submitted' : 'No recent order found.'}</p>
        {isPaystackReturn && <p className="text-zinc-400 text-sm mt-2">Order {pendingOrder}. We are confirming it with Paystack. Your detailed receipt will arrive by email once verified.</p>}
        <button
          onClick={() => { window.history.replaceState({}, '', window.location.pathname); setCurrentPage('home'); }}
          className="mt-4 bg-yellow-400 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs"
        >
          Return Home
        </button>
      </div>
    );
  }

  const order = activeOrderConfirmation;

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-12 border-b border-zinc-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Top Banner */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center space-y-4 shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-yellow-400 text-zinc-950 flex items-center justify-center mx-auto shadow-lg">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-400">
            Payment Verified & Order Received
          </span>

          <h1 className="text-3xl font-black text-white">
            Thank You For Your Order!
          </h1>

          <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
            Order Reference <span className="font-mono text-yellow-400 font-bold">{order.orderNumber}</span> has been logged. Our print team in Lagos is now inspecting artwork vector resolution and preparing production.
          </p>

          <div className="inline-flex items-center gap-2 bg-zinc-950 px-4 py-2 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Truck className="w-4 h-4 text-yellow-400" />
            <span>Estimated Delivery Date: <strong className="text-white">{order.estimatedDeliveryDate}</strong></span>
          </div>
        </div>

        {/* Order Ticket Details */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="font-extrabold text-base text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-yellow-400" />
              <span>Job Ticket & Invoice</span>
            </h3>
            <span className="text-xs bg-yellow-400/20 text-yellow-400 font-bold px-2.5 py-0.5 rounded">
              {order.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs text-zinc-300">
            <div>
              <p className="text-zinc-500 font-semibold">Delivery Contact:</p>
              <p className="font-bold text-white">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.phone}</p>
              <p>{order.shippingAddress.streetAddress}, {order.shippingAddress.state}</p>
            </div>

            <div>
              <p className="text-zinc-500 font-semibold">Payment Details:</p>
              <p className="font-bold text-white uppercase">{order.paymentMethod}</p>
              <p className="text-zinc-400 font-mono">Ref: {order.paymentReference || 'Bank Transfer'}</p>
            </div>
          </div>

          {/* Items Summary */}
          <div className="space-y-3 border-t border-zinc-800 pt-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Ordered Items</p>
            {order.items.map((it) => (
              <div key={it.id} className="flex justify-between items-center text-xs bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div>
                  <p className="font-bold text-white">{it.isCustom ? it.customDesign?.title : it.product?.name}</p>
                  <p className="text-[11px] text-zinc-400">Color: {it.selectedColor.name} | Qty: {it.quantity}</p>
                </div>
                <span className="font-black text-yellow-400">{formatNaira(it.totalPrice)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-800 pt-3 flex justify-between font-black text-white text-base">
            <span>Amount Paid:</span>
            <span className="text-yellow-400">{formatNaira(order.grandTotal)}</span>
          </div>
        </div>

        {/* Next Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={() => setCurrentPage('account')}
            className="w-full sm:flex-1 bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black py-3.5 rounded-xl text-xs flex items-center justify-center gap-2"
          >
            <span>Track Order In Account Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setCurrentPage('shop')}
            className="w-full sm:flex-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-white font-bold py-3.5 rounded-xl text-xs"
          >
            Continue Browsing Catalog
          </button>
        </div>
      </div>
    </div>
  );
};
