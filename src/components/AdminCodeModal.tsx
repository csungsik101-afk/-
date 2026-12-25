import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  KeyRound,
  ShieldAlert,
  Trash2,
  RefreshCw,
  X,
  Lock,
  Unlock,
  CheckCircle,
  AlertTriangle,
  User,
  Clock,
  Trophy,
  Skull,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { RankingRecord, HardcoreClearRecord } from '../types/game';
import {
  fetchTop10Rankings,
  deleteRankingRecord,
  resetAllRankings,
  fetchHardcoreClears,
  deleteHardcoreClearRecord,
  resetAllHardcoreClears,
} from '../services/rankingService';
import { isFirebaseReady } from '../services/firebase';

interface AdminCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRankingUpdated?: () => void;
  onOpenAdminControl?: () => void;
}

// Master passcode designated by administrator
const VALID_PASSWORDS = ['18273645'];

export const AdminCodeModal: React.FC<AdminCodeModalProps> = ({
  isOpen,
  onClose,
  onRankingUpdated,
  onOpenAdminControl,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Tab: 'RANK' or 'HARDCORE'
  const [adminTab, setAdminTab] = useState<'RANK' | 'HARDCORE'>('RANK');

  // Ranking data
  const [rankingRecords, setRankingRecords] = useState<RankingRecord[]>([]);
  // Hardcore clears data
  const [hardcoreRecords, setHardcoreRecords] = useState<HardcoreClearRecord[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      setPasswordInput('');
      setErrorMsg(null);
      setToastMessage(null);
      setConfirmDeleteId(null);
      setConfirmResetAll(false);
    } else if (isAuthenticated) {
      loadAllData();
    }
  }, [isOpen, isAuthenticated]);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [ranks, hc] = await Promise.all([
        fetchTop10Rankings(),
        fetchHardcoreClears(),
      ]);
      setRankingRecords(ranks);
      setHardcoreRecords(hc);
    } catch (err: any) {
      showToast('데이터 불러오기 실패', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (text: string, type: 'success' | 'error') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleAuthenticate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const entered = passwordInput.trim();
    if (!entered) {
      setErrorMsg('비밀번호를 입력해 주세요.');
      return;
    }

    const isCorrect = VALID_PASSWORDS.includes(entered);

    if (isCorrect) {
      setIsAuthenticated(true);
      setPasswordInput('');
      setErrorMsg(null);
      loadAllData();
    } else {
      setErrorMsg('비밀번호가 올바르지 않습니다.');
    }
  };

  // --- RANKING ACTIONS ---
  const handleDeleteRankingSingle = async (record: RankingRecord) => {
    const targetId = record.id || record.playerId;
    setIsDeleting(targetId);
    setConfirmDeleteId(null);

    const res = await deleteRankingRecord(targetId);
    setIsDeleting(null);

    if (res.success) {
      showToast(`「${record.nickname}」님의 별빛 랭킹 기록이 삭제되었습니다.`, 'success');
      setRankingRecords((prev) => prev.filter((r) => (r.id || r.playerId) !== targetId));
      if (onRankingUpdated) onRankingUpdated();
    } else {
      showToast(res.error || '삭제 중 오류가 발생했습니다.', 'error');
    }
  };

  const handleResetAllRankings = async () => {
    setIsDeleting('ALL_RANK');
    setConfirmResetAll(false);

    const res = await resetAllRankings();
    setIsDeleting(null);

    if (res.success) {
      showToast(`전체 ${res.deletedCount}개의 랭킹 기록이 모두 초기화되었습니다.`, 'success');
      setRankingRecords([]);
      if (onRankingUpdated) onRankingUpdated();
    } else {
      showToast(res.error || '초기화 중 오류가 발생했습니다.', 'error');
    }
  };

  // --- HARDCORE ACTIONS ---
  const handleDeleteHardcoreSingle = async (record: HardcoreClearRecord) => {
    const targetId = record.id || record.playerId;
    setIsDeleting(targetId);
    setConfirmDeleteId(null);

    const res = await deleteHardcoreClearRecord(targetId);
    setIsDeleting(null);

    if (res.success) {
      showToast(`「${record.nickname}」님의 하드코어 클리어 기록이 삭제되었습니다.`, 'success');
      setHardcoreRecords((prev) => prev.filter((r) => (r.id || r.playerId) !== targetId));
      if (onRankingUpdated) onRankingUpdated();
    } else {
      showToast(res.error || '삭제 중 오류가 발생했습니다.', 'error');
    }
  };

  const handleResetAllHardcore = async () => {
    setIsDeleting('ALL_HARDCORE');
    setConfirmResetAll(false);

    const res = await resetAllHardcoreClears();
    setIsDeleting(null);

    if (res.success) {
      showToast(`전체 ${res.deletedCount}개의 하드코어 클리어 기록이 모두 초기화되었습니다.`, 'success');
      setHardcoreRecords([]);
      if (onRankingUpdated) onRankingUpdated();
    } else {
      showToast(res.error || '초기화 중 오류가 발생했습니다.', 'error');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasswordInput('');
    setErrorMsg(null);
    setRankingRecords([]);
    setHardcoreRecords([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto animate-fade-in">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-2xl bg-slate-900 border-2 border-slate-700/80 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden relative"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white tracking-wide">
                  관리자 콘솔 (Admin Code)
                </h2>
                {isAuthenticated ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <Unlock className="w-3 h-3" /> 인증됨
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> 잠김
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                랭킹 보드 및 하드코어 클리어 명단 데이터 제어
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && onOpenAdminControl && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAdminControl();
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-1 transition-all cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">모드 설정 패널</span>
              </button>
            )}
            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="로그아웃"
              >
                잠금
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast Alert */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-3 text-xs font-bold text-center border-b flex items-center justify-center gap-1.5 ${
                toastMessage.type === 'success'
                  ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/80 border-rose-500/40 text-rose-200'
              }`}
            >
              {toastMessage.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{toastMessage.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Area */}
        <div className="p-4 sm:p-6">
          {!isAuthenticated ? (
            /* PASSWORD INPUT FORM */
            <form onSubmit={handleAuthenticate} className="max-w-md mx-auto py-6 space-y-4 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2 shadow-inner">
                <Lock className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white mb-1">
                  관리자 비밀번호를 입력하세요
                </h3>
                <p className="text-xs text-slate-400">
                  보안 인증 후 랭킹 및 하드코어 클리어 명단 초기화 / 개별 삭제가 가능합니다.
                </p>
              </div>

              <div className="space-y-2">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="비밀번호 입력..."
                  className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700 focus:border-amber-400 rounded-xl text-center text-white placeholder-slate-500 font-mono tracking-widest text-base focus:outline-none transition-all shadow-inner"
                  autoFocus
                />
                {errorMsg && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-rose-400 font-medium"
                  >
                    {errorMsg}
                  </motion.p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black tracking-wider text-sm transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                인증하기
              </button>
            </form>
          ) : (
            /* AUTHENTICATED MANAGEMENT PANEL */
            <div className="space-y-4">
              {/* Tab Selector: [별빛 랭킹 관리] vs [하드코어 명단 관리] */}
              <div className="flex border-b border-slate-800 bg-slate-950/60 p-1.5 rounded-xl gap-2">
                <button
                  onClick={() => {
                    setAdminTab('RANK');
                    setConfirmDeleteId(null);
                    setConfirmResetAll(false);
                  }}
                  className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-black transition-all flex-1 cursor-pointer ${
                    adminTab === 'RANK'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>별빛 랭킹 관리 ({rankingRecords.length})</span>
                </button>

                <button
                  onClick={() => {
                    setAdminTab('HARDCORE');
                    setConfirmDeleteId(null);
                    setConfirmResetAll(false);
                  }}
                  className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-black transition-all flex-1 cursor-pointer ${
                    adminTab === 'HARDCORE'
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Skull className="w-3.5 h-3.5" />
                  <span>하드코어 명단 관리 ({hardcoreRecords.length})</span>
                </button>
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <div>
                  <span className="text-xs font-bold text-slate-300">
                    {adminTab === 'RANK' ? '등록된 별빛 랭킹: ' : '등록된 하드코어 클리어: '}
                    <strong
                      className={`font-mono ${adminTab === 'RANK' ? 'text-amber-400' : 'text-rose-400'}`}
                    >
                      {adminTab === 'RANK' ? rankingRecords.length : hardcoreRecords.length}건
                    </strong>
                  </span>
                  <p className="text-[11px] text-slate-500">
                    개별 유저 기록을 삭제하거나 전체 데이터를 초기화할 수 있습니다.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={loadAllData}
                    disabled={isLoading}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-700 cursor-pointer"
                    title="새로고침"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
                    <span>새로고침</span>
                  </button>

                  <button
                    onClick={() => setConfirmResetAll(true)}
                    disabled={
                      isDeleting !== null ||
                      (adminTab === 'RANK' ? rankingRecords.length === 0 : hardcoreRecords.length === 0)
                    }
                    className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-500/40 text-rose-300 hover:text-rose-100 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                    <span>
                      {adminTab === 'RANK' ? '랭킹 전체 초기화' : '하드코어 명단 전체 초기화'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Reset All Confirmation Banner */}
              {confirmResetAll && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 rounded-xl bg-rose-950/80 border-2 border-rose-500/70 text-center space-y-2 shadow-xl"
                >
                  <div className="flex items-center justify-center gap-2 text-rose-300 font-black text-sm">
                    <AlertTriangle className="w-5 h-5 text-rose-400" />
                    <span>
                      {adminTab === 'RANK'
                        ? '정말 모든 별빛 랭킹 기록을 초기화하시겠습니까?'
                        : '정말 모든 하드코어 클리어 명단을 초기화하시겠습니까?'}
                    </span>
                  </div>
                  <p className="text-xs text-rose-200/80">
                    Firestore의 모든 해당 데이터가 영구적으로 삭제되며 복구할 수 없습니다.
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-1">
                    <button
                      onClick={adminTab === 'RANK' ? handleResetAllRankings : handleResetAllHardcore}
                      disabled={isDeleting !== null}
                      className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow-md cursor-pointer disabled:opacity-50"
                    >
                      {isDeleting ? '초기화 진행 중...' : '확인 (모두 삭제)'}
                    </button>
                    <button
                      onClick={() => setConfirmResetAll(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
                    >
                      취소
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Records List */}
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {isLoading ? (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <RefreshCw className="w-6 h-6 animate-spin text-amber-400 mx-auto" />
                    <p className="text-xs font-medium">데이터를 불러오는 중...</p>
                  </div>
                ) : adminTab === 'RANK' ? (
                  /* RANKING LIST */
                  rankingRecords.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl space-y-1">
                      <p className="text-sm font-bold text-slate-400">현재 등록된 랭킹 기록이 없습니다.</p>
                      <p className="text-xs">랭크 모드에서 보스를 격파하면 여기에 기록이 등록됩니다.</p>
                    </div>
                  ) : (
                    rankingRecords.map((item, idx) => {
                      const recordId = item.id || item.playerId;
                      const isConfirmingThis = confirmDeleteId === recordId;
                      const isDeletingThis = isDeleting === recordId;

                      return (
                        <div
                          key={recordId || idx}
                          className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                            isConfirmingThis
                              ? 'bg-rose-950/40 border-rose-500/60'
                              : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-6 text-center font-mono font-black text-xs text-amber-400 shrink-0">
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-white truncate">
                                  {item.nickname || '이름 없음'}
                                </span>
                                {item.playerClass && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                                    {item.playerClass}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono mt-0.5">
                                <span className="flex items-center gap-1 text-amber-300 font-bold">
                                  <Clock className="w-3 h-3 text-amber-400" />
                                  {item.clearTime ? `${item.clearTime.toFixed(2)}초` : '-'}
                                </span>
                                <span className="text-slate-600 truncate max-w-[120px] sm:max-w-none">
                                  ID: {item.playerId ? item.playerId.slice(-8) : recordId}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0">
                            {isConfirmingThis ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleDeleteRankingSingle(item)}
                                  disabled={isDeletingThis}
                                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow-sm cursor-pointer disabled:opacity-50"
                                >
                                  {isDeletingThis ? '삭제 중...' : '삭제'}
                                </button>
                                <button
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
                                >
                                  취소
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setConfirmDeleteId(recordId)}
                                disabled={isDeleting !== null}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/50 text-slate-400 hover:text-rose-300 text-xs font-medium flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                                title="이 기록 삭제"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">삭제</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )
                ) : (
                  /* HARDCORE CLEARS LIST */
                  hardcoreRecords.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl space-y-1">
                      <p className="text-sm font-bold text-slate-400">현재 등록된 하드코어 클리어 기록이 없습니다.</p>
                      <p className="text-xs">하드코어 모드에서 보스 ERROR를 격파하면 여기에 등록됩니다.</p>
                    </div>
                  ) : (
                    hardcoreRecords.map((item, idx) => {
                      const recordId = item.id || item.playerId;
                      const isConfirmingThis = confirmDeleteId === recordId;
                      const isDeletingThis = isDeleting === recordId;

                      return (
                        <div
                          key={recordId || idx}
                          className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                            isConfirmingThis
                              ? 'bg-rose-950/40 border-rose-500/60'
                              : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-6 text-center font-mono font-black text-xs text-rose-400 shrink-0">
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-white truncate">
                                  {item.nickname || '이름 없음'}
                                </span>
                                {item.hasRankingRecord && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-0.5">
                                    <Sparkles className="w-2.5 h-2.5" /> 랭커
                                  </span>
                                )}
                                {item.playerClass && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                                    {item.playerClass}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono mt-0.5">
                                <span className="flex items-center gap-1 text-rose-300 font-bold">
                                  <Clock className="w-3 h-3 text-rose-400" />
                                  {item.clearTime ? `${item.clearTime.toFixed(2)}초` : '-'}
                                </span>
                                {item.clearedAt && (
                                  <span className="text-slate-500 flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(item.clearedAt).toLocaleDateString()}
                                  </span>
                                )}
                                <span className="text-slate-600 truncate max-w-[100px] sm:max-w-none">
                                  ID: {item.playerId ? item.playerId.slice(-8) : recordId}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0">
                            {isConfirmingThis ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleDeleteHardcoreSingle(item)}
                                  disabled={isDeletingThis}
                                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow-sm cursor-pointer disabled:opacity-50"
                                >
                                  {isDeletingThis ? '삭제 중...' : '삭제'}
                                </button>
                                <button
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
                                >
                                  취소
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setConfirmDeleteId(recordId)}
                                disabled={isDeleting !== null}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/50 text-slate-400 hover:text-rose-300 text-xs font-medium flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                                title="이 기록 삭제"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">삭제</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
