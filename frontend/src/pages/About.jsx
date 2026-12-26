import React from 'react';
import GlassCard from '../components/GlassCard';
import { Database, TrendingUp, Layers } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-4xl mx-auto py-12 space-y-8">
      <h1 className="text-4xl font-bold text-center neon-text mb-8">System Architecture & Model Explanation</h1>
      
      <GlassCard className="space-y-6">
        <h2 className="text-2xl font-semibold text-dark-glow flex items-center gap-3">
          <Database className="w-6 h-6" />
          The Dataset Challenge
        </h2>
        <p className="text-gray-300 leading-relaxed">
          This system is strictly trained on the acclaimed <strong>Credit Card Fraud Detection Dataset (Kaggle)</strong>. 
          Due to strict bank confidentiality rules, this real-world dataset does not contain clear-text behavioral features (like location, device, or time of day directly). Instead, it consists of 28 highly anonymized mathematical vectors (V1–V28), created via Principal Component Analysis (PCA).
        </p>
        <p className="text-red-400 font-medium">
          Because a user cannot manually input raw "V22" or "V14" numbers realistically, we designed a sophisticated bridge between front-end behavioral input and the back-end ML model.
        </p>
      </GlassCard>

      <GlassCard className="space-y-6 border border-emerald-900/50">
        <h2 className="text-2xl font-semibold text-emerald-400 flex items-center gap-3">
          <Layers className="w-6 h-6" />
          Statistical Metric Translation (Our Solution)
        </h2>
        <p className="text-gray-300 leading-relaxed">
          Instead of hard-coding fake outcomes, our system does the following during model training:
        </p>
        <ol className="list-decimal pl-6 text-gray-400 space-y-3">
          <li>It calculates the exact <strong>mean (average)</strong> and <strong>standard deviation</strong> of every single V1-V28 parameter for both known <em>Safe</em> transactions and known <em>Fraud</em> transactions in the dataset.</li>
          <li>When you interact with the UI, you provide behavioral context (e.g. "I am on a new device, logging in at 2 AM, sending large sums").</li>
          <li>The API assigns a <strong>Risk Weight</strong> based on these contextual anomalies.</li>
          <li>Using this Risk Weight, the engine dynamically <strong>blends</strong> the Safe distribution means and the Fraud distribution means for all 28 variables, applying a slight randomized deviation.</li>
          <li>This mathematically realistic, dynamically built transaction vector (combined with standard Time and Amount) is then finally passed into the trained <strong>Random Forest Classifier</strong> to obtain a true predictive score.</li>
        </ol>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="space-y-4">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-dark-accent" />
            Machine Learning Pipeline
          </h3>
          <ul className="list-disc pl-5 text-gray-400 space-y-2">
            <li><strong>Preprocessing:</strong> SMOTE to resolve extreme class imbalance (99.8% safe vs 0.2% fraud).</li>
            <li><strong>Scaling:</strong> Scikit-Learn StandardScaler to normalize magnitudes.</li>
            <li><strong>Model:</strong> Random Forest Classifier providing a highly accurate evaluation by mapping the non-linear relationship of our generated vectors.</li>
          </ul>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h3 className="text-xl font-semibold text-white">Dynamic Evaluation Formulas</h3>
          <ul className="space-y-3 font-mono text-xs bg-dark-bg p-4 rounded-lg text-emerald-400 border border-emerald-900/50">
            <li>Accuracy = (TP + TN) / (TP + TN + FP + FN)</li>
            <li>Precision = TP / (TP + FP)</li>
            <li>Recall = TP / (TP + FN)</li>
            <li>F1 Score = 2 × (P × R) / (P + R)</li>
          </ul>
        </GlassCard>
      </div>
    </div>
  );
};

export default About;
