import React from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import { ShieldAlert, Database, Lock, Activity } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12">
      <div className="max-w-4xl space-y-6">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
          Next-Gen <span className="neon-text transition-all duration-500 hover:text-white">Fraud Detection</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          "Due to the unavailability of public UPI fraud datasets, this system uses real-world financial datasets such as PaySim and Credit Card Fraud Dataset to simulate UPI transaction behavior."
        </p>
        <div className="flex justify-center gap-4 mt-8">
          <Link to="/detect" className="bg-dark-glow text-black px-8 py-3 rounded-full font-bold text-lg hover:shadow-[0_0_20px_rgba(56,189,248,0.6)] transition-all duration-300">
            Start Defending
          </Link>
          <Link to="/about" className="bg-dark-card border border-gray-600 px-8 py-3 rounded-full font-bold text-lg hover:bg-gray-800 transition-all duration-300">
            Learn More
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl mt-16 text-left">
        <FeatureCard 
          icon={<ShieldAlert className="w-10 h-10 text-red-500" />}
          title="Anomaly Detection"
          description="Isolating suspicious patterns before they compromise your balance using machine learning."
        />
        <FeatureCard 
          icon={<Database className="w-10 h-10 text-dark-glow" />}
          title="Real Datasets"
          description="Trained on millions of transactions from PaySim to simulate true peer-to-peer transaction risks."
        />
        <FeatureCard 
          icon={<Activity className="w-10 h-10 text-dark-accent" />}
          title="Dynamic Metrics"
          description="Real-time evaluation of model performance (F1, Precision, Recall) using Scikit-Learn."
        />
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <GlassCard className="hover:-translate-y-2 transition-transform duration-300">
    <div className="space-y-4">
      {icon}
      <h3 className="text-xl font-bold text-white">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  </GlassCard>
);

export default Home;
