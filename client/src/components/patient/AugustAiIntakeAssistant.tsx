import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  generateAugustFollowUpQuestions,
  synthesizeAugustCompleteCondition,
  AugustFollowUpQuestion,
  CompletePatientConditionProfile
} from '../../services/augustAiEngine';
import { Sparkles, Bot, CheckCircle2, ShieldAlert, ArrowRight, RefreshCw, Volume2, Activity, Heart, Stethoscope, PhoneCall } from 'lucide-react';
import { ConditionBasedFacilityRecommender } from './ConditionBasedFacilityRecommender';
import { ReferralIntelligenceScoreCard } from './ReferralIntelligenceScoreCard';

export const AugustAiIntakeAssistant: React.FC<{ onBookToken?: (urgency: string) => void }> = ({ onBookToken }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [initialSymptom, setInitialSymptom] = useState<string>('');
  const [step, setStep] = useState<'INITIAL' | 'QUESTIONS' | 'SUMMARY'>('INITIAL');
  const [questions, setQuestions] = useState<AugustFollowUpQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [completeProfile, setCompleteProfile] = useState<CompletePatientConditionProfile | null>(null);

  const handleStartIntake = () => {
    if (!initialSymptom.trim()) return;
    const qList = generateAugustFollowUpQuestions(initialSymptom);
    setQuestions(qList);
    setCurrentQuestionIdx(0);
    setAnswers({});
    setStep('QUESTIONS');
  };

  const handleSelectOption = (questionId: string, value: string) => {
    const nextAnswers = { ...answers, [questionId]: value };
    setAnswers(nextAnswers);

    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      // Synthesize complete patient condition profile
      const synthesized = synthesizeAugustCompleteCondition(
        initialSymptom,
        nextAnswers,
        { spo2: 91, bpSystolic: 155, pulseRate: 108 },
        'Hypertension, Type 2 Diabetes',
        language
      );
      setCompleteProfile(synthesized);
      setStep('SUMMARY');
    }
  };

  const speakSummary = (text: string) => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(u);
    }
  };

  const resetIntake = () => {
    setInitialSymptom('');
    setStep('INITIAL');
    setAnswers({});
    setCompleteProfile(null);
  };

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-200 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-600 text-white flex items-center justify-center font-bold shadow-md">
            <Bot className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-[10px] font-extrabold text-emerald-700 uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Doctor Assistant Mode</span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
              Interactive Complete Patient Condition Assessment
            </h2>
          </div>
        </div>

        {step !== 'INITIAL' && (
          <button
            onClick={resetIntake}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
            <span>New Assessment</span>
          </button>
        )}
      </div>

      {/* Step 1: Initial Symptom Entry */}
      {step === 'INITIAL' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-700 leading-relaxed font-medium">
            AI asks targeted clinical follow-up questions to gather the <strong>complete condition of the patient</strong> before providing clinical advice and urgency classification.
          </p>

          <textarea
            rows={3}
            value={initialSymptom}
            onChange={(e) => setInitialSymptom(e.target.value)}
            placeholder="Describe primary symptom or chief complaint (e.g. Severe chest pain, high fever, dyspnea...)"
            className="w-full p-4 bg-white border border-slate-300 rounded-2xl text-xs text-slate-900 focus:outline-none focus:border-emerald-600 placeholder-slate-400 font-medium"
          />

          <button
            onClick={handleStartIntake}
            disabled={!initialSymptom.trim()}
            className="btn-emerald-pill w-full text-xs py-3.5"
          >
            <span>Start AI Clinical Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Step 2: Interactive Follow-up Questions Probing */}
      {step === 'QUESTIONS' && questions[currentQuestionIdx] && (
        <div className="space-y-4 p-5 bg-white rounded-2xl border border-[#00A896]/50 glow-teal shadow-lg">
          <div className="flex items-center justify-between text-xs text-[#64748B] border-b border-slate-200 pb-2 font-bold">
            <span className="font-black text-[#1565C0]">
              AI Clinical Question {currentQuestionIdx + 1} of {questions.length}
            </span>
            <span className="font-mono text-[#172B4D] font-black">Progress: {Math.round(((currentQuestionIdx + 1) / questions.length) * 100)}%</span>
          </div>

          <h3 className="text-sm font-black text-[#172B4D] leading-snug">
            {questions[currentQuestionIdx].question}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {questions[currentQuestionIdx].options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleSelectOption(questions[currentQuestionIdx].id, opt.value)}
                className="p-3.5 rounded-2xl bg-[#F7FAFC] hover:bg-[#1565C0] hover:text-white border border-slate-200 font-black text-xs text-[#172B4D] text-left transition flex items-center justify-between group shadow-sm"
              >
                <span>{opt.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#1565C0] group-hover:text-white transition" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Complete Patient Condition Profile Synthesis */}
      {step === 'SUMMARY' && completeProfile && (
        <div className="space-y-5">
          <div
            className={`p-6 rounded-3xl bg-white border space-y-4 transition-all duration-300 shadow-xl ${
              completeProfile.urgencyLevel === 'RED'
                ? 'border-red-500 glow-red'
                : completeProfile.urgencyLevel === 'ORANGE'
                ? 'border-orange-500'
                : completeProfile.urgencyLevel === 'YELLOW'
                ? 'border-yellow-500'
                : 'border-[#00A896]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`w-4 h-4 rounded-full ${
                    completeProfile.urgencyLevel === 'RED'
                      ? 'bg-red-500 animate-ping'
                      : completeProfile.urgencyLevel === 'ORANGE'
                      ? 'bg-orange-500 animate-pulse'
                      : completeProfile.urgencyLevel === 'YELLOW'
                      ? 'bg-yellow-500'
                      : 'bg-[#00A896]'
                  }`}
                />
                <h3
                  className={`text-base font-black uppercase tracking-wide ${
                    completeProfile.urgencyLevel === 'RED'
                      ? 'text-red-600'
                      : completeProfile.urgencyLevel === 'ORANGE'
                      ? 'text-orange-600'
                      : completeProfile.urgencyLevel === 'YELLOW'
                      ? 'text-yellow-600'
                      : 'text-[#1565C0]'
                  }`}
                >
                  AI Complete Condition Profile ({completeProfile.urgencyLevel} Urgency)
                </h3>
              </div>

              <button
                onClick={() => speakSummary(completeProfile.triageResult.summaryText)}
                className="p-2 bg-[#F7FAFC] hover:bg-slate-100 text-[#1565C0] rounded-xl text-xs flex items-center gap-1 border border-slate-300 font-extrabold"
              >
                <Volume2 className="w-4 h-4" />
                <span>Audio Summary</span>
              </button>
            </div>

            {/* Synthesized Patient Condition Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs pt-1">
              <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-[#64748B] uppercase font-black block">Chief Complaint</span>
                <strong className="text-[#172B4D] font-bold block">{completeProfile.chiefComplaint}</strong>
              </div>

              <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-[#64748B] uppercase font-black block">Onset & Duration</span>
                <strong className="text-[#172B4D] font-bold block">{completeProfile.duration}</strong>
              </div>

              <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-[#64748B] uppercase font-black block">Severity Rating</span>
                <strong className="text-[#172B4D] font-bold block">{completeProfile.severityLevel}</strong>
              </div>

              <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-[#64748B] uppercase font-black block">WHO Guideline Match</span>
                <strong className="text-[#00A896] font-bold block">{completeProfile.whoImciCategory}</strong>
              </div>
            </div>

            {/* Personalized Actionable Advice */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <h4 className="text-xs font-extrabold text-slate-900">Personalized Health Advice & Triage Disposition:</h4>
              <ul className="space-y-1.5 text-xs text-slate-800 font-medium">
                {completeProfile.personalizedAdvice.map((adv, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Emergency 108 Dispatch Trigger */}
            {completeProfile.urgencyLevel === 'RED' && (
              <div className="p-4 bg-red-50 border border-red-300 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-800">
                    <ShieldAlert className="w-4 h-4 text-red-600 animate-pulse" />
                    <span>CRITICAL CONDITION: Immediate Emergency Referral Required</span>
                  </div>
                  <a href="tel:108" className="px-4 py-1.5 bg-red-600 text-white font-bold text-xs rounded-xl flex items-center gap-1">
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call 108 Direct</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Flagship Killer Feature: Referral Intelligence Score Card */}
          <ReferralIntelligenceScoreCard
            symptoms={completeProfile.chiefComplaint}
            vitals={{ spo2: 89, bpSystolic: 165, pulseRate: 112 }}
          />

          {/* Condition-Based Healthcare Facility Matcher */}
          <ConditionBasedFacilityRecommender
            urgencyLevel={completeProfile.urgencyLevel}
            chiefComplaint={completeProfile.chiefComplaint}
            suggestedSpecialty={completeProfile.triageResult.suggestedSpecialty}
          />
        </div>
      )}
    </div>
  );
};
