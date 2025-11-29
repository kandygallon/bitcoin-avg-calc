import React, { useState } from 'react';
import { Plus, Trash2, TrendingUp, Calendar, Bitcoin, Calculator, DollarSign, Loader2, Globe } from 'lucide-react';
import { translations } from './translations';

export default function App() {
  const [language, setLanguage] = useState('es'); 
  const t = translations[language]; 

  // Estado para la lista de transacciones
  const [transactions, setTransactions] = useState([]);

  // Estado para el formulario
  const [date, setDate] = useState('');
  const [btcAmount, setBtcAmount] = useState('');
  const [totalSpent, setTotalSpent] = useState(''); // Nuevo estado para el Total Gastado
  const [usdPrice, setUsdPrice] = useState('');
  
  const [isAutoPrice, setIsAutoPrice] = useState(true);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Totales calculados generales
  const totalBTC = transactions.reduce((acc, curr) => acc + parseFloat(curr.btcAmount), 0);
  const totalInvested = transactions.reduce((acc, curr) => acc + (parseFloat(curr.btcAmount) * parseFloat(curr.pricePerCoin)), 0);
  const averagePrice = totalBTC > 0 ? totalInvested / totalBTC : 0;

  // Función para obtener el precio histórico
  const fetchHistoricalPrice = async (selectedDate) => {
    if (!selectedDate) return;
    
    setLoadingPrice(true);
    setErrorMsg('');
    
    try {
      const [year, month, day] = selectedDate.split('-');
      const formattedDate = `${day}-${month}-${year}`;

      const response = await fetch(`https://api.coingecko.com/api/v3/coins/bitcoin/history?date=${formattedDate}`);
      const data = await response.json();

      if (data.market_data && data.market_data.current_price) {
        const price = data.market_data.current_price.usd;
        setUsdPrice(price);
        
        // Si ya hay cantidad, actualizamos el total gastado automáticamente
        if (btcAmount) {
          setTotalSpent((parseFloat(btcAmount) * price).toFixed(2));
        }
      } else {
        setErrorMsg(t.errorNoPrice);
      }
    } catch (error) {
      console.error("Error fetching price:", error);
      setErrorMsg(t.errorApi);
    } finally {
      setLoadingPrice(false);
    }
  };

  const handleDateChange = (e) => {
    const newDate = e.target.value;
    setDate(newDate);
    if (isAutoPrice && newDate) {
      fetchHistoricalPrice(newDate);
    }
  };

  // Manejadores inteligentes de inputs
  
  // 1. Cuando cambia la Cantidad BTC
  const handleBtcAmountChange = (e) => {
    const amount = e.target.value;
    setBtcAmount(amount);

    if (amount && usdPrice) {
      // Si ya hay precio, calculamos el total gastado
      setTotalSpent((parseFloat(amount) * parseFloat(usdPrice)).toFixed(2));
    } else if (amount && totalSpent && !isAutoPrice) {
      // Si hay total gastado pero no precio (y es manual), calculamos precio unitario
      setUsdPrice((parseFloat(totalSpent) / parseFloat(amount)).toFixed(2));
    }
  };

  // 2. Cuando cambia el Total Gastado (Nuevo input)
  const handleTotalSpentChange = (e) => {
    const spent = e.target.value;
    setTotalSpent(spent);

    if (spent && btcAmount) {
      // Calculamos el precio unitario: Total / Cantidad
      const calculatedPrice = parseFloat(spent) / parseFloat(btcAmount);
      setUsdPrice(calculatedPrice.toFixed(2));
    }
  };

  // 3. Cuando cambia el Precio Unitario (Manual)
  const handleUsdPriceChange = (e) => {
    const price = e.target.value;
    setUsdPrice(price);

    if (price && btcAmount) {
      // Calculamos el total gastado: Precio * Cantidad
      setTotalSpent((parseFloat(price) * parseFloat(btcAmount)).toFixed(2));
    }
  };

  const addTransaction = (e) => {
    e.preventDefault();
    if (!date || !btcAmount || !usdPrice) return;

    const newTransaction = {
      id: Date.now(),
      date,
      btcAmount: parseFloat(btcAmount),
      pricePerCoin: parseFloat(usdPrice),
    };

    setTransactions([...transactions, newTransaction]);
    
    // Resetear formulario
    setBtcAmount('');
    setTotalSpent('');
    if (!isAutoPrice) setUsdPrice('');
  };

  const removeTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat(t.locale, { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 font-sans text-slate-800">
      <div className="max-w-4xl mx-auto">
        
        {/* Language Selector Top Bar */}
        <div className="flex justify-end mb-4">
          <div className="bg-white p-1 rounded-lg shadow-sm border border-slate-200 flex gap-1">
            <button 
              onClick={() => setLanguage('es')}
              className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${language === 'es' ? 'bg-orange-100 text-orange-600' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              ES
            </button>
            <button 
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${language === 'en' ? 'bg-orange-100 text-orange-600' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              EN
            </button>
            <button 
              onClick={() => setLanguage('pt')}
              className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${language === 'pt' ? 'bg-orange-100 text-orange-600' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              PT
            </button>
          </div>
        </div>

        {/* Header */}
        <header className="flex items-center justify-center mb-8 gap-3">
          <div className="bg-orange-500 p-3 rounded-full shadow-lg">
            <Bitcoin className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 text-center">{t.title}</h1>
        </header>

        {/* Resumen Principal (Dashboard) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Tarjeta 1: Total BTC */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center">
            <span className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1 text-center">{t.totalBtc}</span>
            <div className="text-3xl font-bold text-orange-500 flex items-center gap-2">
              <Bitcoin className="w-6 h-6" />
              {totalBTC.toFixed(8)}
            </div>
          </div>

          {/* Tarjeta 2: Precio Promedio (La métrica clave) */}
          <div className="bg-slate-900 p-6 rounded-xl shadow-lg border border-slate-700 flex flex-col items-center text-white transform scale-105">
            <span className="text-orange-400 text-sm font-semibold uppercase tracking-wider mb-1 text-center">{t.avgPrice}</span>
            <div className="text-3xl font-bold flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              {formatCurrency(averagePrice)}
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center">{t.avgCostDesc}</p>
          </div>

          {/* Tarjeta 3: Inversión Total */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center">
            <span className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1 text-center">{t.totalInvested}</span>
            <div className="text-3xl font-bold text-green-600 flex items-center gap-2">
              <DollarSign className="w-6 h-6" />
              {formatCurrency(totalInvested)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Formulario de Entrada */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 sticky top-4">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-orange-500" />
                {t.newPurchase}
              </h2>
              
              <form onSubmit={addTransaction} className="space-y-4">
                
                {/* Selector de Modo */}
                <div className="flex bg-slate-100 p-1 rounded-lg mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAutoPrice(true);
                      setTotalSpent(''); // Limpiar al cambiar modo para evitar confusión
                      if(date) fetchHistoricalPrice(date);
                    }}
                    className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${isAutoPrice ? 'bg-white shadow text-orange-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    {t.modeAuto}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAutoPrice(false)}
                    className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${!isAutoPrice ? 'bg-white shadow text-orange-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    {t.modeManual}
                  </button>
                </div>

                {/* Fecha */}
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">{t.dateLabel}</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={handleDateChange}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Cantidad BTC */}
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">{t.amountLabel}</label>
                  <div className="relative">
                    <Bitcoin className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                    <input
                      type="number"
                      step="0.00000001"
                      required
                      placeholder="0.005"
                      value={btcAmount}
                      onChange={handleBtcAmountChange}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Total Gastado (NUEVO CAMPO) */}
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">{t.totalSpentLabel}</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                    <input
                      type="number"
                      step="0.01"
                      required={!isAutoPrice} // Requerido si es manual
                      readOnly={isAutoPrice} // En auto es calculado
                      placeholder={t.totalSpentPlaceholder}
                      value={totalSpent}
                      onChange={handleTotalSpentChange}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none transition-all ${isAutoPrice ? 'bg-slate-100 text-slate-500' : 'bg-white border-slate-300'}`}
                    />
                  </div>
                  {isAutoPrice && btcAmount && usdPrice && (
                    <p className="text-xs text-slate-400 mt-1 italic">{t.calculatedAuto}</p>
                  )}
                </div>

                {/* Precio USD (Precio Unitario) */}
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    {isAutoPrice ? t.priceLabelAuto : t.priceLabelManual}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      step="0.01"
                      required
                      readOnly={isAutoPrice} // En auto siempre es solo lectura
                      placeholder={t.pricePlaceholder}
                      value={usdPrice}
                      onChange={handleUsdPriceChange}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none transition-all ${isAutoPrice ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-300'}`}
                    />
                    {isAutoPrice && loadingPrice && (
                      <div className="absolute right-3 top-2.5">
                        <Loader2 className="w-5 h-5 text-orange-500 animate-spin" />
                      </div>
                    )}
                  </div>
                  {errorMsg && <p className="text-red-500 text-xs mt-1">{errorMsg}</p>}
                  {isAutoPrice && !loadingPrice && usdPrice && (
                    <p className="text-green-600 text-xs mt-K1">{t.priceFound}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loadingPrice}
                  className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Calculator className="w-5 h-5" />
                  {t.calcButton}
                </button>

              </form>
            </div>
          </div>

          {/* Lista de Transacciones */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-700">{t.historyTitle}</h3>
                <span className="text-xs text-slate-500 bg-white px-2 py-1 rounded border">
                  {transactions.length} {t.transactions}
                </span>
              </div>
              
              {transactions.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <Bitcoin className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p>{t.emptyTitle}</p>
                  <p className="text-sm">{t.emptyDesc}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500">
                        <th className="p-4 font-medium">{t.colDate}</th>
                        <th className="p-4 font-medium">{t.colAmount}</th>
                        <th className="p-4 font-medium">{t.colPrice}</th>
                        <th className="p-4 font-medium">{t.colTotal}</th>
                        <th className="p-4 font-medium text-right">{t.colAction}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {transactions.slice().reverse().map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 text-slate-600 whitespace-nowrap">{tx.date}</td>
                          <td className="p-4 font-bold text-slate-800 flex items-center gap-1">
                            <Bitcoin className="w-3 h-3 text-orange-500" />
                            {tx.btcAmount}
                          </td>
                          <td className="p-4 text-slate-600">{formatCurrency(tx.pricePerCoin)}</td>
                          <td className="p-4 font-medium text-slate-800">
                            {formatCurrency(tx.btcAmount * tx.pricePerCoin)}
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => removeTransaction(tx.id)}
                              className="text-slate-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-full transition-all"
                              title={t.delete}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Footer info */}
        <div className="mt-8 text-center text-xs text-slate-400">
          <p>{t.footerApi}</p>
          <p>{t.footerStorage}</p>
        </div>

      </div>
    </div>
  );
}