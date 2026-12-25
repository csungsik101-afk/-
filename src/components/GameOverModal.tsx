import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Skull,
  RotateCcw,
  Award,
  ShieldAlert,
  Sparkles,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Crown,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  getStoredNickname,
  submitStarlightClearRecord,
  submitHardcoreClearRecord,
} from '../services/rankingService';

interface GameOverModalProps {
  isOpen: boolean;
  isVictory: boolean;
  waveReached: number;
  level: number;
  totalXp: number;
  enemiesKilled: number;
  bossesKilled: number;
  onRestart: () => void;
  gameMode?: string | null;
  clearTime?: number;
  playerClass?: string;
  onOpenRanking?: (tab?: 'RANK' | 'HARDCORE') => void;
  isAdminActive?: boolean;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  isVictory,
  waveReached,
  level,
  totalXp,
  enemiesKilled,
  bossesKilled,
  onRestart,
  gameMode = 'STORY',
  clearTime,
  playerClass = '용사',
  onOpenRanking,
  isAdminActive = false,
}) => {
  const [nickname, setNickname] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    submitted: boolean;
    isNewBest?: boolean;
    previousBest?: number;
    nickname?: string;
    error?: string;
    mode?: 'RANK' | 'HARDCORE';
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNickname(getStoredNickname());
      setSubmitResult(null);
      setIsSubmitting(false);

      if (isVictory) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });

        // 1. 랭크 모드 승리 시 별빛 랭킹 자동 1차 등록
        if (isAdminActive) {
          console.log('[Admin Mode Active] 랭킹 및 클리어 기록 등록이 차단되었습니다.');
          setSubmitResult({
            submitted: false,
            error: '관리자 모드 실행 중에는 랭킹/클리어 기록이 등록되지 않습니다.',
            mode: gameMode === 'HARDCORE' ? 'HARDCORE' : 'RANK',
          });
        } else if (gameMode === 'RANK' && clearTime && clearTime > 0) {
          const defaultNick = getStoredNickname();
          submitStarlightClearRecord(defaultNick, clearTime, playerClass)
            .then((res) => {
              setSubmitResult({
                submitted: res.success,
                isNewBest: res.isNewBest,
                previousBest: res.previousBest,
                nickname: res.nickname,
                error: res.error,
                mode: 'RANK',
              });
              if (res.nickname) setNickname(res.nickname);
            })
            .catch((err) => {
              console.warn('자동 랭킹 기록 저장 실패:', err);
            });
        }

        // 2. 하드코어 모드 승리 시 하드코어 클리어 명단 자동 1차 등록
        // ("만약 랭킹에 있으면 그 이름으로 하고" 규칙이 submitHardcoreClearRecord 내에서 자동 적용)
        if (gameMode === 'HARDCORE' && !isAdminActive) {
          const defaultNick = getStoredNickname();
          const effectiveTime = clearTime && clearTime > 0 ? clearTime : 1.0;
          submitHardcoreClearRecord(defaultNick, effectiveTime, playerClass)
            .then((res) => {
              setSubmitResult({
                submitted: res.success,
                isNewBest: res.isNewBest,
                previousBest: res.previousBest,
                nickname: res.nickname,
                error: res.error,
                mode: 'HARDCORE',
              });
              if (res.nickname) setNickname(res.nickname);
            })
            .catch((err) => {
              console.warn('자동 하드코어 클리어 기록 저장 실패:', err);
            });
        }
      }
    }
  }, [isOpen, isVictory, gameMode, clearTime, playerClass]);

  if (!isOpen) return null;

  const isHardcore = gameMode === 'HARDCORE';
  const isBrawl = gameMode === 'BRAWL';
  const isRank = gameMode === 'RANK';

  const modalTitle = isRank
    ? isVictory
      ? '🏆 별빛 보스 토벌 성공!'
      : '💀 별빛 보스 토벌 실패...'
    : isHardcore
    ? isVictory
      ? '👑 하드코어 모드 완전 정복!'
      : '💀 하드코어 모드 실패 (리셋)'
    : isBrawl
    ? isVictory
      ? '⚔️ 난투 모드 클리어!'
      : '⚔️ 난투 모드 실패...'
    : isVictory
    ? '별빛 마을 수호 완료!'
    : '별빛 마을 방어 실패...';

  const modalSubtitle = isRank
    ? isVictory
      ? `최종 흑막 보스 「별빛」을 ${clearTime ? clearTime.toFixed(2) : '0'}초만에 격파했습니다! 기록이 Firebase 글로벌 랭킹에 등록됩니다.`
      : '별빛 보스에게 패배했습니다. 20개의 스킬을 재조합하여 다시 도전해보세요!'
    : isHardcore
    ? isVictory
      ? '극악의 난이도와 5페이즈 보스 「 ERROR」를 격파하여 하드코어 명예의 전당 클리어 명단에 영구 등재되었습니다!'
      : '하드코어 모드는 단 한 번의 사망으로 모든 진행도가 리셋됩니다. 다시 도전해 보세요!'
    : isBrawl
    ? isVictory
      ? '조무래기들의 무한 공세를 견디고 전 보스 군단을 모두 소탕했습니다!'
      : '몰려드는 적들의 파상공세를 버텨내지 못했습니다.'
    : isVictory
    ? '모든 보스와 치명적인 버그들을 완벽히 퇴치하고 마을을 구원했습니다!'
    : '침공하는 몬스터들의 물량 공세에 별빛 마을의 수호 장벽이 무너졌습니다.';

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdminActive) {
      setSubmitResult({
        submitted: false,
        error: "관리자 모드 상태에서는 랭킹에 기록할 수 없습니다.",
        mode: gameMode === "HARDCORE" ? "HARDCORE" : "RANK",
      });
      return;
    }
    e.preventDefault();
    const clean = nickname.trim();
    if (!clean) return;
    if (isSubmitting) return;

    setIsSubmitting(true);
    if (isRank && clearTime && clearTime > 0) {
      const res = await submitStarlightClearRecord(clean, clearTime, playerClass);
      setSubmitResult({
        submitted: res.success,
        isNewBest: res.isNewBest,
        previousBest: res.previousBest,
        nickname: res.nickname,
        error: res.error,
        mode: 'RANK',
      });
    } else if (isHardcore) {
      const effectiveTime = clearTime && clearTime > 0 ? clearTime : 1.0;
      const res = await submitHardcoreClearRecord(clean, effectiveTime, playerClass);
      setSubmitResult({
        submitted: res.success,
        isNewBest: res.isNewBest,
        previousBest: res.previousBest,
        nickname: res.nickname,
        error: res.error,
        mode: 'HARDCORE',
      });
    }
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div
        className={`bg-slate-900 border-2 rounded-3xl max-w-lg w-full p-6 sm:p-8 text-center shadow-2xl flex flex-col items-center my-8 ${
          isVictory
            ? isRank
              ? 'border-amber-400 shadow-amber-500/40'
              : isHardcore
              ? 'border-rose-500 shadow-rose-500/40'
              : 'border-amber-400 shadow-amber-500/30'
            : isHardcore
            ? 'border-red-600 shadow-red-600/40'
            : 'border-rose-600 shadow-rose-600/30'
        }`}
      >
        {/* Icon Header */}
        <div
          className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-5 border-2 shadow-inner ${
            isVictory
              ? isRank
                ? 'bg-gradient-to-tr from-amber-400 to-yellow-300 border-amber-100 text-slate-950 animate-bounce'
                : isHardcore
                ? 'bg-gradient-to-tr from-rose-500 to-red-600 border-rose-300 text-white animate-bounce'
                : 'bg-gradient-to-tr from-amber-500 to-yellow-400 border-amber-200 text-slate-950 animate-bounce'
              : 'bg-gradient-to-tr from-rose-950 to-red-900 border-rose-500 text-rose-300'
          }`}
        >
          {isVictory ? (
            isHardcore ? (
              <Crown className="w-10 h-10 text-amber-300" />
            ) : (
              <Trophy className="w-10 h-10" />
            )
          ) : (
            <Skull className="w-10 h-10" />
          )}
        </div>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight">
          {modalTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mb-6">
          {modalSubtitle}
        </p>

        {/* 1. RANK MODE CLEAR TIME SPECIAL CARD */}
        {isRank && isVictory && clearTime !== undefined && (
          <div className="w-full bg-gradient-to-r from-amber-500/20 via-slate-950 to-amber-500/20 border-2 border-amber-500/50 rounded-2xl p-4 mb-5 text-center">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" />
              별빛 보스 격파 타임어택 기록
            </div>
            <div className="text-3xl sm:text-4xl font-black font-mono text-amber-300 tracking-tight">
              {clearTime.toFixed(2)}s
            </div>

            {/* Nickname update & submit form */}
            <form onSubmit={handleManualSubmit} className="mt-3.5 flex flex-col gap-2 pt-3 border-t border-amber-500/30">
              <div className="flex items-center justify-between text-[11px] text-slate-300 font-medium">
                <span>랭킹에 등록할 닉네임:</span>
                <span className="text-[10px] text-amber-400/80">저장 시 즉시 랭킹에 반영</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={20}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="등록할 닉네임 입력 (최대 20자)"
                  className="flex-1 bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-amber-400 font-bold"
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !nickname.trim()}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Send className="w-3 h-3" />
                  <span>{isSubmitting ? '저장 중...' : '저장 및 랭킹 등록'}</span>
                </button>
              </div>

              {/* Result Notice */}
              {submitResult && submitResult.mode === 'RANK' && (
                <div className="text-xs font-bold mt-1 text-left flex items-start gap-1.5 break-words leading-relaxed w-full">
                  {submitResult.submitted ? (
                    submitResult.isNewBest ? (
                      <span className="text-emerald-400 flex items-start gap-1.5 break-words w-full">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="break-keep flex-1">「{submitResult.nickname || nickname}」(으)로 새 최고 기록이 글로벌 랭킹에 등재되었습니다! 🏆</span>
                      </span>
                    ) : (
                      <span className="text-amber-400 flex items-start gap-1.5 break-words w-full">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="break-keep flex-1">「{submitResult.nickname || nickname}」(으)로 닉네임이 저장 및 랭킹에 반영되었습니다! (최고: {submitResult.previousBest?.toFixed(2)}s)</span>
                      </span>
                    )
                  ) : (
                    <span className="text-rose-400 flex items-start gap-1.5 break-words w-full">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="break-keep flex-1">{submitResult.error || '랭킹 저장 실패 (오프라인 모드)'}</span>
                    </span>
                  )}
                </div>
              )}
            </form>
          </div>
        )}

        {/* 2. HARDCORE MODE CLEAR SPECIAL CARD */}
        {isHardcore && isVictory && (
          <div className="w-full bg-gradient-to-r from-rose-950/60 via-slate-950 to-rose-950/60 border-2 border-rose-500/60 rounded-2xl p-4 mb-5 text-center shadow-lg shadow-rose-950/30">
            <div className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
              <Skull className="w-4 h-4 text-rose-400" />
              하드코어 ERROR 보스 정복 클리어 기록
            </div>
            <div className="text-3xl sm:text-4xl font-black font-mono text-rose-300 tracking-tight">
              {clearTime !== undefined ? `${clearTime.toFixed(2)}s` : 'CLEAR!'}
            </div>

            {/* Nickname update & submit form for Hardcore */}
            <form onSubmit={handleManualSubmit} className="mt-3.5 flex flex-col gap-2 pt-3 border-t border-rose-500/30">
              <div className="flex items-center justify-between text-[11px] text-slate-300 font-medium">
                <span>하드코어 명단 닉네임:</span>
                <span className="text-[10px] text-rose-400/80">랭킹 기록이 있으면 자동 연동</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={20}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="클리어 명단 닉네임 (최대 20자)"
                  className="flex-1 bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-rose-400 font-bold"
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !nickname.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-black text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Send className="w-3 h-3" />
                  <span>{isSubmitting ? '저장 중...' : '명단 닉네임 갱신'}</span>
                </button>
              </div>

              {/* Hardcore Result Notice */}
              {submitResult && submitResult.mode === 'HARDCORE' && (
                <div className="text-xs font-bold mt-1 text-left flex items-start gap-1.5 break-words leading-relaxed w-full">
                  {submitResult.submitted ? (
                    <span className="text-emerald-400 flex items-start gap-1.5 break-words w-full">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="break-keep flex-1">「{submitResult.nickname || nickname}」님이 하드코어 클리어 명단(명예의 전당)에 성공적으로 등재되었습니다! 👑</span>
                    </span>
                  ) : (
                    <span className="text-rose-400 flex items-start gap-1.5 break-words w-full">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="break-keep flex-1">{submitResult.error || '클리어 명단 저장 실패'}</span>
                    </span>
                  )}
                </div>
              )}
            </form>
          </div>
        )}

        {/* Stats Summary Card */}
        <div className="w-full bg-slate-950/80 rounded-2xl p-5 border border-slate-800 space-y-3 mb-6 text-left">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-indigo-400" />
              {isRank ? '랭크 모드 결과' : isHardcore ? '하드코어 결과' : isBrawl ? '난투 모드 결과' : '도달한 웨이브'}
            </span>
            <span className="font-black text-sm text-white">
              {isRank
                ? isVictory
                  ? `별빛 격파 (${clearTime?.toFixed(2)}초) 🏆`
                  : '별빛 격파 실패 💀'
                : isHardcore
                ? isVictory
                  ? `보스 「 ERROR」 격파 (${clearTime ? clearTime.toFixed(2) + '초' : '완료'}) 👑`
                  : '단일 목숨 소진 (초기화됨) 💀'
                : isBrawl
                ? isVictory
                  ? '난투 5분 생존 & 보스 격파 🏆'
                  : '난투 중 전사 💀'
                : isVictory
                  ? '웨이브 6 / 6 🏆'
                  : `웨이브 ${waveReached} / 6`}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" /> 최종 용사 레벨
            </span>
            <span className="font-black text-sm text-amber-300">Lv.{level} (총 {totalXp} XP)</span>
          </div>

          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
              <Skull className="w-4 h-4 text-rose-400" /> 처치한 총 적 수
            </span>
            <span className="font-black text-sm text-rose-300">{enemiesKilled} 마리</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400" /> 처치한 보스
            </span>
            <span className="font-black text-sm text-emerald-300">{bossesKilled} 마리</span>
          </div>
        </div>

        {/* Action Buttons: Hardcore Clears List and/or Ranking */}
        {onOpenRanking && (
          <div className="w-full space-y-2 mb-3">
            {isHardcore ? (
              <button
                onClick={() => onOpenRanking('HARDCORE')}
                className="w-full py-3 px-6 rounded-2xl bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/50 text-rose-300 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
              >
                <Skull className="w-4 h-4 text-rose-400" />
                <span>💀 하드코어 클리어 명단 확인하기</span>
              </button>
            ) : (
              <button
                onClick={() => onOpenRanking('RANK')}
                className="w-full py-3 px-6 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-amber-500/40 text-amber-300 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>글로벌 별빛 랭킹 (TOP 10) 확인하기</span>
              </button>
            )}
          </div>
        )}

        {/* Replay CTA */}
        <button
          onClick={onRestart}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 hover:opacity-95 text-white font-black text-base flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span>
            {isRank
              ? '랭크 모드 다시 도전하기'
              : isHardcore
              ? isVictory
                ? '하드코어 정복 완료 (새 게임으로 리셋)'
                : '단일 생명 소진 (처음부터 다시 도전 / 리셋)'
              : '다시 수호하러 가기 (새 게임)'}
          </span>
        </button>
      </div>
    </div>
  );
};
