import React, { useState } from 'react';
import { CreditCard, Lock, ShieldCheck, X, Zap } from 'lucide-react';
import { formatNaira } from '../../lib/utils';

interface FlutterwaveModalProps {
  amount: number;
  email: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (reference: string) => void;
}

export const FlutterwaveModal: React.FC<FlutterwaveModalProps> = ({
  amount,
  email,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const ref = `flw_${Math.random().toString(36).substring(2, 12)}`;
      onSuccess(ref);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="bg-yellow-400 p-4 text-zinc-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 fill-current" />
            <span className="font-extrabold text-sm tracking-wider uppercase">Flutterwave Payment</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-yellow-500 rounded-lg">
            <X className="w-5 h-5 text-zinc-950" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="text-center border-b border-zinc-800 pb-4">
            <p className="text-xs text-zinc-400">Merchant: T-Shirt Factory</p>
            <p className="text-3xl font-black text-white mt-1">{formatNaira(amount)}</p>
            <p className="text-xs text-yellow-400 font-semibold mt-1">{email}</p>
          </div>

          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-3">
            <div className="flex justify-between text-xs text-zinc-300">
              <span>Payment Option:</span>
              <span className="font-bold text-white">Card / Mobile Money / Barter</span>
            </div>
            <div className="flex justify-between text-xs text-zinc-300">
              <span>Security Level:</span>
              <span className="font-bold text-emerald-400">256-bit SSL Encrypted</span>
            </div>
          </div>

          <button
            onClick={handlePay}
            disabled={isProcessing}
            className="w-full bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            {isProcessing ? (
              <div className="w-5 h-5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>Complete {formatNaira(amount)} Checkout</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
