import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  X,
  Sparkles,
  Zap,
  Layers,
  Sliders,
  RotateCcw,
  LogOut,
  CheckCircle,
  Plus,
  Minus,
  Trash2,
  Lock,
  Unlock,
  KeyRound,
  FileCode,
  Shield,
  Clock,
  Swords,
  Crosshair,
  Award,
  Eye,
} from 'lucide-react';
import { AdminSettings } from '../types/admin';
import { SKILL_DEFINITIONS } from '../data/encyclopedia';
import { BLUEPRINT_LIST } from '../data/blueprints';
import { sound } from '../utils/sound';

interface AdminControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminSettings: AdminSettings;
  onUpdateAdminSettings: (newSettings: AdminSettings) => void;
  onOpenDataAdmin: () => void;
  isUnlocked: boolean;
  onUnlockSuccess: () => void;
  onResetSettings: () => void;
  onLockAdmin?: () => void;
}

const VALID_ADMIN_PASSWORDS = ['18273645'];

export const AdminControlModal: React.FC<AdminControlModalProps> = ({
  isOpen,
  onClose,
  adminSettings,
  onUpdateAdminSettings,
  onOpenDataAdmin,
  isUnlocked,
  onUnlockSuccess,
  onResetSettings,
  onLockAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<'MODE_TOGGLE' | 'CUSTOM_SKILLS' | 'CUSTOM_BLUEPRINTS' | 'CUSTOM_ULTIMATE' | 'SKILL_STATS'>('MODE_TOGGLE');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedSkillTab, setSelectedSkillTab] = useState<string>('10-13');

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    const entered = passwordInput.trim();
    if (VALID_ADMIN_PASSWORDS.includes(entered)) {
      onUnlockSuccess();
      setPasswordInput('');
      sound.playLevelUp?.();
      showToast('관리자 인증에 성공했습니다!');
    } else {
      setPasswordError('비밀번호가 올바르지 않습니다.');
      sound.playHit?.();
    }
  };

  // Toggle master admin active state
  const handleToggleAdminActive = () => {
    const nextState = !adminSettings.isAdminActive;
    onUpdateAdminSettings({
      ...adminSettings,
      isAdminActive: nextState,
    });
    sound.playLevelUp?.();
    showToast(nextState ? '관리자 모드가 활성화되었습니다! (랭킹/클리어 미등록 적용)' : '관리자 모드가 비활성화되었습니다. (일반 유저 상태)');
  };

  // Skill Preset handlers
  const handleSetSkillCount = (code: string, count: number) => {
    const nextStartingSkills = { ...adminSettings.startingSkills };
    if (count <= 0) {
      delete nextStartingSkills[code];
    } else {
      nextStartingSkills[code] = Math.min(99, count);
    }
    onUpdateAdminSettings({
      ...adminSettings,
      startingSkills: nextStartingSkills,
    });
  };

  // Blueprint preset handlers
  const handleAddBlueprint = (bpId: string) => {
    onUpdateAdminSettings({
      ...adminSettings,
      startingBlueprints: [...adminSettings.startingBlueprints, bpId],
    });
  };

  const handleRemoveBlueprint = (index: number) => {
    const next = [...adminSettings.startingBlueprints];
    next.splice(index, 1);
    onUpdateAdminSettings({
      ...adminSettings,
      startingBlueprints: next,
    });
  };

  const handleClearBlueprints = () => {
    onUpdateAdminSettings({
      ...adminSettings,
      startingBlueprints: [],
    });
  };

  // Skill Stat Modifiers
  const updateSkillStat = (skillKey: string, field: string, value: number) => {
    onUpdateAdminSettings({
      ...adminSettings,
      skillStats: {
        ...adminSettings.skillStats,
        [skillKey]: {
          ...(adminSettings.skillStats[skillKey] || {}),
          [field]: value,
        },
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-4xl bg-slate-900 border-2 border-amber-500/50 rounded-3xl overflow-hidden shadow-2xl flex flex-col my-auto max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-inner">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black text-white">관리자 컨트롤 센터 (Admin Mode)</h3>
                {isUnlocked ? (
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                      adminSettings.isAdminActive
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {adminSettings.isAdminActive ? '● 관리자 모드 ON' : '○ 관리자 모드 OFF'}
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> 인증 필요
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                10-1~10-13 전체 스킬 스탯 튜닝, 시작 스킬/설계도 프리셋, 랭킹 차단 보장
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-amber-500 text-slate-950 font-black text-xs px-4 py-2 text-center"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>

        {/* LOCKED SCREEN: PASSWORD REQUIRED */}
        {!isUnlocked ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 flex items-center justify-center text-amber-400">
              <KeyRound className="w-8 h-8" />
            </div>
            <div className="space-y-1.5 max-w-sm">
              <h4 className="text-lg font-black text-white">관리자 비밀번호 입력</h4>
              <p className="text-xs text-slate-400">
                관리자 모드를 사용하려면 지정된 관리자 암호를 입력해야 합니다.
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="w-full max-w-xs space-y-3">
              <div className="relative">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="비밀번호 입력..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-center font-mono font-bold text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                  autoFocus
                />
              </div>

              {passwordError && (
                <p className="text-xs text-rose-400 font-bold">{passwordError}</p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs transition-all shadow-md cursor-pointer"
              >
                관리자 인증하기
              </button>
            </form>
          </div>
        ) : (
          /* UNLOCKED: FULL ADMIN CONTROLS */
          <>
            {/* Notice Alert Box: 랭킹 및 클리어 목록에 남지 않음 안내 */}
            <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-base">🛡️</span>
                <span className="text-slate-300">
                  <strong className="text-amber-400">관리자 상태 보장:</strong> 관리자 모드가 켜져 있는 동안에는{' '}
                  <strong className="text-rose-400 underline decoration-rose-500/40">별빛 랭킹 및 하드코어 클리어 명단에 절대 등록되지 않습니다.</strong>
                </span>
              </div>
              <button
                onClick={onOpenDataAdmin}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-bold border border-slate-700 flex items-center gap-1 transition-all cursor-pointer"
              >
                <KeyRound className="w-3 h-3 text-amber-400" />
                <span>기존 랭킹 DB 관리 &gt;</span>
              </button>
            </div>

            {/* Tab Buttons */}
            <div className="flex border-b border-slate-800 px-4 sm:px-6 pt-3 gap-2 overflow-x-auto bg-slate-950/30">
              {[
                { id: 'MODE_TOGGLE', label: '⚡ 관리자 스위치 & 모드 혜택', icon: Zap },
                { id: 'CUSTOM_SKILLS', label: '⚔️ 시작 스킬 & 개수 지정', icon: Swords },
                { id: 'CUSTOM_BLUEPRINTS', label: '📜 설계도 무제한 빌드', icon: Layers },
                { id: 'CUSTOM_ULTIMATE', label: '🔮 궁극기 프리셋 & 무한 난사', icon: Sparkles },
                { id: 'SKILL_STATS', label: '⚙️ 10-1~10-13 전체 스탯 커스텀', icon: Sliders },
              ].map((t) => {
                const Icon = t.icon;
                const isSel = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as any)}
                    className={`py-2.5 px-3.5 rounded-t-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all whitespace-nowrap border-b-2 cursor-pointer ${
                      isSel
                        ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSel ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-grow space-y-5">
              {/* TAB 1: MODE TOGGLE */}
              {activeTab === 'MODE_TOGGLE' && (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-950/80 to-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-black text-white">관리자 모드 (Admin Mode) 마스터 스위치</h4>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                        관리자 모드를 활성화하면 아래 설정한 <strong>시작 스킬 프리셋</strong>, <strong>원하는 만큼의 시작 설계도</strong>,{' '}
                        <strong>10-1~10-13 스탯 튜닝</strong>이 실제 플레이에 즉시 적용되며, 승리 시에도 랭킹/클리어 명단에 기록이 남지 않습니다.
                      </p>
                    </div>
                    <button
                      onClick={handleToggleAdminActive}
                      className={`px-5 py-3 rounded-2xl font-black text-sm tracking-wide transition-all cursor-pointer shrink-0 shadow-lg flex items-center gap-2 ${
                        adminSettings.isAdminActive
                          ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                      }`}
                    >
                      {adminSettings.isAdminActive ? (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>관리자 모드 끄기 (OFF)</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-4 h-4" />
                          <span>관리자 모드 켜기 (ON)</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Disable Level-Up Skills Option */}
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-rose-400" />
                      <span>레벨업 및 100 XP 달성 시 스킬 안 받기 (스킬 획득 비활성화)</span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      레벨이 오르거나 100 XP를 달성해도 스킬 선택 팝업이 뜨지 않으며, 새로운 스킬을 일체 획득하지 않고 사전 설정된 스탯/스킬만으로 플레이합니다.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={adminSettings.disableLevelUpSkills}
                    onChange={(e) =>
                      onUpdateAdminSettings({
                        ...adminSettings,
                        disableLevelUpSkills: e.target.checked,
                      })
                    }
                    className="w-5 h-5 accent-rose-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Blueprint across all modes feature */}
                  <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-cyan-400" />
                          <span>설계도 시스템 타 모드(스토리 / 난투 / 랭크) 확장 및 쿠폰 지급</span>
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          하드코어 모드뿐만 아니라 스토리, 난투, 랭크 모드에서도 시작 시 원하는 만큼의 설계도 쿠폰을 지급받아 장비를 선택할 수 있습니다.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={adminSettings.allowBlueprintsInAllModes}
                        onChange={(e) =>
                          onUpdateAdminSettings({
                            ...adminSettings,
                            allowBlueprintsInAllModes: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-amber-500 cursor-pointer"
                      />
                    </div>

                    {adminSettings.allowBlueprintsInAllModes && (
                      <div className="pt-3 border-t border-slate-800/80 flex items-center gap-3">
                        <span className="text-xs text-slate-300 font-bold">시작 시 지급할 설계도 선택 쿠폰 개수:</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              onUpdateAdminSettings({
                                ...adminSettings,
                                blueprintCouponsToGive: Math.max(0, adminSettings.blueprintCouponsToGive - 1),
                              })
                            }
                            className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-mono font-bold text-amber-300 text-sm">
                            {adminSettings.blueprintCouponsToGive}개
                          </span>
                          <button
                            onClick={() =>
                              onUpdateAdminSettings({
                                ...adminSettings,
                                blueprintCouponsToGive: Math.min(20, adminSettings.blueprintCouponsToGive + 1),
                              })
                            }
                            className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
                          >
                            +
                          </button>
                          <button
                            onClick={() =>
                              onUpdateAdminSettings({
                                ...adminSettings,
                                blueprintCouponsToGive: 15,
                              })
                            }
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-cyan-300 font-bold ml-2 cursor-pointer"
                          >
                            전체 선택 (15개)
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: CUSTOM SKILLS WITH COUNTS */}
              {activeTab === 'CUSTOM_SKILLS' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-300">
                      시작 시 지급할 <strong>스킬 코드와 중첩 개수</strong>를 직접 지정하세요. 게임 시작 시 즉시 해당 레벨로 지급됩니다.
                    </span>
                    <button
                      onClick={() =>
                        onUpdateAdminSettings({
                          ...adminSettings,
                          startingSkills: {},
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 text-xs font-bold border border-slate-700 transition-all cursor-pointer"
                    >
                      초기화
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SKILL_DEFINITIONS.filter((s) => s.probability > 0).map((skill) => {
                      const count = adminSettings.startingSkills[skill.code] || 0;
                      return (
                        <div
                          key={skill.id}
                          className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                            count > 0
                              ? 'bg-slate-800/90 border-amber-400/60 shadow-md shadow-amber-500/10'
                              : 'bg-slate-950/40 border-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-900 text-amber-400">
                                [{skill.code}]
                              </span>
                              <h5 className="font-bold text-xs text-white truncate">{skill.name}</h5>
                            </div>
                            <p className="text-[10px] text-slate-400 truncate">{skill.type} • {skill.upgradeEffect || skill.description}</p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => handleSetSkillCount(skill.code, count - 1)}
                              disabled={count <= 0}
                              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white font-bold text-xs flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <input
                              type="number"
                              min={0}
                              max={99}
                              value={count}
                              onChange={(e) => handleSetSkillCount(skill.code, parseInt(e.target.value, 10) || 0)}
                              className="w-10 text-center font-mono font-black text-amber-300 bg-slate-900 border border-slate-700 rounded-lg py-1 text-xs"
                            />
                            <button
                              onClick={() => handleSetSkillCount(skill.code, count + 1)}
                              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleSetSkillCount(skill.code, count + 5)}
                              className="px-1.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-amber-400 font-bold cursor-pointer"
                              title="+5개 추가"
                            >
                              +5
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: CUSTOM BLUEPRINTS (UNLIMITED) */}
              {activeTab === 'CUSTOM_BLUEPRINTS' && (
                <div className="space-y-4">
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs text-slate-300">
                      게임 시작 시 <strong>원하는 만큼 무제한으로 설계도 장비</strong>를 사전 장착한 상태로 출격할 수 있습니다. (현재: {adminSettings.startingBlueprints.length}개 장착)
                    </span>
                    {adminSettings.startingBlueprints.length > 0 && (
                      <button
                        onClick={handleClearBlueprints}
                        className="px-2.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 text-xs font-bold border border-rose-500/40 cursor-pointer"
                      >
                        장착 전체 해제
                      </button>
                    )}
                  </div>

                  <div>
                    <h5 className="text-xs font-bold text-slate-400 mb-2">원하는 설계도를 클릭하여 추가 (중복 장착 가능):</h5>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                      {BLUEPRINT_LIST.map((bp) => {
                        const currentCount = adminSettings.startingBlueprints.filter((id) => id === bp.id).length;
                        return (
                          <button
                            key={bp.id}
                            onClick={() => handleAddBlueprint(bp.id)}
                            className="p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800 border border-slate-800 hover:border-amber-400/60 text-left transition-all cursor-pointer flex flex-col justify-between group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-slate-400 group-hover:text-amber-300">
                                {bp.typeLabel} #{bp.index}
                              </span>
                              {currentCount > 0 && (
                                <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-amber-500 text-slate-950">
                                  x{currentCount}
                                </span>
                              )}
                            </div>
                            <h6 className="font-extrabold text-xs text-white truncate mt-1">{bp.name}</h6>
                            <p className="text-[10px] text-slate-400 truncate mt-0.5">{bp.effectDescription}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {adminSettings.startingBlueprints.length > 0 && (
                    <div className="pt-4 border-t border-slate-800">
                      <h5 className="text-xs font-bold text-amber-400 mb-2">장착된 설계도 목록 (클릭 시 1개 제거):</h5>
                      <div className="flex flex-wrap gap-1.5">
                        {adminSettings.startingBlueprints.map((bpId, idx) => {
                          const bp = BLUEPRINT_LIST.find((b) => b.id === bpId);
                          if (!bp) return null;
                          return (
                            <button
                              key={`${bpId}_${idx}`}
                              onClick={() => handleRemoveBlueprint(idx)}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500 text-xs text-slate-300 hover:text-rose-200 flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <span>{bp.name}</span>
                              <span className="text-[10px] text-slate-500 hover:text-rose-400">×</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SKILL STATS OVERRIDES (10-1 ~ 10-13 ALL SKILLS) */}
              {activeTab === 'SKILL_STATS' && (
                <div className="space-y-4">
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                    <strong>10-1부터 10-13까지 모든 스킬의 스탯</strong>을 창에 적어 직접 변경할 수 있습니다. 관리자 모드 활성화 시에만 적용되며 일반 게임에는 영향을 주지 않습니다.
                  </div>

                  {/* Skill Sub-tabs */}
                  <div className="flex gap-1.5 overflow-x-auto pb-2 border-b border-slate-800">
                    {[
                      { code: '10-1', label: '10-1 폭발' },
                      { code: '10-2', label: '10-2 베기' },
                      { code: '10-3', label: '10-3 마법' },
                      { code: '10-4', label: '10-4 낙인' },
                      { code: '10-5', label: '10-5 마지막일격' },
                      { code: '10-6', label: '10-6 영혼수확' },
                      { code: '10-7', label: '10-7 저리꺼져' },
                      { code: '10-8', label: '10-8 별비' },
                      { code: '10-9', label: '10-9 단검' },
                      { code: '10-10', label: '10-10 사슬' },
                      { code: '10-11', label: '10-11 보호막' },
                      { code: '10-12', label: '10-12 자동투척' },
                      { code: '10-13', label: '10-13 마상창시합' },
                    ].map((s) => (
                      <button
                        key={s.code}
                        onClick={() => setSelectedSkillTab(s.code)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                          selectedSkillTab === s.code
                            ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/30'
                            : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  {/* Dynamic Skill Controls based on selectedSkillTab */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
                    {/* 10-1 */}
                    {selectedSkillTab === '10-1' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-amber-400">[10-1] 폭발 (Explosion) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 피해량</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-1']?.baseDamage ?? 6}
                              onChange={(e) => updateSkillStat('10-1', 'baseDamage', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 6</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">중첩당 피해 증가</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-1']?.damagePerStack ?? 1}
                              onChange={(e) => updateSkillStat('10-1', 'damagePerStack', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 1</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">폭발 반경 (px)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-1']?.baseRadius ?? 200}
                              onChange={(e) => updateSkillStat('10-1', 'baseRadius', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 200px (5칸)</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">쿨타임 (초)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-1']?.baseCooldown ?? 10}
                              onChange={(e) => updateSkillStat('10-1', 'baseCooldown', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 10초</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-2 */}
                    {selectedSkillTab === '10-2' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-amber-400">[10-2] 베기 (Slash) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 피해량</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-2']?.baseDamage ?? 5}
                              onChange={(e) => updateSkillStat('10-2', 'baseDamage', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 5</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">중첩당 피해 증가</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-2']?.damagePerStack ?? 1}
                              onChange={(e) => updateSkillStat('10-2', 'damagePerStack', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 1</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 사거리/반경</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-2']?.baseRadius ?? 130}
                              onChange={(e) => updateSkillStat('10-2', 'baseRadius', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 130px</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">쿨타임 (초)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-2']?.baseCooldown ?? 5}
                              onChange={(e) => updateSkillStat('10-2', 'baseCooldown', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 5초</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-3 */}
                    {selectedSkillTab === '10-3' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-amber-400">[10-3] 마법 (Magic Orb) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 마법 피해량</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-3']?.baseDamage ?? 7}
                              onChange={(e) => updateSkillStat('10-3', 'baseDamage', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 7</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">중첩당 비행속도 배율 증가</label>
                            <input
                              type="number"
                              step="0.1"
                              value={adminSettings.skillStats['10-3']?.speedMultPerStack ?? 0.8}
                              onChange={(e) => updateSkillStat('10-3', 'speedMultPerStack', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: +0.8</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">쿨타임 (초)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-3']?.baseCooldown ?? 12}
                              onChange={(e) => updateSkillStat('10-3', 'baseCooldown', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 12초</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-4 낙인 */}
                    {selectedSkillTab === '10-4' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-orange-400">[10-4] 낙인 (Stigma) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 요구 낙인 수</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-4']?.requiredStigma ?? 10}
                              onChange={(e) => updateSkillStat('10-4', 'requiredStigma', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 10개 (3중첩당 -1)</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">초당 데미지 (DPS)</label>
                            <input
                              type="number"
                              step="0.5"
                              value={adminSettings.skillStats['10-4']?.baseDamagePerSec ?? 1}
                              onChange={(e) => updateSkillStat('10-4', 'baseDamagePerSec', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-orange-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 1 (2중첩당 +0.5)</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">지속시간 (초)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-4']?.duration ?? 10}
                              onChange={(e) => updateSkillStat('10-4', 'duration', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 10초</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-5 */}
                    {selectedSkillTab === '10-5' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-amber-400">[10-5] 마지막 일격 (유령 무적 잔류) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">유령 잔류 지속시간 (초)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-5']?.ghostDuration ?? 10}
                              onChange={(e) => updateSkillStat('10-5', 'ghostDuration', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 10초</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">중첩당 지속시간 감소 (초)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-5']?.durationReductionPerStack ?? 1}
                              onChange={(e) => updateSkillStat('10-5', 'durationReductionPerStack', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-rose-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 1초</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-6 영혼 수확 */}
                    {selectedSkillTab === '10-6' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-purple-400">[10-6] 영혼 수확 (Soul Harvest) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 요구 영혼 수</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-6']?.requiredSouls ?? 15}
                              onChange={(e) => updateSkillStat('10-6', 'requiredSouls', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-purple-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 15개 (3중첩당 -1)</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">영혼 폭발 기본 피해</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-6']?.baseDamage ?? 10}
                              onChange={(e) => updateSkillStat('10-6', 'baseDamage', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-rose-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 10 (중첩당 +20%)</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">폭발 반경 (px)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-6']?.baseRadius ?? 160}
                              onChange={(e) => updateSkillStat('10-6', 'baseRadius', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 160px (4칸)</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-7 */}
                    {selectedSkillTab === '10-7' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-amber-400">[10-7] 저리 꺼져 (Go Away) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">추가 피해량 (%)</label>
                            <input
                              type="number"
                              step="0.5"
                              value={((adminSettings.skillStats['10-7']?.damageBonusPercent ?? 0.025) * 100).toFixed(1)}
                              onChange={(e) => updateSkillStat('10-7', 'damageBonusPercent', (parseFloat(e.target.value) || 0) / 100)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 2.5%</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">넉백 파워</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-7']?.knockbackBonus ?? 35}
                              onChange={(e) => updateSkillStat('10-7', 'knockbackBonus', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 35</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">중첩당 공격속도 증가 (%)</label>
                            <input
                              type="number"
                              step="0.5"
                              value={((adminSettings.skillStats['10-7']?.attackSpeedBonusPerStack ?? 0.015) * 100).toFixed(1)}
                              onChange={(e) => updateSkillStat('10-7', 'attackSpeedBonusPerStack', (parseFloat(e.target.value) || 0) / 100)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-emerald-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 1.5%</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-8 */}
                    {selectedSkillTab === '10-8' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-amber-400">[10-8] 별 이스터에그 (Star Easter Egg) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">일반 몬스터 피해</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-8']?.normalDamage ?? 1}
                              onChange={(e) => updateSkillStat('10-8', 'normalDamage', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 1</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">별빛 보스 대상 피해</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-8']?.starlightDamage ?? 10}
                              onChange={(e) => updateSkillStat('10-8', 'starlightDamage', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-rose-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 10</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">투사체 개수</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-8']?.projectileCount ?? 16}
                              onChange={(e) => updateSkillStat('10-8', 'projectileCount', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 16개</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-9 */}
                    {selectedSkillTab === '10-9' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-amber-400">[10-9] 단검 (Dagger) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 데미지</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-9']?.baseDamage ?? 5}
                              onChange={(e) => updateSkillStat('10-9', 'baseDamage', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 5</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">중첩당 단검 수량 증가</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-9']?.daggersPerStack ?? 1}
                              onChange={(e) => updateSkillStat('10-9', 'daggersPerStack', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-emerald-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 1자루</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">쿨타임 (초)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-9']?.baseCooldown ?? 7}
                              onChange={(e) => updateSkillStat('10-9', 'baseCooldown', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 7초</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-10 사슬 */}
                    {selectedSkillTab === '10-10' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-cyan-400">[10-10] 사슬 (Chain) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">사슬 연결 확률 (%)</label>
                            <input
                              type="number"
                              step="1"
                              value={Math.round((adminSettings.skillStats['10-10']?.chainChance ?? 0.15) * 100)}
                              onChange={(e) => updateSkillStat('10-10', 'chainChance', (parseFloat(e.target.value) || 0) / 100)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 15%</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 연결 반경 (px)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-10']?.baseRadius ?? 120}
                              onChange={(e) => updateSkillStat('10-10', 'baseRadius', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 120px (3칸, 3중첩당 +20px)</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">피해 전달 비율 (%)</label>
                            <input
                              type="number"
                              step="5"
                              value={Math.round((adminSettings.skillStats['10-10']?.damageShareRatio ?? 0.30) * 100)}
                              onChange={(e) => updateSkillStat('10-10', 'damageShareRatio', (parseFloat(e.target.value) || 0) / 100)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-emerald-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 30%</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-11 */}
                    {selectedSkillTab === '10-11' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-amber-400">[10-11] 보호막 (Shield) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 보호막 용량</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-11']?.baseShieldHp ?? 10}
                              onChange={(e) => updateSkillStat('10-11', 'baseShieldHp', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 10</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">중첩당 용량 증가</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-11']?.shieldHpPerStack ?? 1}
                              onChange={(e) => updateSkillStat('10-11', 'shieldHpPerStack', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: +1</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 재생 주기(초)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-11']?.baseCooldown ?? 10}
                              onChange={(e) => updateSkillStat('10-11', 'baseCooldown', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 10초</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">중첩당 쿨타임 감소</label>
                            <input
                              type="number"
                              step="0.1"
                              value={adminSettings.skillStats['10-11']?.cdReductionPerStack ?? 0.5}
                              onChange={(e) => updateSkillStat('10-11', 'cdReductionPerStack', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 0.5초</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-12 */}
                    {selectedSkillTab === '10-12' && (
                      <div className="space-y-3">
                        <h5 className="font-bold text-sm text-amber-400">[10-12] 단검 자동투척 (Passive Dagger) 스탯 조정</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">기본 투척 데미지</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-12']?.baseDamage ?? 5}
                              onChange={(e) => updateSkillStat('10-12', 'baseDamage', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 5</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">자동 투척 주기(초)</label>
                            <input
                              type="number"
                              step="0.5"
                              value={adminSettings.skillStats['10-12']?.baseInterval ?? 7}
                              onChange={(e) => updateSkillStat('10-12', 'baseInterval', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-cyan-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 7초</span>
                          </div>
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                            <label className="text-slate-400 block font-bold mb-1">중첩당 단검 수량 증가</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-12']?.daggersPerStack ?? 1}
                              onChange={(e) => updateSkillStat('10-12', 'daggersPerStack', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 font-mono text-emerald-300 font-bold"
                            />
                            <span className="text-[10px] text-slate-500">기본값: +1자루</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10-13 */}
                    {selectedSkillTab === '10-13' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-sm text-cyan-400">[10-13] 마상창시합 (Jousting) 스탯 조정</h5>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                            <label className="text-slate-400 block font-bold">중첩당 대시 쿨타임 감소 (%)</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                step="1"
                                value={Math.round((adminSettings.skillStats['10-13']?.cdReductionPerStack ?? 0.05) * 100)}
                                onChange={(e) => updateSkillStat('10-13', 'cdReductionPerStack', (parseFloat(e.target.value) || 0) / 100)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-cyan-300 font-bold text-sm"
                              />
                              <span className="text-slate-400 font-mono">%</span>
                            </div>
                            <span className="text-[10px] text-slate-500">기본값: 5%</span>
                          </div>

                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                            <label className="text-slate-400 block font-bold">중첩당 관통 데미지 증가 (%)</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                step="1"
                                value={Math.round((adminSettings.skillStats['10-13']?.dmgMultiplierPerStack ?? 0.10) * 100)}
                                onChange={(e) => updateSkillStat('10-13', 'dmgMultiplierPerStack', (parseFloat(e.target.value) || 0) / 100)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-rose-300 font-bold text-sm"
                              />
                              <span className="text-slate-400 font-mono">%</span>
                            </div>
                            <span className="text-[10px] text-slate-500">기본값: 10%</span>
                          </div>

                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                            <label className="text-slate-400 block font-bold">중첩당 대시 거리 증가 (%)</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                step="1"
                                value={Math.round((adminSettings.skillStats['10-13']?.distMultiplierPerStack ?? 0.10) * 100)}
                                onChange={(e) => updateSkillStat('10-13', 'distMultiplierPerStack', (parseFloat(e.target.value) || 0) / 100)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-emerald-300 font-bold text-sm"
                              />
                              <span className="text-slate-400 font-mono">%</span>
                            </div>
                            <span className="text-[10px] text-slate-500">기본값: 10%</span>
                          </div>

                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                            <label className="text-slate-400 block font-bold">기본 관통 피해량</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-13']?.baseDamage ?? 3}
                              onChange={(e) => updateSkillStat('10-13', 'baseDamage', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-white font-bold text-sm"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 3</span>
                          </div>

                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                            <label className="text-slate-400 block font-bold">기본 대시 비거리 (px)</label>
                            <input
                              type="number"
                              value={adminSettings.skillStats['10-13']?.baseDistance ?? 320}
                              onChange={(e) => updateSkillStat('10-13', 'baseDistance', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-white font-bold text-sm"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 320px</span>
                          </div>

                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                            <label className="text-slate-400 block font-bold">기본 대시 쿨타임 (초)</label>
                            <input
                              type="number"
                              step="0.1"
                              value={adminSettings.skillStats['10-13']?.baseCooldown ?? 2.5}
                              onChange={(e) => updateSkillStat('10-13', 'baseCooldown', parseFloat(e.target.value) || 0)}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-white font-bold text-sm"
                            />
                            <span className="text-[10px] text-slate-500">기본값: 2.5초</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playHit?.();
                    onResetSettings();
                    showToast('🔄 관리자 모든 스탯 및 프리셋이 기본값으로 초기화되었습니다!');
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 border border-rose-500/50 hover:border-rose-400 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                  title="모든 관리자 설정을 기본 상태로 복원"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
                  <span>설정 초기화</span>
                </button>

                {onLockAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playHit?.();
                      onLockAdmin();
                      showToast('🔒 관리자 인증이 잠겼습니다. 비밀번호를 다시 입력해야 합니다.');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/50 hover:border-amber-400 text-amber-300 hover:text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                    title="관리자 인증 잠금 (비밀번호 재인증 필요)"
                  >
                    <LogOut className="w-3.5 h-3.5 text-amber-400" />
                    <span>인증 잠금</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 hidden sm:inline">
                  {adminSettings.isAdminActive ? (
                    <span className="text-emerald-400 font-bold">● 관리자 가동 중</span>
                  ) : (
                    <span>관리자 OFF</span>
                  )}
                </span>
                <button
                  onClick={() => {
                    sound.playHit?.();
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer shadow-md transition-all"
                >
                  설정 완료 및 닫기
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};
