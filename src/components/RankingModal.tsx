import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Trophy,
  Medal,
  Clock,
  User,
  X,
  RefreshCw,
  Sparkles,
  AlertCircle,
  Check,
  KeyRound,
  Skull,
  Award,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { RankingRecord, HardcoreClearRecord } from '../types/game';
import {
  getOrCreatePlayerId,
  getStoredNickname,
  subscribeToTop10Rankings,
  fetchTop10Rankings,
  subscribeToHardcoreClears,
  fetchHardcoreClears,
  updateStoredAndRemoteNickname,
} from '../services/rankingService';
import { isFirebaseReady } from '../services/firebase';

interface RankingModalProps {
  isOpen: boolean;
  onClose: () => void;
  rankings?: RankingRecord[];
  isLoading?: boolean;
  onRefresh?: () => void;
  highlightPlayerId?: string;
  onOpenAdminCode?: () => void;
  initialTab?: 'RANK' | 'HARDCORE';
}

export const RankingModal: React.FC<RankingModalProps> = ({
  isOpen,
  onClose,
  rankings: propRankings,
  isLoading = false,
  onRefresh,
  highlightPlayerId,
  onOpenAdminCode,
  initialTab = 'RANK',
}) => {
  const currentPlayerId = highlightPlayerId || getOrCreatePlayerId();
  const [activeTab, setActiveTab] = useState<'RANK' | 'HARDCORE'>(initialTab);
  const [nickname, setNickname] = useState(getStoredNickname());
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSavingNickname, setIsSavingNickname] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Rankings state
  const [internalRankings, setInternalRankings] = useState<RankingRecord[]>([]);
  const [internalRankLoading, setInternalRankLoading] = useState(false);

  // Hardcore clears state
  const [hardcoreClears, setHardcoreClears] = useState<HardcoreClearRecord[]>([]);
  const [internalHardcoreLoading, setInternalHardcoreLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setNickname(getStoredNickname());
    }
  }, [isOpen, initialTab]);

  // Subscribe to real-time rankings
  useEffect(() => {
    if (!isOpen) return;

    if (propRankings && propRankings.length > 0) {
      setInternalRankings(propRankings);
    } else {
      setInternalRankLoading(true);
      const unsubRank = subscribeToTop10Rankings((data) => {
        setInternalRankings(data);
        setInternalRankLoading(false);
      });
      return () => unsubRank();
    }
  }, [isOpen, propRankings]);

  // Subscribe to real-time hardcore clears
  useEffect(() => {
    if (!isOpen) return;

    setInternalHardcoreLoading(true);
    const unsubHardcore = subscribeToHardcoreClears((data) => {
      setHardcoreClears(data);
      setInternalHardcoreLoading(false);
    });

    return () => unsubHardcore();
  }, [isOpen]);

  const displayRankings = propRankings && propRankings.length > 0 ? propRankings : internalRankings;
  const isRankLoading = isLoading || internalRankLoading;
  const isHardcoreLoading = internalHardcoreLoading;

  const handleManualRefresh = async () => {
    if (activeTab === 'RANK') {
      if (onRefresh) {
        onRefresh();
        return;
      }
      setInternalRankLoading(true);
      const latest = await fetchTop10Rankings();
      setInternalRankings(latest);
      setInternalRankLoading(false);
    } else {
      setInternalHardcoreLoading(true);
      const latest = await fetchHardcoreClears();
      setHardcoreClears(latest);
      setInternalHardcoreLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleSaveNickname = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nickname.trim();
    if (!clean) return;

    setIsSavingNickname(true);
    const res = await updateStoredAndRemoteNickname(clean);
    setIsSavingNickname(false);

    if (res.success) {
      setSavedSuccess(true);
      setFeedbackMessage(
        res.hasRemoteRecord
          ? `「${res.nickname}」(으)로 닉네임이 성공적으로 변경되었습니다! 🏆`
          : `「${res.nickname}」(으)로 저장되었습니다! 보스 클리어 시 이 닉네임으로 자동 등재됩니다.`
      );

      // 즉시 로컬 목록 내 항목 닉네임 갱신
      setInternalRankings((prev) =>
        prev.map((item) =>
          item.playerId === currentPlayerId ? { ...item, nickname: res.nickname } : item
        )
      );
      setHardcoreClears((prev) =>
        prev.map((item) =>
          item.playerId === currentPlayerId ? { ...item, nickname: res.nickname } : item
        )
      );

      setTimeout(() => {
        setSavedSuccess(false);
        setFeedbackMessage(null);
      }, 3500);
    }
  };

  const getClassBadge = (cls?: string) => {
    switch (cls) {
      case 'ASSASSIN':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950/80 text-rose-300 border border-rose-800">
            암살자
          </span>
        );
      case 'TANKER':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-800">
            탱커
          </span>
        );
      case 'BERSERKER':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950/80 text-red-300 border border-red-800">
            버서커
          </span>
        );
      case 'MAGE':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800">
            마법사
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
            {cls || '용사'}
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-slate-900 border-2 border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-2xl border shadow-md ${
                activeTab === 'RANK'
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              }`}
            >
              {activeTab === 'RANK' ? <Trophy className="w-6 h-6" /> : <Skull className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  {activeTab === 'RANK' ? '글로벌 별빛 타임어택 랭킹' : '💀 하드코어 클리어 명단'}
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    activeTab === 'RANK'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-sm'
                  }`}
                >
                  {activeTab === 'RANK' ? 'TOP 10' : '명예의 전당'}
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>
                  {activeTab === 'RANK'
                    ? 'Firebase Firestore 실시간 동기화'
                    : '하드코어 ERROR 보스 토벌자 목록'}
                </span>
                {!isFirebaseReady && (
                  <span className="text-amber-400 font-bold ml-1">(오프라인 모드)</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onOpenAdminCode && (
              <button
                onClick={onOpenAdminCode}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-amber-400/60 text-slate-400 hover:text-amber-300 font-mono font-bold text-xs flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                title="관리자 코드"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                <span>code</span>
              </button>
            )}
            <button
              onClick={handleManualRefresh}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
              title="새로고침"
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  (activeTab === 'RANK' ? isRankLoading : isHardcoreLoading) ? 'animate-spin' : ''
                }`}
              />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Switcher: [별빛 랭킹 TOP 10] vs [하드코어 클리어 명단] */}
        <div className="flex border-b border-slate-800 bg-slate-950/80 px-4 pt-2 gap-2">
          <button
            onClick={() => setActiveTab('RANK')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-black transition-all cursor-pointer border-t-2 border-x-2 ${
              activeTab === 'RANK'
                ? 'bg-slate-900 border-amber-400/80 text-amber-400 shadow-md'
                : 'bg-slate-950/40 border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>별빛 타임어택 랭킹 (TOP 10)</span>
          </button>

          <button
            onClick={() => setActiveTab('HARDCORE')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-black transition-all cursor-pointer border-t-2 border-x-2 ${
              activeTab === 'HARDCORE'
                ? 'bg-slate-900 border-rose-500/80 text-rose-400 shadow-md'
                : 'bg-slate-950/40 border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <Skull className="w-4 h-4 text-rose-400" />
            <span>하드코어 클리어 명단</span>
            {hardcoreClears.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-rose-600 text-white">
                {hardcoreClears.length}
              </span>
            )}
          </button>
        </div>

        {/* My Nickname Bar */}
        <div className="bg-slate-950/80 px-4 sm:px-6 py-3 border-b border-slate-800 flex flex-col gap-2.5">
          <form onSubmit={handleSaveNickname} className="flex items-center gap-2 flex-wrap">
            <span className="text-slate-300 font-bold text-xs flex items-center gap-1.5 shrink-0">
              <User className="w-3.5 h-3.5 text-amber-400" /> 등록할 닉네임:
            </span>
            <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-sm">
              <input
                type="text"
                value={nickname}
                maxLength={20}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="등록할 닉네임 (최대 20자)"
                className="bg-slate-900 border border-slate-700 text-white px-3 py-1.5 rounded-xl text-xs flex-1 focus:outline-none focus:border-amber-400 font-bold shadow-inner"
              />
              <button
                type="submit"
                disabled={isSavingNickname || !nickname.trim()}
                className="px-3.5 py-1.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1 shrink-0 shadow-md"
              >
                {savedSuccess ? <Check className="w-3.5 h-3.5 text-slate-950" /> : null}
                <span>{isSavingNickname ? '저장 중...' : '저장'}</span>
              </button>
            </div>
          </form>

          {/* Feedback message banner when saved - Full width, word-wrapped, never cut off */}
          {feedbackMessage ? (
            <div className="text-xs text-emerald-300 font-bold flex items-start gap-2 bg-emerald-950/80 border border-emerald-500/50 px-3.5 py-2 rounded-xl animate-fade-in break-words leading-relaxed w-full">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="flex-1 break-keep">{feedbackMessage}</span>
            </div>
          ) : (
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
              <span>저장한 닉네임은 별빛 랭킹 및 하드코어 클리어 명단에 일괄 적용됩니다.</span>
            </p>
          )}
        </div>

        {/* Content Table / List */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-2">
          {activeTab === 'RANK' ? (
            /* =========================================================================
             * 1. STARLIGHT RANKING TAB
             * ========================================================================= */
            !displayRankings || displayRankings.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-500">
                  <AlertCircle className="w-7 h-7" />
                </div>
                <p className="text-base font-bold text-slate-300">
                  등록된 랭킹 기록이 없습니다.
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  오직 별빛과의 1:1 보스전인 <strong className="text-amber-400">랭크 모드</strong>를 플레이하고 첫 번째 명예의 전당 랭커가 되어보세요!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {displayRankings.map((record, index) => {
                  const rank = index + 1;
                  const isMe = record.playerId === currentPlayerId;

                  return (
                    <div
                      key={record.id || `${record.playerId}_${index}`}
                      className={`flex items-center justify-between p-3 sm:p-4 rounded-2xl border transition-all ${
                        rank === 1
                          ? 'bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900 border-amber-500/40 shadow-sm'
                          : rank === 2
                          ? 'bg-gradient-to-r from-slate-400/10 via-slate-900 to-slate-900 border-slate-400/40'
                          : rank === 3
                          ? 'bg-gradient-to-r from-amber-700/10 via-slate-900 to-slate-900 border-amber-700/40'
                          : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                      } ${isMe ? 'ring-2 ring-indigo-500 bg-indigo-950/20' : ''}`}
                    >
                      {/* Rank & User Info */}
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        {/* Rank Number / Medal */}
                        <div className="w-8 sm:w-10 flex items-center justify-center shrink-0">
                          {rank === 1 ? (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-400 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
                              1
                            </div>
                          ) : rank === 2 ? (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-300 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
                              2
                            </div>
                          ) : rank === 3 ? (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-700 text-white font-black flex items-center justify-center text-sm shadow-md">
                              3
                            </div>
                          ) : (
                            <span className="text-sm sm:text-base font-extrabold text-slate-400 font-mono">
                              {rank}
                            </span>
                          )}
                        </div>

                        {/* Nickname & Class */}
                        <div className="min-w-0 flex flex-col gap-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm sm:text-base font-black text-slate-100 truncate">
                              {record.nickname || '익명 용사'}
                            </span>
                            {isMe && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-black bg-indigo-500 text-white shrink-0">
                                나 (ME)
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-400">
                            {getClassBadge(record.playerClass)}
                            {record.updatedAt && (
                              <span className="text-[11px] text-slate-500 hidden sm:inline">
                                {new Date(record.updatedAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Clear Record Time */}
                      <div className="text-right shrink-0">
                        <div className="flex items-center justify-end gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          <span className="font-mono text-base sm:text-lg font-black text-amber-300">
                            {Number(record.clearTime).toFixed(2)}s
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500">
                          클리어 기록
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            /* =========================================================================
             * 2. HARDCORE CLEAR HALL OF FAME TAB (하드코어 클리어 명단)
             * ========================================================================= */
            !hardcoreClears || hardcoreClears.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-950/40 border border-rose-800/60 flex items-center justify-center text-rose-400">
                  <Skull className="w-7 h-7" />
                </div>
                <p className="text-base font-bold text-slate-200">
                  아직 하드코어 모드를 정복한 용사가 없습니다!
                </p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  단 1회의 기회로 5페이즈 보스 <strong className="text-rose-400 font-mono">「 ERROR」</strong>를 처치하고 영광스러운 첫 번째 하드코어 명예의 전당 주인공이 되어보세요!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {hardcoreClears.map((record, index) => {
                  const rank = index + 1;
                  const isMe = record.playerId === currentPlayerId;

                  return (
                    <div
                      key={record.id || `${record.playerId}_${index}`}
                      className={`flex items-center justify-between p-3 sm:p-4 rounded-2xl border transition-all ${
                        rank === 1
                          ? 'bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border-rose-500/60 shadow-md shadow-rose-950/20'
                          : rank === 2
                          ? 'bg-gradient-to-r from-red-950/30 via-slate-900 to-slate-900 border-red-500/40'
                          : rank === 3
                          ? 'bg-gradient-to-r from-rose-950/20 via-slate-900 to-slate-900 border-rose-700/40'
                          : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                      } ${isMe ? 'ring-2 ring-emerald-500 bg-emerald-950/30' : ''}`}
                    >
                      {/* Rank & User Info */}
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        {/* Rank Badge */}
                        <div className="w-8 sm:w-10 flex items-center justify-center shrink-0">
                          {rank === 1 ? (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 text-white font-black flex items-center justify-center text-sm shadow-md border border-amber-300">
                              👑
                            </div>
                          ) : rank === 2 ? (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-slate-300 to-rose-400 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
                              2
                            </div>
                          ) : rank === 3 ? (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-amber-700 to-red-800 text-white font-black flex items-center justify-center text-sm shadow-md">
                              3
                            </div>
                          ) : (
                            <span className="text-sm sm:text-base font-extrabold text-rose-300/80 font-mono">
                              #{rank}
                            </span>
                          )}
                        </div>

                        {/* Nickname & Class */}
                        <div className="min-w-0 flex flex-col gap-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm sm:text-base font-black text-white truncate">
                              {record.nickname || '익명 하드코어 용사'}
                            </span>
                            {record.hasRankingRecord && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-0.5">
                                <Sparkles className="w-2.5 h-2.5 text-amber-400" /> 랭커
                              </span>
                            )}
                            {isMe && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-black bg-emerald-500 text-slate-950 shrink-0">
                                나 (ME)
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            {getClassBadge(record.playerClass)}
                            {record.clearedAt && (
                              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-slate-500" />
                                {new Date(record.clearedAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Clear Time */}
                      <div className="text-right shrink-0">
                        <div className="flex items-center justify-end gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-rose-400" />
                          <span className="font-mono text-base sm:text-lg font-black text-rose-300">
                            {Number(record.clearTime).toFixed(2)}s
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500">
                          정복 시간
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            {activeTab === 'RANK' ? (
              <>
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>랭크 모드는 오직 보스 「별빛」만을 상대하는 1:1 스피드런 모드입니다 (11-1 조무래기 소환 없음).</span>
              </>
            ) : (
              <>
                <Skull className="w-4 h-4 text-rose-400" />
                <span>하드코어 모드는 단 1회 사망 시 리셋되며, 보스 「 ERROR」를 격파해야 명단에 등재됩니다.</span>
              </>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all cursor-pointer"
          >
            닫기
          </button>
        </div>
      </motion.div>
    </div>
  );
};
