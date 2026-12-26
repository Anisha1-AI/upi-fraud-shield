import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import { FraudPieChart, TrendLineChart, AmountRiskBarGraph } from '../components/Charts';

const API_URL = 'http://localhost:8000';

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    axios.get(`${API_URL}/history`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setHistory(res.data))
    .catch(() => navigate('/login'));
  }, [navigate]);

  // Aggregate Data for charts
  const fraudCount = history.filter(h => h.result === 'Fraud').length;
  const safeCount = history.length - fraudCount;
  
  const pieData = [
    { name: 'Safe', value: safeCount },
    { name: 'Fraud', value: fraudCount }
  ];

  // For trend line, we take the last 10 transactions
  const trendData = [...history].reverse().slice(-10).map((h, i) => ({
    time: `T-${10 - i}`,
    risk_score: h.probability * 100
  }));

  // Bar graph: grouping amounts (Low, Med, High) to fraud counts. Simplified for demo.
  const amountRiskData = [
    { amountLabel: '< 100', fraud_count: history.filter(h => h.amount < 100 && h.result === 'Fraud').length },
    { amountLabel: '100 - 1000', fraud_count: history.filter(h => h.amount >= 100 && h.amount < 1000 && h.result === 'Fraud').length },
    { amountLabel: '> 1000', fraud_count: history.filter(h => h.amount >= 1000 && h.result === 'Fraud').length },
  ];

  return (
    <div className="max-w-7xl mx-auto py-8">
      <h1 className="text-4xl font-bold text-white mb-8">Security Analytics</h1>
      
      {history.length === 0 ? (
        <GlassCard className="text-center py-20">
          <h2 className="text-2xl text-gray-400">No transaction history found.</h2>
          <p className="text-gray-500 mt-2">Go to the Detect Fraud page to test transactions.</p>
        </GlassCard>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard>
              <h3 className="text-lg font-semibold text-gray-300 mb-4">Risk Distribution</h3>
              <FraudPieChart data={pieData} />
            </GlassCard>
            
            <GlassCard className="lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-300 mb-4">Recent Transaction Risk Trend</h3>
              <TrendLineChart data={trendData} />
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <h3 className="text-lg font-semibold text-gray-300 mb-4">Fraud Cases by Amount</h3>
              <AmountRiskBarGraph data={amountRiskData} />
            </GlassCard>

            <GlassCard>
              <h3 className="text-lg font-semibold text-gray-300 mb-4">Recent Tests</h3>
              <div className="overflow-y-auto max-h-[250px] pr-2 custom-scrollbar">
                {history.slice(0, 10).map((h, i) => (
                  <div key={i} className="flex justify-between items-center p-3 border-b border-gray-700/50 last:border-0 hover:bg-white/5 rounded transition-colors">
                    <div>
                      <p className="font-bold text-white">${h.amount.toFixed(2)} <span className="text-xs text-gray-500 font-normal ml-2">{h.transaction_type}</span></p>
                      <p className="text-xs text-gray-500">{new Date(h.timestamp).toLocaleString()}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${h.result === 'Fraud' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                      {h.result} ({(h.probability * 100).toFixed(0)}%)
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
