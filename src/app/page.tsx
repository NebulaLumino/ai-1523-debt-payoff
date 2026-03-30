"use client";
import { useState } from "react";

const STRATEGIES = ["Avalanche (highest interest first)", "Snowball (smallest balance first)", "Hybrid (balance + rate)"];
const DEBT_TYPES = ["Credit Card", "Student Loan", "Auto Loan", "Mortgage", "Personal Loan", "Medical Debt", "HELOC", "Business Debt"];

export default function DebtPayoffPage() {
  const [totalDebt, setTotalDebt] = useState("");
  const [monthlyBudget, setMonthlyBudget] = useState("");
  const [goal, setGoal] = useState("");
  const [strategy, setStrategy] = useState("Avalanche (highest interest first)");
  const [extraMonthlyPayment, setExtraMonthlyPayment] = useState("");
  const [debts, setDebts] = useState([{ name: "", balance: "", rate: "", minimum: "", type: "Credit Card" }]);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const addDebt = () => setDebts([...debts, { name: "", balance: "", rate: "", minimum: "", type: "Credit Card" }]);
  const removeDebt = (i: number) => setDebts(debts.filter((_, idx) => idx !== i));
  const updateDebt = (i: number, field: string, value: string) =>
    setDebts(debts.map((d, idx) => (idx === i ? { ...d, [field]: value } : d)));

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ totalDebt, monthlyBudget, goal, strategy, extraMonthlyPayment, debts }),
      });
      const data = await res.json();
      setOutput(data.output || "No output generated.");
    } catch { setOutput("Error generating payoff strategy."); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-2" style={{ color: "hsl(15deg, 70%, 55%)" }}>AI Debt Payoff Strategy</h1>
          <p className="text-gray-400">Generate amortization schedules and optimal payoff strategies</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-200 mb-3">Debt Overview</h2>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">Total Debt ($)</label>
                  <input type="number" value={totalDebt} onChange={(e) => setTotalDebt(e.target.value)} placeholder="85000" className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">Monthly Budget ($)</label>
                  <input type="number" value={monthlyBudget} onChange={(e) => setMonthlyBudget(e.target.value)} placeholder="1500" className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">Strategy</label>
                  <select value={strategy} onChange={(e) => setStrategy(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm">
                    {STRATEGIES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">Extra Monthly ($)</label>
                  <input type="number" value={extraMonthlyPayment} onChange={(e) => setExtraMonthlyPayment(e.target.value)} placeholder="200" className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide">Financial Goal</label>
                <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Debt-free in 5 years, then invest" className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-semibold text-gray-200">Individual Debts</h2>
                <button onClick={addDebt} className="text-xs px-3 py-1 rounded-lg text-white" style={{ backgroundColor: "hsl(15deg, 70%, 55%)" }}>+ Add Debt</button>
              </div>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {debts.map((d, i) => (
                  <div key={i} className="bg-gray-700/50 border border-gray-600 rounded-lg p-3">
                    <div className="flex gap-2 mb-2">
                      <input value={d.name} onChange={(e) => updateDebt(i, "name", e.target.value)} placeholder="Debt name" className="flex-1 bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs" />
                      <button onClick={() => removeDebt(i)} className="text-red-400 text-xs px-1">✕</button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-xs text-gray-500">Balance</label>
                        <input type="number" value={d.balance} onChange={(e) => updateDebt(i, "balance", e.target.value)} placeholder="$" className="w-full bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500">Rate %</label>
                        <input type="number" value={d.rate} onChange={(e) => updateDebt(i, "rate", e.target.value)} placeholder="19.99" className="w-full bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs" step="0.01" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500">Min Pmt</label>
                        <input type="number" value={d.minimum} onChange={(e) => updateDebt(i, "minimum", e.target.value)} placeholder="$" className="w-full bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs" />
                      </div>
                    </div>
                    <select value={d.type} onChange={(e) => updateDebt(i, "type", e.target.value)} className="w-full mt-2 bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs">
                      {DEBT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={handleGenerate} disabled={loading} className="w-full py-3 rounded-xl font-semibold text-white transition disabled:opacity-50" style={{ backgroundColor: "hsl(15deg, 70%, 55%)" }}>
              {loading ? "Calculating..." : "Generate Payoff Strategy"}
            </button>
          </div>

          <div>
            {output ? (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-200">Payoff Plan</h2>
                  <button onClick={() => navigator.clipboard.writeText(output)} className="text-xs px-3 py-1 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition">📋 Copy</button>
                </div>
                <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono leading-relaxed">{output}</pre>
              </div>
            ) : (
              <div className="bg-gray-800/40 border border-dashed border-gray-700 rounded-2xl p-12 flex items-center justify-center">
                <p className="text-gray-500 text-center">Your debt payoff strategy will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
