import React from 'react';
import { SkillDefinition } from '../types/game';
import { Sparkles, Bomb, Sword, ShieldCheck, HeartHandshake, Syringe, Zap, Star } from 'lucide-react';

interface SkillSelectModalProps {
  isOpen: boolean;
  choices: SkillDefinition[];
  onSelectSkill: (skill: SkillDefinition) => void;
  remainingPicks?: number;
  onAutoPickAll?: () => void;
  onSkip?: () => void;
  canSkip?: boolean;
}

export const SkillSelectModal: React.FC<SkillSelectModalProps> = ({
  isOpen,
  choices = [],
  onSelectSkill,
  remainingPicks = 1,
  onAutoPickAll,
  onSkip,
  canSkip = false,
}) => {
  if (!isOpen || !choices || choices.length === 0) return null;

  const handleCardClick = (skill: SkillDefinition) => {
    onSelectSkill(skill);
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Bomb': return Bomb;
      case 'Sword': return Sword;
      case 'Sparkles': return Sparkles;
      case 'ShieldCheck': return ShieldCheck;
      case 'HeartHandshake': return HeartHandshake;
      case 'Syringe': return Syringe;
      case 'Zap': return Zap;
      case 'Star': return Star;
      default: return Sparkles;
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border-2 border-amber-500/50 rounded-xl max-w-lg w-full p-4 shadow-2xl flex flex-col items-center relative">
        {/* Header Badge */}
        <div className="flex items-center gap-1.5 mb-1.5 bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-rose-500/20 px-3 py-1 rounded-full border border-amber-500/30">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
          <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider">
            {remainingPicks > 1 ? `스킬 선택 대기열 (${remainingPicks}회 남음)` : '유물 스킬 선택 (100 XP 특수 보상)'}
          </span>
        </div>

        <div className="flex items-center justify-between w-full mb-1">
          <div className="w-12" />
          <h2 className="text-base font-black text-white text-center flex-grow">
            별빛 마을 유물 스킬 선택
          </h2>
          <div className="w-12 flex justify-end">
            {canSkip && onSkip && (
              <button
                type="button"
                onClick={onSkip}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-rose-950/70 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/50 text-[10px] font-bold transition-all cursor-pointer"
                title="관리자 권한: 스킬을 받지 않고 건너뛰기"
              >
                안받기 (Skip)
              </button>
            )}
          </div>
        </div>

        {remainingPicks > 1 ? (
          <div className="flex items-center gap-2 mb-3 bg-slate-800/80 px-3 py-1 rounded-lg border border-amber-500/30">
            <span className="text-[11px] font-bold text-amber-300">
              남은 선택 횟수: <span className="font-mono text-white text-xs">{remainingPicks}회</span>
            </span>
            <span className="text-[10px] text-slate-400">• 모든 스킬이 누락 없이 안전하게 지급됩니다</span>
          </div>
        ) : (
          <p className="text-[10px] text-slate-400 text-center mb-3 max-w-sm">
            별빛 마을의 고대 유물 중 3개가 랜덤으로 나타났습니다! 유물을 선택하세요.
          </p>
        )}

        {/* 3 Skill Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 w-full mb-3">
          {choices.map((skill) => {
            const Icon = getIconComponent(skill.icon);
            const isEasterEgg = skill.code === '10-8';

            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => handleCardClick(skill)}
                className={`group relative flex flex-col items-center text-center p-3 rounded-lg border transition-all duration-150 cursor-pointer shadow-md active:scale-95 ${
                  isEasterEgg
                    ? 'bg-gradient-to-b from-amber-950/80 to-yellow-950/80 border-amber-400 shadow-amber-500/30 hover:scale-[1.02] hover:border-amber-300'
                    : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 hover:border-amber-500 hover:scale-[1.02]'
                }`}
              >
                {/* Badge */}
                <div className="flex items-center gap-1 mb-1.5 w-full justify-between">
                  <span
                    className={`text-[8px] font-black px-1.5 py-0.5 rounded-full ${
                      skill.type === 'ACTIVE'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : skill.type === 'PASSIVE'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/30 text-amber-300 border border-amber-400'
                    }`}
                  >
                    {skill.type === 'ACTIVE' ? '액티브' : skill.type === 'PASSIVE' ? '패시브' : '일회성'}
                  </span>
                  <span className="text-[8px] font-mono font-bold text-slate-400">
                    [{skill.code}]
                  </span>
                </div>

                {/* Icon */}
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center mb-1.5 shadow-inner border border-slate-700/50 transition-transform group-hover:rotate-6"
                  style={{
                    backgroundColor: `${skill.color}20`,
                    borderColor: `${skill.color}50`,
                  }}
                >
                  <Icon className="w-4 h-4" style={{ color: skill.color }} />
                </div>

                {/* Name */}
                <h3 className="font-extrabold text-[11px] text-white mb-1 group-hover:text-amber-300 transition-colors leading-tight">
                  {skill.name}
                </h3>

                {/* Description */}
                <p className="text-[9px] text-slate-300 leading-tight mb-2 flex-grow overflow-hidden h-[46px] line-clamp-3">
                  {skill.description}
                </p>

                {/* Action CTA */}
                <div className="w-full mt-auto pt-1.5 border-t border-slate-700/60 flex items-center justify-center gap-1 text-[9px] font-bold">
                  <span className="text-amber-400 group-hover:text-amber-300 flex items-center gap-1">
                    스킬 획득 <span className="text-xs leading-none">→</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Auto-Pick All Remaining Button if 2 or more stacked */}
        {remainingPicks >= 2 && onAutoPickAll && (
          <div className="w-full pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="text-[10px] text-slate-400 text-center sm:text-left">
              남은 <strong className="text-amber-300">{remainingPicks}회</strong>를 하나씩 고르거나, 한 번에 무작위로 수령할 수 있습니다.
            </span>
            <button
              type="button"
              onClick={onAutoPickAll}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-[10px] shadow-lg flex items-center gap-1.5 shrink-0 transition-transform active:scale-95 cursor-pointer"
            >
              <Zap className="w-3 h-3 fill-current text-yellow-200" />
              <span>남은 {remainingPicks}개 일괄 자동 받기</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
