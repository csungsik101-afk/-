import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Award, Star, Heart, CheckCircle2, ShieldCheck } from 'lucide-react';

interface BetaTestersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TesterInfo {
  id: string;
  name: string;
  role: string;
  title: string;
  color: string;
  bgGrad: string;
  borderColor: string;
  badgeBg: string;
}

const BETA_TESTERS: TesterInfo[] = [
  {
    id: '1',
    name: 'nanamario',
    role: '공식 베타 테스터',
    title: '별빛 개척단 1기',
    color: 'text-amber-400',
    bgGrad: 'from-amber-500/15 via-slate-850 to-slate-900',
    borderColor: 'border-amber-500/40 hover:border-amber-400',
    badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
  {
    id: '2',
    name: 'pyj1106',
    role: '공식 베타 테스터',
    title: '별빛 개척단 1기',
    color: 'text-cyan-400',
    bgGrad: 'from-cyan-500/15 via-slate-850 to-slate-900',
    borderColor: 'border-cyan-500/40 hover:border-cyan-400',
    badgeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  },
  {
    id: '3',
    name: '박*우',
    role: '공식 베타 테스터',
    title: '별빛 개척단 1기',
    color: 'text-emerald-400',
    bgGrad: 'from-emerald-500/15 via-slate-850 to-slate-900',
    borderColor: 'border-emerald-500/40 hover:border-emerald-400',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  {
    id: '4',
    name: 'GGYU',
    role: '공식 베타 테스터',
    title: '별빛 개척단 1기',
    color: 'text-purple-400',
    bgGrad: 'from-purple-500/15 via-slate-850 to-slate-900',
    borderColor: 'border-purple-500/40 hover:border-purple-400',
    badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  },
  {
    id: '5',
    name: '최*용',
    role: '공식 베타 테스터',
    title: '별빛 개척단 1기',
    color: 'text-rose-400',
    bgGrad: 'from-rose-500/15 via-slate-850 to-slate-900',
    borderColor: 'border-rose-500/40 hover:border-rose-400',
    badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  },
];

export const BetaTestersModal: React.FC<BetaTestersModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
        {/* Backdrop click dismiss */}
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-lg bg-gradient-to-b from-slate-900 via-slate-925 to-slate-950 border-2 border-amber-500/50 rounded-3xl p-6 sm:p-7 shadow-[0_0_50px_rgba(245,158,11,0.25)] z-10 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Subtle Ambient Backlights */}
          <div className="absolute top-0 right-1/4 w-48 h-48 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700/80 hover:border-amber-400/50 text-slate-400 hover:text-white transition-all cursor-pointer shadow-md"
            title="닫기"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header Badge */}
          <div className="flex flex-col items-center text-center mb-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold tracking-wider mb-2.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
              <span>SPECIAL CREDITS • MADE BY S.L.</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-400" />
              <span>공식 베타 테스터 명단</span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-sm">
              별빛 마을의 시스템과 밸런스를 함께 검증하고 다듬어 주신 소중한 개척자분들입니다.
            </p>
          </div>

          {/* Testers List Grid */}
          <div className="space-y-2.5 mb-6">
            {BETA_TESTERS.map((tester, index) => (
              <motion.div
                key={tester.id}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.06 }}
                className={`flex items-center justify-between p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r ${tester.bgGrad} border ${tester.borderColor} transition-all duration-200 shadow-md hover:scale-[1.01]`}
              >
                <div className="flex items-center gap-3">
                  {/* Number Badge with Avatar */}
                  <div className="relative">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-center font-black text-sm text-white shadow-inner">
                      {tester.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-slate-950 border border-amber-500/60 text-[9px] font-mono font-bold text-amber-300 flex items-center justify-center">
                      {index + 1}
                    </span>
                  </div>

                  {/* Name and Title */}
                  <div className="text-left">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base sm:text-lg font-black text-white tracking-wide">
                        {tester.name}
                      </span>
                      <Star className={`w-3.5 h-3.5 ${tester.color} fill-current`} />
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium">
                      {tester.title}
                    </div>
                  </div>
                </div>

                {/* Role Pill Badge */}
                <div className={`px-2.5 py-1 rounded-lg border text-[11px] sm:text-xs font-bold flex items-center gap-1 ${tester.badgeBg}`}>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{tester.role}</span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Footer Info Box */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 text-center mb-5 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 animate-pulse" />
            <span>도움을 주신 모든 베타 테스터 여러분께 진심으로 감사드립니다.</span>
          </div>

          {/* Confirm Button */}
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-sm sm:text-base tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/30 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>확인 완료</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
