import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import { Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { CheckCircle2, Truck, Printer, FileText, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';

export const OrderConfirmationPage: React.FC = () => {
  const { activeOrderConfirmation, setCurrentPage } = useApp();

  const isPaystackReturn = new URLSearchParams(window.location.search).get('payment') === 'complete';
  const reference = new URLSearchParams(window.location.search).get('reference') || '';
  const pendingOrder = localStorage.getItem('tsf_pending_order_number');

  const [verifyState, setVerifyState] = useState<'idle' | 'verifying' | 'verified' | 'pending' | 'error'>('idle');
  const [verifiedOrderNumber, setVerifiedOrderNumber] = useState<string>(pendingOrder || '');
  const [verifyError, setVerifyError] = useState('');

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

  const runVerification = async () => {
    if (!supabase) {
      setVerifyState('error');
      setVerifyError('Payment confirmation is unavailable right now.');
      return;
    }
    setVerifyState('verifying');
    setVerifyError('');
    try {
      const { data, error } = await supabase.functions.invoke('verify-paystack', { body: { reference } });
      if (error) {
        const context = (error as { context?: Response }).context;
        let message = 'Unable to confirm your payment right now.';
        if (context && typeof context.json === 'function') {
          try {
            const body = await context.clone().json();
            message = body?.error || message;
          } catch {
            // keep fallback message
          }
        }
        setVerifyError(message);
        setVerifyState('error');
        return;
      }
      if (data?.ok) {
        setVerifiedOrderNumber(data?.order?.orderNumber || pendingOrder || reference);
        localStorage.removeItem('tsf_pending_order_number');
        window.history.replaceState({}, '', window.location.pathname);
        setVerifyState('verified');
      } else {
        setVerifyState('pending');
      }
    } catch {
      setVerifyState('error');
      setVerifyError('Unable to confirm your payment right now.');
    }
  };

  useEffect(() => {
    if (isPaystackReturn && reference && verifyState === 'idle') {
      runVerification();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaystackReturn, reference, verifyState]);

  const clearReturnState = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setCurrentPage('home');
  };

  if (!activeOrderConfirmation) {
    if (isPaystackReturn) {
      return (
        <div className="bg-zinc-950 text-white min-h-screen py-20 text-center px-4">
          {verifyState === 'verifying' && (
            <div className="max-w-md mx-auto space-y-4">
              <Loader2 className="w-12 h-12 text-yellow-400 mx-auto animate-spin" />
              <p className="text-yellow-400 font-black text-xl">Confirming your payment...</p>
              <p className="text-zinc-400 text-sm">We are verifying your payment with Paystack. This usually takes a few seconds.</p>
            </div>
          )}

          {verifyState === 'verified' && (
            <div className="max-w-md mx-auto space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500 text-zinc-950 flex items-center justify-center mx-auto shadow-lg">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <p className="text-emerald-400 font-black text-xl">Payment Verified & Order Received</p>
                <p className="text-zinc-300 font-bold mt-2">
                  Order <span className="font-mono text-yellow-400">{verifiedOrderNumber}</span> has been confirmed.
                </p>
                <p className="text-zinc-400 text-sm mt-2">
                  Your receipt has been emailed to you, and our print team has been notified. We will contact you as your order progresses.
                </p>
              </div>
              <button
                onClick={() => setCurrentPage('account')}
                className="w-full bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black px-4 py-3 rounded-xl text-sm flex items-center justify-center gap-2"
              >
                Track Order In Account Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={clearReturnState}
                className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-white font-bold px-4 py-3 rounded-xl text-sm"
              >
                Return Home
              </button>
            </div>
          )}

          {verifyState === 'pending' && (
            <div className="max-w-md mx-auto space-y-4">
              <p className="text-yellow-400 font-black text-xl">Payment submitted</p>
              <p className="text-zinc-400 text-sm">
                Order {pendingOrder}. We are still confirming your payment with Paystack. Your detailed receipt will arrive by email once verification completes.
              </p>
              <button
                onClick={runVerification}
                className="inline-flex items-center gap-2 bg-yellow-400 text-zinc-950 font-bold px-5 py-2.5 rounded-xl text-xs"
              >
                <RefreshCw className="w-4 h-4" />
                Check payment status again
              </button>
              <button
                onClick={clearReturnState}
                className="block mx-auto mt-2 bg-zinc-900 border border-zinc-800 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                Return Home
              </button>
            </div>
          )}

          {verifyState === 'error' && (
            <div className="max-w-md mx-auto space-y-4">
              <p className="text-red-400 font-black text-xl">We could not confirm your payment</p>
              <p className="text-zinc-400 text-sm">{verifyError || 'Please try checking again. Your receipt will be emailed as soon as verification completes.'}</p>
              <button
                onClick={runVerification}
                className="inline-flex items-center gap-2 bg-yellow-400 text-zinc-950 font-bold px-5 py-2.5 rounded-xl text-xs"
              >
                <RefreshCw className="w-4 h-4" />
                Try again
              </button>
              <button
                onClick={clearReturnState}
                className="block mx-auto mt-2 bg-zinc-900 border border-zinc-800 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                Return Home
              </button>
            </div>
          )}

          {verifyState === 'idle' && (
            <div className="max-w-md mx-auto space-y-4">
              <p className="text-yellow-400 font-black text-xl">Payment submitted</p>
              <p className="text-zinc-400 text-sm">Order {pendingOrder}. We are confirming it with Paystack. Your detailed receipt will arrive by email once verified.</p>
              <button
                onClick={() => { window.history.replaceState({}, '', window.location.pathname); setCurrentPage('home'); }}
                className="mt-4 bg-yellow-400 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs"
              >
                Return Home
              </button>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="bg-zinc-950 text-white min-h-screen py-20 text-center">
        <p className="text-zinc-400 font-black text-xl">No recent order found.</p>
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