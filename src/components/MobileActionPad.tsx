import React from 'react';
import { Sword, Wind, Sparkles, LucideIcon, Bomb, Flame, HeartHandshake, Ghost, Eye, Shield, Zap } from 'lucide-react';
import { AcquiredSkill } from '../types/game';
import { UltimateType } from '../types/ultimate';

interface MobileActionPadProps {
  acquiredSkills: AcquiredSkill[];
  onUseSkill: (skillId: string) => void;
  isAttackPressed?: boolean;
  onSetAttackPressed?: (pressed: boolean) => void;
  attackCdRemaining: number;
  attackCdTotal: number;
  onDash?: () => void;
  dashCdRemaining?: number;
  dashCdTotal?: number;
  equippedUltimate?: UltimateType | null;
  ultimateCdRemaining?: number;
  ultimateCdTotal?: number;
  ultimateDurationRemaining?: number;
  onTriggerUltimate?: () => void;
  onOpenUltimatePad?: () => void;
}

const ICON_MAP: Record<string, LucideIcon> = {
  Bomb,
  Sword,
  Sparkles,
  Flame,
  HeartHandshake,
  Ghost,
  Eye,
  Shield,
  Zap,
};

export const MobileActionPad: React.FC<MobileActionPadProps> = ({
  acquiredSkills,
  onUseSkill,
  isAttackPressed,
  onSetAttackPressed,
  attackCdRemaining,
  attackCdTotal,
  onDash,
  dashCdRemaining = 0,
  dashCdTotal = 2.5,
  equippedUltimate = null,
  ultimateCdRemaining = 0,
  ultimateCdTotal = 50,
  ultimateDurationRemaining = 0,
  onTriggerUltimate,
  onOpenUltimatePad,
}) => {
  // Filter active skills equipped
  const activeSkills = acquiredSkills.filter((s) => s.definition.type === 'ACTIVE').slice(0, 3);

  return (
    <div className="flex items-end gap-2.5 sm:gap-3.5 select-none pointer-events-auto">
      {/* 
        수평 일렬 바: [궁극기] -> [액티브 스킬 1, 2, 3] -> [대시] -> [공격(우측 최하단)]
        대시 바로 옆에 스킬들이 나란히 가로로 일렬 배치되고, 그 옆에 궁극기가 일렬로 이어집니다.
      */}
      <div className="flex items-center gap-2 sm:gap-2.5 mb-1 bg-slate-950/80 p-1.5 sm:p-2 rounded-2xl border border-slate-800/80 backdrop-blur-md shadow-2xl">
        {/* 1. 궁극기 버튼 (스킬들 옆에 일렬 배치) */}
        <button
          type="button"
          onTouchStart={(e) => {
            e.stopPropagation();
            if (equippedUltimate && ultimateCdRemaining <= 0) {
              onTriggerUltimate && onTriggerUltimate();
            } else if (!equippedUltimate) {
              onOpenUltimatePad && onOpenUltimatePad();
            }
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (equippedUltimate && ultimateCdRemaining <= 0) {
              onTriggerUltimate && onTriggerUltimate();
            } else if (!equippedUltimate) {
              onOpenUltimatePad && onOpenUltimatePad();
            }
          }}
          className={`relative w-13 h-13 sm:w-15 sm:h-15 rounded-xl font-black text-white flex flex-col items-center justify-center border-2 transition-transform select-none overflow-hidden active:scale-95 cursor-pointer shadow-lg ${
            ultimateDurationRemaining > 0
              ? 'bg-gradient-to-tr from-purple-600 via-pink-600 to-amber-500 border-white ring-2 ring-pink-400 shadow-pink-500/50 animate-pulse'
              : !equippedUltimate
              ? 'bg-slate-900/90 border-amber-400/80 text-amber-300 shadow-amber-500/20'
              : ultimateCdRemaining <= 0
              ? 'bg-gradient-to-tr from-amber-500 via-rose-600 to-purple-600 border-amber-300 shadow-xl shadow-amber-500/40 ring-1 ring-amber-300'
              : 'bg-slate-950/80 border-slate-800 text-slate-500 opacity-60 cursor-not-allowed'
          }`}
          title={equippedUltimate ? '궁극기 발동 [F]' : '궁극기 장착 [U]'}
        >
          <span className="absolute top-0.5 right-1 text-[8px] font-mono font-bold text-amber-300/90 bg-black/60 px-1 rounded z-20">
            [F]
          </span>
          <Sparkles
            className={`w-5 h-5 sm:w-6 sm:h-6 ${
              ultimateCdRemaining <= 0 || ultimateDurationRemaining > 0
                ? 'text-amber-200 animate-pulse'
                : 'text-slate-500'
            }`}
          />
          <span className="text-[9px] sm:text-[10px] font-black tracking-tight mt-0.5 truncate max-w-[46px]">
            {ultimateDurationRemaining > 0 ? '지속중' : equippedUltimate ? '궁극기' : '미장착'}
          </span>

          {/* 지속시간 진행 표시 */}
          {ultimateDurationRemaining > 0 && (
            <div className="absolute inset-0 bg-pink-950/90 rounded-xl flex flex-col items-center justify-center backdrop-blur-[1px] z-10">
              <span className="text-[8px] font-bold text-pink-200">지속</span>
              <span className="text-xs sm:text-sm font-black font-mono text-white animate-pulse">
                {ultimateDurationRemaining.toFixed(1)}s
              </span>
            </div>
          )}

          {/* 스킬과 동일한 쿨타임 오버레이 표시 */}
          {ultimateDurationRemaining <= 0 && ultimateCdRemaining > 0 && (
            <div className="absolute inset-0 bg-black/75 rounded-xl flex items-center justify-center backdrop-blur-[1px] z-10">
              <span className="text-xs sm:text-sm font-black font-mono text-amber-400">
                {Math.ceil(ultimateCdRemaining)}s
              </span>
            </div>
          )}
        </button>

        {/* 2. 액티브 스킬들 (대시 옆에 일렬로 배치) */}
        {activeSkills.length > 0 && (
          <div className="flex items-center gap-1.5 sm:gap-2">
            {activeSkills.map((skill, index) => {
              const Icon = ICON_MAP[skill.definition.icon] || Zap;
              const isReady = skill.currentCooldown <= 0;
              const keyShortcut = index === 0 ? 'E' : index === 1 ? 'Q' : 'R';

              return (
                <button
                  key={skill.id}
                  type="button"
                  onTouchStart={(e) => {
                    e.stopPropagation();
                    if (isReady) onUseSkill(skill.id);
                  }}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    if (isReady) onUseSkill(skill.id);
                  }}
                  disabled={!isReady}
                  className={`relative w-13 h-13 sm:w-15 sm:h-15 rounded-xl flex flex-col items-center justify-center p-1 border-2 transition-transform select-none active:scale-95 cursor-pointer shadow-lg overflow-hidden ${
                    isReady
                      ? 'bg-slate-900/95 border-amber-400 shadow-amber-500/20 text-white'
                      : 'bg-slate-950/80 border-slate-800 opacity-60 text-slate-500 cursor-not-allowed'
                  }`}
                  title={`${skill.definition.name} [${keyShortcut}]`}
                >
                  <span className="absolute top-0.5 right-1 text-[8px] font-mono font-black bg-slate-900/90 px-1 rounded text-slate-300 border border-slate-700 z-20">
                    [{keyShortcut}]
                  </span>
                  <Icon
                    className={`w-5 h-5 sm:w-6 sm:h-6 ${isReady ? 'animate-pulse' : 'scale-90'}`}
                    style={{ color: skill.definition.color }}
                  />
                  <span className="text-[9px] font-black truncate max-w-[46px] mt-0.5">
                    {skill.definition.name.split(' ')[0]}
                  </span>
                  {!isReady && (
                    <div className="absolute inset-0 bg-black/75 rounded-xl flex items-center justify-center backdrop-blur-[1px] z-10">
                      <span className="text-xs sm:text-sm font-black font-mono text-amber-400">
                        {Math.ceil(skill.currentCooldown)}s
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* 3. 대시 버튼 (스킬들 바로 옆) */}
        {onDash && (
          <button
            type="button"
            onTouchStart={(e) => {
              e.stopPropagation();
              if (dashCdRemaining <= 0) onDash();
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
              if (dashCdRemaining <= 0) onDash();
            }}
            disabled={dashCdRemaining > 0}
            className={`w-13 h-13 sm:w-15 sm:h-15 rounded-xl font-black text-white flex flex-col items-center justify-center shadow-xl border-2 transition-transform select-none relative overflow-hidden active:scale-95 cursor-pointer ${
              dashCdRemaining <= 0
                ? 'bg-gradient-to-br from-cyan-600 to-blue-700 border-cyan-400 shadow-cyan-500/30'
                : 'bg-slate-950/80 border-slate-800 opacity-60 cursor-not-allowed'
            }`}
            title="대시 회피 기동 (Space / Shift)"
          >
            <Wind
              className={`w-5 h-5 sm:w-6 sm:h-6 ${
                dashCdRemaining <= 0 ? 'text-cyan-200 animate-pulse' : 'text-slate-500'
              }`}
            />
            <span className="text-[9px] sm:text-[10px] font-black tracking-tight mt-0.5">대시</span>
            {dashCdRemaining > 0 && (
              <div className="absolute inset-0 bg-black/75 rounded-xl flex items-center justify-center backdrop-blur-[1px] z-10">
                <span className="text-xs sm:text-sm font-black font-mono text-cyan-300">
                  {dashCdRemaining.toFixed(1)}s
                </span>
              </div>
            )}
          </button>
        )}
      </div>

      {/* 4. 메인 수동 공격 대형 버튼 (우측 끝에 크고 편안하게 배치) */}
      <div className="flex flex-col items-center">
        <button
          type="button"
          onTouchStart={(e) => {
            e.stopPropagation();
            onSetAttackPressed && onSetAttackPressed(true);
          }}
          onTouchEnd={(e) => {
            e.stopPropagation();
            onSetAttackPressed && onSetAttackPressed(false);
          }}
          onTouchCancel={(e) => {
            e.stopPropagation();
            onSetAttackPressed && onSetAttackPressed(false);
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            onSetAttackPressed && onSetAttackPressed(true);
          }}
          onMouseUp={(e) => {
            e.stopPropagation();
            onSetAttackPressed && onSetAttackPressed(false);
          }}
          className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl font-black text-white flex flex-col items-center justify-center shadow-2xl border-2 transition-transform select-none relative overflow-hidden cursor-pointer ${
            isAttackPressed
              ? 'bg-gradient-to-br from-amber-600 to-red-700 border-amber-300 scale-95 shadow-amber-500/50'
              : 'bg-gradient-to-br from-amber-500 via-orange-600 to-red-600 border-amber-400/80 shadow-orange-500/30 active:scale-95'
          }`}
          title="기본 수동 공격"
        >
          <Sword className="w-8 h-8 sm:w-10 sm:h-10 mb-0.5 drop-shadow" />
          <span className="text-xs sm:text-sm font-black tracking-tight drop-shadow">
            공격
          </span>
          {attackCdRemaining > 0 && attackCdTotal > 0 && (
            <div
              className="absolute bottom-0 left-0 right-0 bg-black/50 pointer-events-none transition-all duration-75"
              style={{
                height: `${Math.min(100, Math.max(0, (attackCdRemaining / attackCdTotal) * 100))}%`,
              }}
            />
          )}
        </button>
      </div>
    </div>
  );
};
