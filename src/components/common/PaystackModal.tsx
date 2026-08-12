import React, { useState } from 'react';
import { CreditCard, CheckCircle2, Lock, ShieldCheck, X, Building2, Smartphone } from 'lucide-react';
import { formatNaira } from '../../lib/utils';

interface PaystackModalProps {
  amount: number;
  email: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (reference: string) => void;
}

export const PaystackModal: React.FC<PaystackModalProps> = ({
  amount,
  email,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [tab, setTab] = useState<'card' | 'bank' | 'ussd'>('card');
  const [cardNumber, setCardNumber] = useState('5399 4100 8921 3410');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvc, setCardCvc] = useState('321');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const ref = `pstk_${Math.random().toString(36).substring(2, 12)}`;
      onSuccess(ref);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-emerald-600 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4" />
            <span className="font-extrabold text-sm tracking-wider uppercase">Paystack Checkout</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-emerald-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="text-center border-b border-zinc-800 pb-4">
            <p className="text-xs text-zinc-400">Paying T-Shirt Factory Nigeria</p>
            <p className="text-3xl font-black text-white mt-1">{formatNaira(amount)}</p>
            <p className="text-xs text-emerald-400 font-medium mt-1">{email}</p>
          </div>

          {/* Payment Tabs */}
          <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setTab('card')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                tab === 'card' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Card</span>
            </button>
            <button
              onClick={() => setTab('bank')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                tab === 'bank' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Bank</span>
            </button>
            <button
              onClick={() => setTab('ussd')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                tab === 'ussd' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>USSD</span>
            </button>
          </div>

          {tab === 'card' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Card Number</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Expiry Date</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">CVC / CVV</label>
                  <input
                    type="password"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'bank' && (
            <div className="bg-zinc-950 p-4 rounded-xl text-xs space-y-2 text-zinc-300">
              <p className="font-bold text-white">Pay via Direct Bank Transfer</p>
              <p>Account Name: T-Shirt Factory Paystack Checkout</p>
              <p className="font-mono text-yellow-400 text-sm font-bold">Wema Bank: 0293819283</p>
              <p className="text-[11px] text-zinc-400">Account expires in 30 minutes. Automated instant confirmation.</p>
            </div>
          )}

          {tab === 'ussd' && (
            <div className="bg-zinc-950 p-4 rounded-xl text-xs space-y-2 text-zinc-300 text-center">
              <p className="font-bold text-white">Dial USSD Code on Mobile Phone</p>
              <p className="font-mono text-emerald-400 text-lg font-bold">*737*50*0000#</p>
              <p className="text-[11px] text-zinc-400">GTBank / Zenith / Access USSD Gateway</p>
            </div>
          )}

          <button
            onClick={handlePay}
            disabled={isProcessing}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            {isProcessing ? (
              <div className="w-5 h-5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>Pay {formatNaira(amount)} Now</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
