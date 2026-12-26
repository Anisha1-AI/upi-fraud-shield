import React, { useState, useEffect } from 'react';
import axios from 'axios';
import GlassCard from '../components/GlassCard';
import { Upload, Brain, ShieldAlert, AlertTriangle, CheckCircle, Info } from 'lucide-react';

const API_URL = 'http://localhost:8000';

const DetectFraud = () => {
  const [file, setFile] = useState(null);
  const [trainingStatus, setTrainingStatus] = useState('');
  const [metrics, setMetrics] = useState(null);
  
  const [formData, setFormData] = useState({
    amount: '', 
    transaction_date: new Date().toISOString().split('T')[0],
    transaction_time: '12:00', 
    transaction_frequency: '1', 
    location: '0', 
    device: '0',
    receiver_type: 'Individual'
  });
  
  const [prediction, setPrediction] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/metrics`).then(res => {
      if (res.data.accuracy) setMetrics(res.data);
    }).catch(() => {});
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleTrainUser = async () => {
    setTrainingStatus('Translating and structuring your personal historical data... Please wait.');
    try {
      const data = new FormData();
      if (file) {
        data.append('file', file);
      }
      
      const config = {
        headers: {
          ...getHeaders(),
          'Content-Type': 'multipart/form-data'
        }
      };

      const res = await axios.post(`${API_URL}/train-user`, data, config);
      setMetrics(res.data.metrics);
      setTrainingStatus('Your personalized historical model is compiled and active!');
    } catch (err) {
      setTrainingStatus(err.response?.data?.detail || 'Training failed. Are you logged in?');
    }
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    try {
      const parsedData = {
        amount: parseFloat(formData.amount),
        transaction_date: formData.transaction_date,
        transaction_time: formData.transaction_time,
        transaction_frequency: parseInt(formData.transaction_frequency),
        location: parseInt(formData.location),
        device: parseInt(formData.device),
        receiver_type: formData.receiver_type
      };
      
      const res = await axios.post(`${API_URL}/predict`, parsedData, { headers: getHeaders() });
      setPrediction(res.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Prediction failed. Are you logged in?');
    }
  };

  const getStatusDisplay = (status) => {
    if (status === 'SAFE') return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500', icon: <CheckCircle /> };
    if (status === 'SUSPICIOUS') return { color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500', icon: <AlertTriangle /> };
    return { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500', icon: <ShieldAlert /> };
  };

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-12">
      <h1 className="text-4xl font-bold text-center neon-text">Fraud Target Analysis</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* SECTION 1: Model Training */}
        <div className="space-y-6">
          <GlassCard>
            <div className="flex items-center space-x-3 mb-6">
              <Brain className="w-8 h-8 text-dark-accent" />
              <h2 className="text-2xl font-bold text-white">1. Active Model Check</h2>
            </div>
            
            <div className="space-y-4">
              <p className="text-sm text-gray-400">The global fraud registry is active. You may inject your personal history locally.</p>
              
              <div className="border border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-dark-glow transition-colors bg-dark-bg">
                 <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                 <p className="text-sm text-gray-300 mb-2">Upload Custom Transaction History (Optional)</p>
                 <input 
                   type="file" 
                   accept=".csv"
                   onChange={(e) => setFile(e.target.files[0])}
                   className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-dark-glow file:text-black hover:file:bg-opacity-80"
                 />
                 {file && <p className="text-xs text-emerald-400 mt-2">File selected: {file.name}</p>}
              </div>

              <button 
                onClick={handleTrainUser}
                className="w-full bg-dark-bg border border-gray-600 hover:border-dark-accent text-white py-3 rounded-lg transition-all"
              >
                Train Personalized Model
              </button>

              {trainingStatus && (
                <p className="text-center text-sm font-medium text-emerald-400 mt-4">{trainingStatus}</p>
              )}
            </div>
          </GlassCard>

          {metrics && (
            <GlassCard>
              <h3 className="text-xl font-bold text-white mb-4">Latest Compiled Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                <MetricBox label="Accuracy" value={(metrics.accuracy * 100).toFixed(2) + '%'} />
                <MetricBox label="F1 Score" value={metrics.f1_score.toFixed(4)} />
                <MetricBox label="Precision" value={metrics.precision.toFixed(4)} />
                <MetricBox label="Recall" value={metrics.recall.toFixed(4)} />
                {metrics.roc_auc !== undefined && (
                  <MetricBox label="ROC AUC" value={metrics.roc_auc.toFixed(4)} />
                )}
                {metrics.confusion_matrix && (
                  <div className="bg-dark-bg p-3 rounded-lg border border-gray-700 text-center flex flex-col items-center justify-center">
                    <p className="text-xs text-gray-400 uppercase tracking-wide">Confusion Matrix</p>
                    <div className="text-sm font-mono text-white mt-1">
                      <div>[{metrics.confusion_matrix[0][0]}, {metrics.confusion_matrix[0][1]}]</div>
                      <div>[{metrics.confusion_matrix[1][0]}, {metrics.confusion_matrix[1][1]}]</div>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-400 mt-4 text-center">Engine: <span className="text-dark-glow">{metrics.model_name}</span></p>
            </GlassCard>
          )}
        </div>

        {/* SECTION 2: Fraud Detection Form */}
        <GlassCard>
          <div className="flex items-center space-x-3 mb-6">
            <ShieldAlert className="w-8 h-8 text-dark-glow" />
            <h2 className="text-2xl font-bold text-white">2. Behavioral Risk Input</h2>
          </div>

          <form onSubmit={handlePredict} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-gray-400 mb-1 text-sm">Transaction Amount</label>
                <input required type="number" step="0.01" min="0" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="form-input" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 mb-1 text-sm">Date</label>
                <input required type="date" value={formData.transaction_date} onChange={e => setFormData({...formData, transaction_date: e.target.value})} className="form-input" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 text-sm">Time</label>
                <input required type="time" value={formData.transaction_time} onChange={e => setFormData({...formData, transaction_time: e.target.value})} className="form-input" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 mb-1 text-sm">Tx Frequency (Last 24h)</label>
                <input required type="number" min="0" value={formData.transaction_frequency} onChange={e => setFormData({...formData, transaction_frequency: e.target.value})} className="form-input" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 text-sm">Location</label>
                <select value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="form-input">
                  <option value="0">Same Location</option>
                  <option value="1">Different Location</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 mb-1 text-sm">Device Profile</label>
                <select value={formData.device} onChange={e => setFormData({...formData, device: e.target.value})} className="form-input">
                  <option value="0">Recognized/Usual Device</option>
                  <option value="1">New/Unknown Signature</option>
                </select>
              </div>
              
              <div>
                <label className="block text-gray-400 mb-1 text-sm">Receiver Type</label>
                <select value={formData.receiver_type} onChange={e => setFormData({...formData, receiver_type: e.target.value})} className="form-input">
                  <option value="Individual">Individual (Known Contact)</option>
                  <option value="New Payee">New Payee (First Time)</option>
                  <option value="Merchant">Standard Merchant</option>
                  <option value="Suspicious Merchant">High-Risk Merchant</option>
                </select>
              </div>
            </div>

            <button type="submit" className="w-full bg-dark-glow hover:bg-opacity-80 text-black font-bold py-3 mt-4 rounded-lg transition-all duration-300">
              Run ML Diagnostics
            </button>
          </form>

          {prediction && (() => {
            const disp = getStatusDisplay(prediction.status);
            return (
              <div className={`mt-8 p-6 rounded-xl border flex flex-col space-y-4 ${disp.bg} ${disp.border}`}>
                
                <div className="flex items-center justify-between border-b border-gray-700/50 pb-4">
                  <div>
                     <h3 className={`text-3xl font-black uppercase tracking-widest flex items-center gap-2 ${disp.color}`}>
                       {disp.icon} 
                       {prediction.status}
                     </h3>
                     <p className="text-gray-300 font-medium text-sm mt-1">
                       Probability Score: <span className="text-white">{(prediction.probability * 100).toFixed(1)}%</span>
                     </p>
                  </div>
                </div>

                <div className="space-y-2">
                   <h4 className="flex items-center text-gray-300 text-sm font-semibold mb-2">
                     <Info className="w-4 h-4 mr-2" />
                     Analytical Diagnostics
                   </h4>
                   {prediction.explanations.map((exp, idx) => (
                     <div key={idx} className="bg-dark-bg/50 px-3 py-2 rounded border border-gray-700 text-xs text-gray-300">
                        • {exp}
                     </div>
                   ))}
                   {prediction.explanations.length === 0 && (
                     <p className="text-xs text-emerald-400 italic">No behavioral anomalies identified.</p>
                   )}
                </div>

              </div>
            );
          })()}
        </GlassCard>

      </div>
    </div>
  );
};

const MetricBox = ({ label, value }) => (
  <div className="bg-dark-bg p-3 rounded-lg border border-gray-700 text-center">
    <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
    <p className="text-xl font-bold text-white mt-1">{value}</p>
  </div>
);

export default DetectFraud;
