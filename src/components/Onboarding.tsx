import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Key, Award, ArrowRight, ShieldCheck, Check, Sparkles, BookOpen } from 'lucide-react';
import { StudyGoal } from '../types';
import { setStoredGeminiKey, testGeminiConnection } from '../utils/gemini';
import AwareWolfLogo from './AwareWolfLogo';

interface OnboardingProps {
  onComplete: (goal: StudyGoal, apiKey: string) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [targetYear, setTargetYear] = useState('2026');
  const [userName, setUserName] = useState('Ray');
  const [dailyMinutes, setDailyMinutes] = useState(60);
  const [apiKey, setApiKey] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'failed' | null>(null);

  const handleTestKey = async () => {
    if (!apiKey) return;
    setTesting(true);
    setTestResult(null);
    const success = await testGeminiConnection(apiKey);
    setTesting(false);
    setTestResult(success ? 'success' : 'failed');
  };

  const handleFinish = () => {
    onComplete(
      {
        targetYear,
        focusArea: 'Indian Polity & Constitution',
        dailyTargetMinutes: Number(dailyMinutes),
        userName,
      },
      apiKey
    );
  };

  const stepsContent = [
    // Step 0: Welcome
    <div key="welcome" className="space-y-5 text-center">
      <div className="flex justify-center">
        <AwareWolfLogo size="xl" showLabel />
      </div>
      <div className="space-y-1">
        <h1 className="text-2xl font-serif font-bold tracking-tight text-[var(--t1)]">
          CSE<span className="text-[var(--gd)]">Guide</span> & AwareWolf AI
        </h1>
        <p className="text-[11px] text-[var(--gd)] font-mono uppercase tracking-wider font-extrabold">
          UPSC Civil Services Examination Academy
        </p>
      </div>
      <p className="text-[var(--t2)] text-xs font-serif italic max-w-md mx-auto leading-relaxed">
        "Siddhim Sansthanam Ch" — The path of scholarship, discipline, and systematic preparation.
      </p>
      <div className="max-w-md mx-auto bg-[var(--ra)]/60 p-4 rounded-2xl border border-[var(--bd)] text-[var(--t1)] text-left space-y-2.5 shadow-xs">
        <p className="text-xs leading-relaxed text-[var(--t2)] font-serif">
          Welcome to your personal <strong>UPSC Civil Services Examination</strong> companion. CSEGuide is a browser-secure study workspace engineered with <strong>AwareWolf AI</strong> for active recall, Leitner memory cycles, and instant syllabus analysis.
        </p>
        <div className="flex items-center gap-2 text-[var(--gd)] text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 shrink-0 text-[var(--gd)]" />
          <span>No Server Backend — Your studies and API keys remain 100% private in browser storage.</span>
        </div>
      </div>
    </div>,

    // Step 1: Syllabus & Goals
    <div key="goals" className="space-y-4 text-left">
      <div className="flex items-center gap-3 border-b border-[var(--bd)]/60 pb-3">
        <div className="p-2 rounded-xl bg-[var(--ra)] text-[var(--gd)] border border-[var(--bd)]">
          <Award className="w-6 h-6 text-[var(--gd)]" />
        </div>
        <div>
          <h2 className="text-lg font-serif font-bold text-[var(--t1)]">Configure Your Aspirations</h2>
          <p className="text-[10px] text-[var(--t3)] font-mono uppercase tracking-wider font-bold">Personalized UPSC Study Parameters</p>
        </div>
      </div>
      <p className="text-xs text-[var(--t2)] font-serif leading-relaxed">
        Setting clear micro-targets establishes the daily rigor required to master the Prelims, Mains, and Interview stages.
      </p>
      
      <div className="space-y-3.5 pt-1">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider font-mono text-[var(--t2)] mb-1">Target UPSC Attempt Year</label>
          <select 
            className="w-full bg-[var(--bg)] border border-[var(--bd)] rounded-xl p-2.5 text-xs text-[var(--t1)] focus:outline-none focus:ring-2 focus:ring-[var(--gd)] font-sans"
            value={targetYear}
            onChange={(e) => setTargetYear(e.target.value)}
          >
            <option value="2026">CSE 2026 (Active preparation)</option>
            <option value="2027">CSE 2027 (Long-term planner)</option>
            <option value="2028">CSE 2028+ (Foundation program)</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider font-mono text-[var(--t2)] mb-1">Your Name / Aspirant Handle</label>
          <input 
            type="text"
            className="w-full bg-[var(--bg)] border border-[var(--bd)] rounded-xl p-2.5 text-xs text-[var(--t1)] focus:outline-none focus:ring-2 focus:ring-[var(--gd)] font-sans"
            placeholder="e.g. Ray, Alex, Sam"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider font-mono text-[var(--t2)] mb-1">Daily Study Target</label>
          <div className="flex items-center gap-3">
            <input 
              type="range"
              min="15"
              max="240"
              step="15"
              className="flex-1 accent-[var(--gd)]"
              value={dailyMinutes}
              onChange={(e) => setDailyMinutes(Number(e.target.value))}
            />
            <span className="bg-[var(--gd)] text-[var(--bg)] text-xs font-mono font-bold px-3 py-1.5 rounded-xl border border-[var(--gd)] min-w-[80px] text-center shadow-xs">
              {dailyMinutes} Min
            </span>
          </div>
          <span className="text-[10px] text-[var(--t3)] italic block mt-1 font-serif">Recommended: 60-120 minutes of high-focus active reading per day.</span>
        </div>
      </div>
    </div>,

    // Step 2: Gemini Setup
    <div key="api" className="space-y-3.5 text-left">
      <div className="flex items-center gap-3 border-b border-[var(--bd)]/60 pb-3">
        <div className="p-2 rounded-xl bg-[var(--ra)] text-[var(--gd)] border border-[var(--bd)]">
          <Key className="w-6 h-6 text-[var(--gd)]" />
        </div>
        <div>
          <h2 className="text-lg font-serif font-bold text-[var(--t1)]">Activate AwareWolf AI Copilot</h2>
          <p className="text-[10px] text-[var(--gd)] font-mono uppercase tracking-wider font-bold">Google Gemini 3.5 Flash Integration</p>
        </div>
      </div>
      <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
        CSEGuide utilizes Google Gemini 3.5 Flash to generate instant UPSC briefs, Mains answer breakdowns, Leitner flashcards, and Socratic mentoring. 
      </p>

      <div className="bg-[var(--ra)] border border-[var(--gd)]/40 p-3 rounded-2xl text-xs text-[var(--t2)] space-y-1 font-sans">
        <p className="font-bold text-[var(--gd)] flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--gd)]" />
          <span>Privacy & API Key Protection:</span>
        </p>
        <p className="text-[11px] leading-relaxed text-[var(--t2)]">Your API key is stored exclusively inside your browser's local storage and sent directly to Google Gemini APIs. You can modify or revoke it anytime in Settings.</p>
      </div>

      <div className="space-y-2.5 pt-1">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider font-mono text-[var(--t2)] mb-1">Gemini API Key</label>
          <div className="flex gap-2">
            <input 
              type="password"
              className="flex-1 bg-[var(--bg)] border border-[var(--bd)] rounded-xl p-2.5 text-xs text-[var(--t1)] focus:outline-none focus:ring-2 focus:ring-[var(--gd)] font-mono"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setTestResult(null);
              }}
            />
            <button
              onClick={handleTestKey}
              disabled={!apiKey || testing}
              className="bg-[var(--gd)] hover:opacity-90 text-[var(--bg)] text-xs font-mono font-bold px-3 py-1.5 rounded-xl transition duration-200 disabled:opacity-50 cursor-pointer flex items-center gap-1"
            >
              {testing ? 'Verifying...' : 'Test Key'}
            </button>
          </div>
        </div>

        {testResult === 'success' && (
          <div className="p-2.5 bg-green-500/10 border border-green-500/40 text-green-700 dark:text-green-300 text-xs rounded-xl flex items-center gap-2 font-sans">
            <Check className="w-4 h-4 text-green-600 shrink-0" />
            <span>Connection verified successfully! AwareWolf AI Copilot is operational.</span>
          </div>
        )}

        {testResult === 'failed' && (
          <div className="p-2.5 bg-red-500/10 border border-red-500/40 text-red-700 dark:text-red-300 text-xs rounded-xl font-sans">
            <span>Authentication failed. Please verify the API key and retry, or proceed to workspace first.</span>
          </div>
        )}

        <div className="text-center pt-1">
          <button
            onClick={() => {
              setApiKey('');
              setStep(3);
            }}
            className="text-xs text-[var(--t3)] hover:text-[var(--gd)] underline font-semibold transition"
          >
            Provide key later. Proceed with standard reader.
          </button>
        </div>
      </div>
    </div>,

    // Step 3: All Set!
    <div key="finish" className="space-y-5 text-center">
      <div className="mx-auto w-20 h-20 rounded-full bg-[var(--gd)] text-[var(--bg)] flex items-center justify-center shadow-lg animate-bounce">
        <Check className="w-10 h-10" />
      </div>
      <div className="space-y-1">
        <h2 className="text-2xl font-serif font-bold text-[var(--t1)]">Scholarship Activated</h2>
        <p className="text-xs text-[var(--gd)] font-mono uppercase tracking-wider font-extrabold">Ready for Civil Services Preparation</p>
      </div>
      <p className="text-[var(--t2)] font-serif max-w-sm mx-auto text-xs leading-relaxed">
        Your goals are set, your secure workspace is initialized, and AwareWolf AI is primed. Let the systematic preparation begin.
      </p>
      <div className="max-w-xs mx-auto border-t border-[var(--bd)]/50 my-2"></div>
      <div className="text-xs text-[var(--t2)] italic bg-[var(--ra)]/60 border border-[var(--bd)] p-3 rounded-xl font-serif">
        "Uncompromising clarity for the Civil Services."
      </div>
    </div>
  ];

  return (
    <div id="onboarding_container" className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 font-sans">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[var(--sur)] border-2 border-[var(--gd)]/70 shadow-2xl rounded-3xl w-full max-w-xl p-6 md:p-8 relative overflow-hidden flex flex-col justify-between min-h-[480px] z-10 text-[var(--t1)]"
      >
        {/* Subtle decorative gold inner stroke */}
        <div className="absolute top-2.5 left-2.5 right-2.5 bottom-2.5 border border-[var(--gd)]/20 pointer-events-none rounded-2xl"></div>
        
        {/* Content body */}
        <div className="py-2 flex-1 flex flex-col justify-center">
          {stepsContent[step]}
        </div>

        {/* Footer controls */}
        <div className="mt-6 flex items-center justify-between border-t border-[var(--bd)]/60 pt-4 z-20">
          <div className="flex gap-1.5">
            {stepsContent.map((_, i) => (
              <div 
                key={i} 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step ? 'w-6 bg-[var(--gd)]' : 'w-2 bg-[var(--bd)]'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-3">
            {step > 0 && step < stepsContent.length - 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 text-xs font-bold tracking-wider uppercase text-[var(--t2)] hover:text-[var(--t1)] transition duration-200 cursor-pointer"
              >
                Back
              </button>
            )}

            {step < stepsContent.length - 1 ? (
              <button
                onClick={() => {
                  if (step === 2 && apiKey) {
                    setStoredGeminiKey(apiKey);
                  }
                  setStep(step + 1);
                }}
                className="bg-[var(--gd)] hover:opacity-90 text-[var(--bg)] px-5 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition duration-200 shadow-md cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleFinish}
                className="bg-[var(--gd)] hover:opacity-90 text-[var(--bg)] px-6 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition duration-200 shadow-lg cursor-pointer"
              >
                <span>Enter Academy</span>
                <Check className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
