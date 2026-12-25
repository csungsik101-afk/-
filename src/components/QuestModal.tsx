import React from 'react';
import { QuestState } from '../types/game';
import { Scroll, CheckCircle2, Gift, X, Award, Sparkles } from 'lucide-react';

interface QuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  quests: QuestState[];
  onClaimQuest: (questId: string) => void;
  onClaimAllQuests?: () => void;
}

export const QuestModal: React.FC<QuestModalProps> = ({
  isOpen,
  onClose,
  quests,
  onClaimQuest,
  onClaimAllQuests,
}) => {
  const [cheatClickCount, setCheatClickCount] = React.useState(0);

  if (!isOpen) return null;

  const handleCheatClick = () => {
    setCheatClickCount((prev) => {
      const next = prev + 1;
      if (next >= 10) {
        onClaimQuest('DEVELOPER_CHEAT_WAVE6');
        return 0;
      }
      return next;
    });
  };

  // Compute total claimable rewards across all quests
  const claimableQuests = quests.filter((q) => q.currentCount >= q.targetCount);
  const totalClaimableXp = claimableQuests.reduce((acc, q) => {
    const cycles = Math.max(1, Math.floor(q.currentCount / q.targetCount));
    return acc + cycles * q.rewardXp;
  }, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full p-5 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div 
            className="flex items-center gap-3 cursor-pointer select-none active:scale-[0.98] transition-transform" 
            onClick={handleCheatClick}
            title="제작자 디버그 루트"
          >
            <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <Scroll className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                별빛 마을 수호 퀘스트
                {cheatClickCount > 0 && <span className="text-xs text-amber-500/80 font-mono">({cheatClickCount}/10)</span>}
              </h2>
              <p className="text-xs text-slate-400">퀘스트를 완료하고 XP를 획득하여 새로운 스킬을 개방하세요!</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Claim All Banner if there are completed quests */}
        {claimableQuests.length > 0 && onClaimAllQuests && (
          <div className="mt-3.5 p-3 rounded-xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-emerald-500/20 border border-amber-500/40 flex items-center justify-between gap-3 shadow-lg shadow-amber-950/20">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500 text-slate-950 font-black">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-amber-300">
                  수령 대기 중인 보상 총 {claimableQuests.length}건
                </div>
                <div className="text-sm font-black text-white">
                  +{totalClaimableXp} XP 획득 가능
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClaimAllQuests}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-950/40 cursor-pointer active:scale-95 transition-transform"
            >
              <Gift className="w-4 h-4" />
              <span>모두 일괄 수령</span>
            </button>
          </div>
        )}

        {/* Quests List */}
        <div className="py-4 space-y-3 max-h-[55vh] overflow-y-auto pr-1">
          {quests.map((q) => {
            const isCompleted = q.currentCount >= q.targetCount;
            const progressPct = Math.min(100, Math.round((q.currentCount / q.targetCount) * 100));
            const completedCycles = Math.max(1, Math.floor(q.currentCount / q.targetCount));
            const totalXp = completedCycles * q.rewardXp;

            return (
              <div
                key={q.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  isCompleted
                    ? 'bg-amber-500/10 border-amber-500/50 shadow-md ring-1 ring-amber-500/30'
                    : 'bg-slate-800/70 border-slate-700/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-400">[{q.code}]</span>
                      <h3 className="font-bold text-sm text-white">{q.title}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {q.code === '5-1' && '필드의 몬스터를 3마리 처치하세요. (반복 가능)'}
                      {q.code === '5-2' && '적 10마리를 토벌하여 대량의 경험치를 획득하세요.'}
                      {q.code === '5-3' && '버그(Bug) 계열 침입 몬스터 5마리를 박멸하세요.'}
                      {q.code === '5-4' && '액티브 스킬을 전장에서 2회 시전하세요.'}
                      {q.code === '5-5' && '위협적인 보스 또는 엘리트 몬스터를 격퇴하세요.'}
                      {!['5-1', '5-2', '5-3', '5-4', '5-5'].includes(q.code) && '목표를 달성하고 보상을 획득하세요.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 shrink-0">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span className="font-black text-xs text-amber-300">+{q.rewardXp} XP</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5 mt-2.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-400">진행도:</span>
                    <span className={isCompleted ? 'text-emerald-400' : 'text-slate-300'}>
                      {q.currentCount} / {q.targetCount} ({progressPct}%
                      {completedCycles > 1 && ` • ${completedCycles}회 누적 완료`})
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isCompleted ? 'bg-gradient-to-r from-amber-500 to-emerald-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Claim CTA */}
                <div className="mt-3 flex justify-end">
                  {isCompleted ? (
                    <button
                      type="button"
                      onClick={() => onClaimQuest(q.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-950/50 cursor-pointer animate-pulse transition-transform active:scale-95"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>
                        {completedCycles > 1
                          ? `보상 ${totalXp} XP 수령 (${completedCycles}회 일괄)`
                          : `보상 +${q.rewardXp} XP 받기`}
                      </span>
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500 font-medium py-1">
                      진행 중... ({Math.max(0, q.targetCount - q.currentCount)}회 남음)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
          <span>* 보상 획득 시 100 XP마다 스킬 가챠가 즉시 적립됩니다.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
