import React, { useState } from 'react';
import { X, Scale, DollarSign, ShieldAlert, Award, Sparkles, TrendingUp } from 'lucide-react';

interface KeyProvision {
  section: string;
  title: string;
  description: string;
}

interface BillAnalysis {
  title: string;
  sponsor: string;
  fiscalImpact: string;
  legalRisk: string;
  auditScore: number;
  executiveSummary: string;
  keyProvisions: KeyProvision[];
}

interface BillListItem {
  id: string;
  title: string;
  sponsor: string;
  analysis: BillAnalysis;
}

interface CompareBillsModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableBills: BillListItem[];
  defaultBill1Id?: string;
  defaultBill2Id?: string;
}

export default function CompareBillsModal({
  isOpen,
  onClose,
  availableBills,
  defaultBill1Id,
  defaultBill2Id
}: CompareBillsModalProps) {
  // Initialize with selected bills or default to first two available
  const [bill1Id, setBill1Id] = useState<string>(
    defaultBill1Id || (availableBills[0]?.id || '')
  );
  const [bill2Id, setBill2Id] = useState<string>(
    defaultBill2Id || (availableBills[1]?.id || availableBills[0]?.id || '')
  );

  if (!isOpen) return null;

  const bill1 = availableBills.find((b) => b.id === bill1Id);
  const bill2 = availableBills.find((b) => b.id === bill2Id);

  // Helper to score the legal risk for comparison
  const getRiskScore = (risk: string) => {
    switch (risk?.toUpperCase()) {
      case 'LOW':
        return 1;
      case 'MODERATE':
        return 2;
      case 'HIGH':
        return 3;
      default:
        return 2;
    }
  };

  // Comparative helper values
  const scoreDiff =
    bill1 && bill2 ? bill1.analysis.auditScore - bill2.analysis.auditScore : 0;
  
  const b1RiskScore = bill1 ? getRiskScore(bill1.analysis.legalRisk) : 2;
  const b2RiskScore = bill2 ? getRiskScore(bill2.analysis.legalRisk) : 2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in" id="compare-modal-overlay">
      <div 
        className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-6xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden font-sans"
        id="compare-modal-container"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-900 bg-zinc-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600/10 border border-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Side-by-Side Legislative Comparison</h2>
              <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Compare Provisions, Fiscal Impact &amp; Legal Audits</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white hover:bg-zinc-800 active:scale-95 transition-all cursor-pointer"
            id="close-compare-modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Selection Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6 py-4 bg-zinc-900/40 border-b border-zinc-900" id="compare-selectors">
          {/* Bill 1 Selector */}
          <div className="space-y-1.5">
            <label className="text-[9px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
              Primary Legislation (Left Column)
            </label>
            <select
              value={bill1Id}
              onChange={(e) => setBill1Id(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500 text-xs text-zinc-200 rounded-lg p-2.5 outline-none font-sans cursor-pointer"
              id="select-compare-1"
            >
              {availableBills.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>

          {/* Bill 2 Selector */}
          <div className="space-y-1.5">
            <label className="text-[9px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
              Comparing Legislation (Right Column)
            </label>
            <select
              value={bill2Id}
              onChange={(e) => setBill2Id(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500 text-xs text-zinc-200 rounded-lg p-2.5 outline-none font-sans cursor-pointer"
              id="select-compare-2"
            >
              {availableBills.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[#09090b]" id="compare-modal-content">
          {bill1 && bill2 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-zinc-900">
              
              {/* ================= COLUMN 1 (BILL 1) ================= */}
              <div className="space-y-6 md:pr-4" id="compare-col-1">
                {/* Meta details */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider">
                      PRIMARY
                    </span>
                    <span className="text-[10px] text-zinc-500 font-mono">ID: {bill1.id.toUpperCase()}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white tracking-tight">{bill1.analysis.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1">Sponsor: <span className="text-zinc-300 font-medium">{bill1.analysis.sponsor}</span></p>
                </div>

                {/* Scorecards Row */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Fiscal Card */}
                  <div className="bg-zinc-950/60 border border-zinc-900 p-3 rounded-xl flex flex-col justify-between h-20 shadow-inner">
                    <span className="text-[9px] uppercase text-zinc-500 font-mono tracking-wider block">Fiscal Impact</span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-bold text-indigo-400">{bill1.analysis.fiscalImpact}</span>
                      <DollarSign className="w-3.5 h-3.5 text-zinc-600" />
                    </div>
                  </div>

                  {/* Risk Card */}
                  <div className="bg-zinc-950/60 border border-zinc-900 p-3 rounded-xl flex flex-col justify-between h-20 shadow-inner">
                    <span className="text-[9px] uppercase text-zinc-500 font-mono tracking-wider block">Legal Risk</span>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-mono font-bold ${
                        bill1.analysis.legalRisk === 'HIGH' ? 'text-red-400' :
                        bill1.analysis.legalRisk === 'MODERATE' ? 'text-amber-400' : 'text-emerald-400'
                      }`}>{bill1.analysis.legalRisk}</span>
                      {b1RiskScore < b2RiskScore && (
                        <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 rounded font-sans uppercase font-semibold">Lower</span>
                      )}
                    </div>
                  </div>

                  {/* Audit Quality Score */}
                  <div className="bg-zinc-950/60 border border-zinc-900 p-3 rounded-xl flex flex-col justify-between h-20 shadow-inner">
                    <span className="text-[9px] uppercase text-zinc-500 font-mono tracking-wider block">Audit Score</span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-bold text-emerald-400">{bill1.analysis.auditScore}/100</span>
                      {scoreDiff > 0 && (
                        <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 rounded font-sans uppercase font-semibold">+{scoreDiff}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* AI Executive Summary */}
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono tracking-widest text-zinc-400 font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    Executive Summary
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                    {bill1.analysis.executiveSummary}
                  </p>
                </div>

                {/* Key Provisions */}
                <div className="space-y-3">
                  <div className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 font-bold">
                    Key Provisions Side-by-Side
                  </div>
                  <div className="space-y-3">
                    {bill1.analysis.keyProvisions.map((prov, idx) => (
                      <div key={idx} className="bg-zinc-950/80 p-3.5 rounded-lg border border-zinc-900 hover:border-zinc-800 transition-all">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[9px] font-mono text-indigo-400 font-bold bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">
                            {prov.section}
                          </span>
                          <span className="text-[8px] text-zinc-600 font-mono uppercase">Provision #{idx+1}</span>
                        </div>
                        <h4 className="text-xs font-semibold text-zinc-200">{prov.title}</h4>
                        <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">{prov.description}</p>
                      </div>
                    ))}
                    {bill1.analysis.keyProvisions.length === 0 && (
                      <p className="text-xs text-zinc-600 italic">No explicit provisions indexed for this draft.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* ================= COLUMN 2 (BILL 2) ================= */}
              <div className="space-y-6 md:pl-8 pt-6 md:pt-0" id="compare-col-2">
                {/* Meta details */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 border border-zinc-700 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider">
                      COMPARISON
                    </span>
                    <span className="text-[10px] text-zinc-500 font-mono">ID: {bill2.id.toUpperCase()}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white tracking-tight">{bill2.analysis.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1">Sponsor: <span className="text-zinc-300 font-medium">{bill2.analysis.sponsor}</span></p>
                </div>

                {/* Scorecards Row */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Fiscal Card */}
                  <div className="bg-zinc-950/60 border border-zinc-900 p-3 rounded-xl flex flex-col justify-between h-20 shadow-inner">
                    <span className="text-[9px] uppercase text-zinc-500 font-mono tracking-wider block">Fiscal Impact</span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-bold text-indigo-400">{bill2.analysis.fiscalImpact}</span>
                      <DollarSign className="w-3.5 h-3.5 text-zinc-600" />
                    </div>
                  </div>

                  {/* Risk Card */}
                  <div className="bg-zinc-950/60 border border-zinc-900 p-3 rounded-xl flex flex-col justify-between h-20 shadow-inner">
                    <span className="text-[9px] uppercase text-zinc-500 font-mono tracking-wider block">Legal Risk</span>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-mono font-bold ${
                        bill2.analysis.legalRisk === 'HIGH' ? 'text-red-400' :
                        bill2.analysis.legalRisk === 'MODERATE' ? 'text-amber-400' : 'text-emerald-400'
                      }`}>{bill2.analysis.legalRisk}</span>
                      {b2RiskScore < b1RiskScore && (
                        <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 rounded font-sans uppercase font-semibold">Lower</span>
                      )}
                    </div>
                  </div>

                  {/* Audit Quality Score */}
                  <div className="bg-zinc-950/60 border border-zinc-900 p-3 rounded-xl flex flex-col justify-between h-20 shadow-inner">
                    <span className="text-[9px] uppercase text-zinc-500 font-mono tracking-wider block">Audit Score</span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-bold text-emerald-400">{bill2.analysis.auditScore}/100</span>
                      {scoreDiff < 0 && (
                        <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 rounded font-sans uppercase font-semibold">+{Math.abs(scoreDiff)}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* AI Executive Summary */}
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono tracking-widest text-zinc-400 font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    Executive Summary
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                    {bill2.analysis.executiveSummary}
                  </p>
                </div>

                {/* Key Provisions */}
                <div className="space-y-3">
                  <div className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 font-bold">
                    Key Provisions Side-by-Side
                  </div>
                  <div className="space-y-3">
                    {bill2.analysis.keyProvisions.map((prov, idx) => (
                      <div key={idx} className="bg-zinc-950/80 p-3.5 rounded-lg border border-zinc-900 hover:border-zinc-800 transition-all">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[9px] font-mono text-indigo-400 font-bold bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">
                            {prov.section}
                          </span>
                          <span className="text-[8px] text-zinc-600 font-mono uppercase">Provision #{idx+1}</span>
                        </div>
                        <h4 className="text-xs font-semibold text-zinc-200">{prov.title}</h4>
                        <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">{prov.description}</p>
                      </div>
                    ))}
                    {bill2.analysis.keyProvisions.length === 0 && (
                      <p className="text-xs text-zinc-600 italic">No explicit provisions indexed for this draft.</p>
                    )}
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center py-12 text-zinc-500 text-xs">
              Select two bills to generate side-by-side comparative analysis.
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-zinc-900 bg-zinc-950 flex justify-between items-center" id="compare-modal-footer">
          <div className="flex items-center gap-2 text-[10px] text-zinc-500">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span>Interactive analytics are powered directly by current assembly databases.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-xs font-medium text-zinc-300 transition-colors cursor-pointer"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
}
