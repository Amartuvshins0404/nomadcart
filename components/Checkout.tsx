
import React, { useState } from 'react';
import { Product, FORMAT_CURRENCY } from '../types';
import { Smartphone, CreditCard, Lock, Calendar, User, ShieldCheck } from 'lucide-react';

interface CheckoutProps {
  cart: Product[];
  onComplete: () => void;
  onCancel: () => void;
}

export const Checkout: React.FC<CheckoutProps> = ({ cart, onComplete, onCancel }) => {
  const [step, setStep] = useState<1 | 2>(1); // Reduced steps: Contact -> Payment
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Card State
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardName, setCardName] = useState('');

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const handleNext = () => {
    if (step === 1) {
       if (phone.length < 8) return alert("Утасны дугаараа зөв оруулна уу (жишээ: 88110000)");
       setStep(2);
    } else if (step === 2) {
       // Mock Card Validation
       if (cardNumber.length < 16 || expiry.length < 5 || cvc.length < 3 || !cardName) {
           return alert("Картын мэдээллээ шалгана уу.");
       }
       
       setLoading(true);
       setTimeout(() => {
        setLoading(false);
        onComplete();
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col">
      <div className="flex-1 max-w-md mx-auto w-full">
        <h1 className="text-2xl font-bold mb-6 text-center">Төлбөр төлөх</h1>

        {/* Steps Indicator */}
        <div className="flex justify-center mb-8 gap-4">
            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-brand-blue' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 ${step >= 1 ? 'border-brand-blue bg-blue-50' : 'border-gray-200'}`}>1</div>
                <span className="font-medium text-sm">Холбоо барих</span>
            </div>
            <div className={`w-8 h-0.5 self-center ${step >= 2 ? 'bg-brand-blue' : 'bg-gray-200'}`} />
             <div className={`flex items-center gap-2 ${step >= 2 ? 'text-brand-blue' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 ${step >= 2 ? 'border-brand-blue bg-blue-50' : 'border-gray-200'}`}>2</div>
                <span className="font-medium text-sm">Төлбөр</span>
            </div>
        </div>

        {/* Step 1: Auth */}
        {step === 1 && (
          <div className="bg-white p-6 rounded-2xl shadow-sm animate-slide-up">
            <h2 className="text-lg font-bold mb-4">Холбоо барих мэдээлэл</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Утасны дугаар</label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="88110000"
                  maxLength={8}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-blue focus:border-transparent text-lg tracking-wide"
                />
              </div>
              <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100 flex gap-3">
                 <div className="bg-blue-100 p-1.5 rounded-full h-fit text-blue-600">
                    <Smartphone size={16} />
                 </div>
                 <div>
                    <p className="text-sm font-bold text-blue-900">Хаяг бөглөх шаардлагагүй!</p>
                    <p className="text-xs text-blue-800 mt-1 leading-relaxed">
                        Төлбөр баталгаажсаны дараа манай хүргэлтийн баг тантай холбогдож хаягийг тань тодруулах болно.
                    </p>
                 </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Payment (Card) */}
        {step === 2 && (
          <div className="bg-white p-6 rounded-2xl shadow-sm animate-slide-up">
            <h2 className="text-lg font-bold mb-6">Найдвартай төлбөр</h2>
            
            <div className="bg-gray-50 p-4 rounded-xl mb-6 flex justify-between items-center border border-gray-100">
              <span className="text-gray-600 font-medium">Нийт дүн</span>
              <span className="font-bold text-xl text-brand-blue">{FORMAT_CURRENCY(total)}</span>
            </div>

            <div className="space-y-5">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Картын дугаар</label>
                    <div className="relative">
                        <CreditCard className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                        <input 
                            type="text" 
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value.replace(/\D/g,'').slice(0, 16))}
                            placeholder="0000 0000 0000 0000"
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-blue font-mono"
                        />
                        <div className="absolute right-3 top-3 flex gap-1">
                           <div className="w-8 h-5 bg-gray-200 rounded"></div>
                           <div className="w-8 h-5 bg-gray-200 rounded"></div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Хугацаа</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                            <input 
                                type="text" 
                                value={expiry}
                                onChange={(e) => {
                                    let v = e.target.value.replace(/\D/g,'');
                                    if(v.length >= 2) v = v.slice(0,2) + '/' + v.slice(2,4);
                                    setExpiry(v);
                                }}
                                placeholder="MM/YY"
                                maxLength={5}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-blue font-mono"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">CVC</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                            <input 
                                type="text" 
                                value={cvc}
                                onChange={(e) => setCvc(e.target.value.replace(/\D/g,'').slice(0, 3))}
                                placeholder="123"
                                maxLength={3}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-blue font-mono"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Эзэмшигчийн нэр</label>
                    <div className="relative">
                        <User className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                        <input 
                            type="text" 
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder="КАРТ ДЭЭРХ НЭР"
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-blue uppercase"
                        />
                    </div>
                </div>
                
                <div className="flex items-center gap-2 justify-center mt-4 text-xs text-gray-400">
                    <ShieldCheck size={14} />
                    <span>Төлбөр SSL нууцлалаар хамгаалагдсан.</span>
                </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 max-w-md mx-auto w-full">
        <button 
          onClick={handleNext}
          disabled={loading}
          className="w-full bg-brand-blue text-white py-4 rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-colors flex justify-center items-center active:scale-95 transform duration-100"
        >
          {loading ? (
             <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          ) : step === 2 ? `Төлөх ${FORMAT_CURRENCY(total)}` : 'Төлбөр төлөх'}
        </button>
        <button onClick={onCancel} className="w-full text-center py-4 text-gray-500 font-medium hover:text-gray-800 transition-colors">
          Болих
        </button>
      </div>
    </div>
  );
};