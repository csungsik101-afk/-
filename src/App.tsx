import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HUD } from './components/HUD';
import { GameCanvas } from './components/GameCanvas';
import { LevelUpModal } from './components/LevelUpModal';
import { SkillSelectModal } from './components/SkillSelectModal';
import { QuestModal } from './components/QuestModal';
import { CodexModal } from './components/CodexModal';
import { WaveBanner } from './components/WaveBanner';
import { GameOverModal } from './components/GameOverModal';
import { ClassSelectModal } from './components/ClassSelectModal';
import { HomeModeSelect } from './components/HomeModeSelect';
import { BlueprintSelectionModal } from './components/BlueprintSelectionModal';
import { BlueprintInventoryModal } from './components/BlueprintInventoryModal';
import { RankingModal } from './components/RankingModal';
import { AdminCodeModal } from './components/AdminCodeModal';
import { AdminControlModal } from './components/AdminControlModal';
import { UltimatePadModal } from './components/UltimatePadModal';
import { UltimateType, ULTIMATE_DEFINITIONS, getUltimateBySum } from './types/ultimate';
import { AdminSettings } from './types/admin';
import { getStoredAdminSettings, saveAdminSettings, resetAdminSettingsToDefault } from './services/adminService';
import { checkSatisfiedSynergies, calculateBlueprintStats } from './data/blueprints';
import { PlayerStats, AcquiredSkill, ActiveStatusEffect, QuestState, SkillDefinition, EnemyEntity, PlayerClassType, CLASS_BASE_STATS, GameModeType } from './types/game';
import { SKILL_DEFINITIONS, WAVE_CONFIGS } from './data/encyclopedia';
import { sound } from './utils/sound';
import { Sparkles, Bug, AlertTriangle } from 'lucide-react';

export default function App() {
  // --- CORE GAME STATE ---
  const [playerClass, setPlayerClass] = useState<PlayerClassType | null>(null);
  const [gameMode, setGameMode] = useState<GameModeType | null>(null);
  const [brawlElapsed, setBrawlElapsed] = useState<number>(0);
  const [currentWave, setCurrentWave] = useState<number>(1);
  const lastHealedWaveRef = useRef<number>(1);
  const totalXpRef = useRef<number>(0);
  const [totalXp, setTotalXp] = useState<number>(0);
  const [lastSkillCheckXp, setLastSkillCheckXp] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [unspentPoints, setUnspentPoints] = useState<number>(0);
  const [pendingSkillSelections, setPendingSkillSelections] = useState<number>(0);

  const [stats, setStats] = useState<PlayerStats>({
    attack: 1,
    attackPoints: 0,
    moveSpeed: 0.8,
    moveSpeedPoints: 0,
    maxHp: 5,
    maxHpPoints: 0,
    attackSpeed: 1,
    attackSpeedPoints: 0,
    range: 1.0,
    rangePoints: 0,
    regenSpeed: 1.0,
    regenSpeedPoints: 0,
    sawbladeSpeedPoints: 0,
    sawbladeSpeedBonus: 1.0,
  });

  const [hp, setHp] = useState<number>(5);
  const [acquiredSkills, setAcquiredSkills] = useState<AcquiredSkill[]>([]);
  const [activeStatusEffects, setActiveStatusEffects] = useState<ActiveStatusEffect[]>([]);

  // Combat Stats
  const [enemiesKilled, setEnemiesKilled] = useState<number>(0);
  const [bossesKilled, setBossesKilled] = useState<number>(0);
  const [killedBugCount, setKilledBugCount] = useState<number>(0);

  // Boss UI Info
  const [bossInfo, setBossInfo] = useState<{
    name?: string;
    hp?: number;
    maxHp?: number;
    code?: string;
    phase?: number;
  }>({});

  // Quests
  const [quests, setQuests] = useState<QuestState[]>([
    {
      id: 'q1',
      code: '5-1',
      title: '몬스터 3회 잡기',
      targetCount: 3,
      currentCount: 0,
      rewardXp: 30,
      completed: false,
      claimed: false,
    },
  ]);

  // Modals & Banners
  const [isStatsOpen, setIsStatsOpen] = useState<boolean>(false);
  const [isQuestsOpen, setIsQuestsOpen] = useState<boolean>(false);
  const [questOpenCount, setQuestOpenCount] = useState<number>(0);
  const [lastQuestOpenTime, setLastQuestOpenTime] = useState<number>(0);
  const [isCodexOpen, setIsCodexOpen] = useState<boolean>(false);
  const [skillChoices, setSkillChoices] = useState<SkillDefinition[]>([]);
  const [isSkillSelectOpen, setIsSkillSelectOpen] = useState<boolean>(false);
  const [showWaveBanner, setShowWaveBanner] = useState<boolean>(true);

  // Game Over
  const [isGameOverOpen, setIsGameOverOpen] = useState<boolean>(false);
  const [isVictory, setIsVictory] = useState<boolean>(false);

  // Notifications
  const [notifications, setNotifications] = useState<{ id: string; message: string; icon: string; colorTheme: string }[]>([]);

  const addNotification = useCallback((message: string, icon = '✨', colorTheme = 'amber') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications((prev) => [...prev, { id, message, icon, colorTheme }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 1200); // 1.2s - quickly disappears as requested
  }, []);

  // Sound
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Action / Controls
  const [moveDirection, setMoveDirection] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isAttackPressed, setIsAttackPressed] = useState<boolean>(false);
  const [activeSkillTrigger, setActiveSkillTrigger] = useState<string | null>(null);
  const [skillTriggerQueue, setSkillTriggerQueue] = useState<string[]>([]);
  const [attackCdRemaining, setAttackCdRemaining] = useState<number>(0);
  const [attackCdTotal, setAttackCdTotal] = useState<number>(0);

  const queueSkillTrigger = useCallback((skillId: string) => {
    setSkillTriggerQueue((prev) => [...prev, skillId]);
  }, []);

  // Blueprint System State
  const [coupons, setCoupons] = useState<number>(0);
  const [ownedBlueprints, setOwnedBlueprints] = useState<string[]>([]);
  const [isBlueprintSelectionOpen, setIsBlueprintSelectionOpen] = useState<boolean>(false);
  const [isBlueprintInventoryOpen, setIsBlueprintInventoryOpen] = useState<boolean>(false);

  // Dash System State
  const [dashTrigger, setDashTrigger] = useState<number>(0);
  const [dashCdRemaining, setDashCdRemaining] = useState<number>(0);
  const [dashCdTotal, setDashCdTotal] = useState<number>(2.5);
  const hardcoreSkillsTriggeredRef = useRef<boolean>(false);
  // 꿈뜨락 숫자 패드 궁극기 시스템 State (판마다 무작위 범위 생성)
  const [isUltimatePadOpen, setIsUltimatePadOpen] = useState<boolean>(false);
  const [equippedUltimate, setEquippedUltimate] = useState<UltimateType | null>(null);
  const [ultimateTrigger, setUltimateTrigger] = useState<number>(0);
  const [ultimateCdRemaining, setUltimateCdRemaining] = useState<number>(0);
  const [ultimateCdTotal, setUltimateCdTotal] = useState<number>(50);
  const [ultimateDurationRemaining, setUltimateDurationRemaining] = useState<number>(0);

  const handleEquipUltimate = useCallback((ultType: UltimateType, path: number[]) => {
    // Explicitly set the freshly chosen ultimate
    setEquippedUltimate(ultType);
    setUltimateCdRemaining(0);
    setIsUltimatePadOpen(false);
    try {
      localStorage.setItem('byulbit_current_equipped_ult', ultType);
    } catch (e) {}
    const def = ULTIMATE_DEFINITIONS[ultType];
    addNotification(`🎉 [궁극기 장착 완료!] 경로 (${path.join('→')}) 『${def.name}』 활성화! [F] 키 또는 버튼을 누르세요.`, '🔮', 'amber');
    addNotification(`📜 [${def.name}] ${def.description}`, '⚡', 'cyan');
  }, [addNotification]);

  const handleTriggerUltimate = useCallback(() => {
    const curUlt = equippedUltimate;
    if (!curUlt) {
      setIsUltimatePadOpen(true);
      addNotification('🔢 먼저 숫자 패드에서 5개 숫자를 연결하여 궁극기를 장착하세요!', '⚡', 'amber');
      return;
    }
    if (ultimateCdRemaining > 0 && !(adminSettings.isAdminActive && adminSettings.zeroCooldownUltimate)) {
      addNotification(`⏳ 궁극기 쿨타임 중입니다 (${Math.ceil(ultimateCdRemaining)}초 남음)`, '⏳', 'slate');
      return;
    }
    setUltimateTrigger((prev) => prev + 1);
  }, [equippedUltimate, ultimateCdRemaining, addNotification]);


  // Global Ranking & Hardcore Clear System State
  const [isRankingOpen, setIsRankingOpen] = useState<boolean>(false);
  const [isAdminCodeOpen, setIsAdminCodeOpen] = useState<boolean>(false);
  const [isAdminControlOpen, setIsAdminControlOpen] = useState<boolean>(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('byulbit_admin_unlocked') === 'true';
  });
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => getStoredAdminSettings());

  // 관리자 설정 및 스킬 정의를 반영한 실시간 쿨타임 계산 헬퍼
  const getEffectiveSkillCooldown = useCallback((skill: SkillDefinition): number => {
    if (adminSettings.isAdminActive && adminSettings.skillStats) {
      const adminStat = adminSettings.skillStats[skill.code];
      if (adminStat && typeof adminStat.baseCooldown === 'number') {
        return adminStat.baseCooldown;
      }
    }
    return skill.cooldown ?? 5;
  }, [adminSettings]);

  // 난투 모드 설계도 창 10회 연속 열기 시 분 점프 시스템 (1, 2, 3, 4, 5분)
  const [brawlBpOpenCount, setBrawlBpOpenCount] = useState<number>(0);
  const [brawlCurrentTargetMin, setBrawlCurrentTargetMin] = useState<number>(1);
  const [brawlSetTimeTrigger, setBrawlSetTimeTrigger] = useState<{ targetMinute: number; id: number } | null>(null);



  const handleResetAdminSettings = useCallback(() => {
    const defaultSettings = resetAdminSettingsToDefault();
    setAdminSettings(defaultSettings);
    addNotification('🔄 관리자 모드 모든 설정이 기본값으로 초기화되었습니다.', '✨', 'amber');
  }, [addNotification]);

  const handleLockAdmin = useCallback(() => {
    setIsAdminUnlocked(false);
    try {
      localStorage.removeItem('byulbit_admin_unlocked');
    } catch (e) {}
    addNotification('🔒 관리자 인증이 잠겼습니다.', '🛡️', 'slate');
  }, [addNotification]);

  const handleUpdateAdminSettings = useCallback((newSettings: AdminSettings) => {
    setAdminSettings(newSettings);
    saveAdminSettings(newSettings);
  }, []);
  const [rankElapsed, setRankElapsed] = useState<number>(0);
  const [rankClearTime, setRankClearTime] = useState<number>(0);
  const [hardcoreElapsed, setHardcoreElapsed] = useState<number>(0);
  const [hardcoreClearTime, setHardcoreClearTime] = useState<number>(0);
  const [rankingTab, setRankingTab] = useState<'RANK' | 'HARDCORE'>('RANK');

  // Mobile Mode State (Auto-detected on small screen or touch, with manual toggle)
  const [isMobileMode, setIsMobileMode] = useState<boolean>(() => {
    return typeof window !== 'undefined' && (window.innerWidth <= 1024 || 'ontouchstart' in window);
  });

  // Track whether the player has finished picking skills and blueprints
  const isSkillsReady = !isSkillSelectOpen && pendingSkillSelections === 0 && !isBlueprintSelectionOpen;

  // Boss Spawn Aura state (3 seconds full-screen aura)
  const [bossSpawnAura, setBossSpawnAura] = useState<'STARLIGHT' | 'ERROR' | null>(null);

  const handleBossSpawned = useCallback((bossType: 'STARLIGHT' | 'ERROR') => {
    setBossSpawnAura(bossType);
    if (bossType === 'STARLIGHT') {
      sound.playPhaseShift('STARLIGHT');
    } else {
      sound.playPhaseShift('ERROR');
    }
    const timer = setTimeout(() => {
      setBossSpawnAura(null);
    }, 3000); // 3 seconds intense full-screen aura
    return () => clearTimeout(timer);
  }, []);

  // Blueprint Synergies & Stats Calculation
  const activeSynergies = useMemo(() => {
    return checkSatisfiedSynergies(ownedBlueprints);
  }, [ownedBlueprints]);

  const bpStats = useMemo(() => {
    return calculateBlueprintStats(ownedBlueprints, activeSynergies);
  }, [ownedBlueprints, activeSynergies]);

  // Combined Effective Stats (Player Base + Blueprint & Synergy Modifiers)
  const effectiveStats = useMemo<PlayerStats>(() => {
    const baseAtk = stats.attack;
    const baseSpd = stats.moveSpeed;
    const baseHp = stats.maxHp;
    const baseAtkSpd = stats.attackSpeed;
    const baseRange = stats.range;

    const rangeMultiplier = 1 + (bpStats.rangeBlocks * 0.4);

    return {
      ...stats,
      attack: Math.max(0.1, (baseAtk * (1 + bpStats.attackPercent)) + bpStats.attackFlat),
      attackSpeed: Math.max(0.2, baseAtkSpd * (1 + bpStats.attackSpeedPercent)),
      moveSpeed: Math.max(0.3, baseSpd * (1 + bpStats.moveSpeedPercent)),
      maxHp: Math.max(1, baseHp + bpStats.hpFlat),
      range: Math.max(0.2, baseRange * Math.max(0.1, rangeMultiplier)),
      defense: bpStats.defenseFlat,
    };
  }, [stats, bpStats]);

  // 특수 조합 등으로 최대 체력이 늘어나면 늘어난 칸만큼 현재 체력도 즉시 채워줌 (예: 6칸에서 11칸으로 늘면 11/11 완충)
  const prevMaxHpRef = useRef<number>(effectiveStats.maxHp);
  useEffect(() => {
    const prevMax = prevMaxHpRef.current;
    const currentMax = effectiveStats.maxHp;
    if (currentMax > prevMax) {
      const diff = currentMax - prevMax;
      setHp((currentHp) => Math.min(currentMax, currentHp + diff));
    } else if (currentMax < prevMax) {
      setHp((currentHp) => Math.min(currentMax, currentHp));
    }
    prevMaxHpRef.current = currentMax;
  }, [effectiveStats.maxHp]);

  // Active Boss Type for BGM pitch modulation & screen hue shift
  const activeBossType: 'STARLIGHT' | 'ERROR' | null = useMemo(() => {
    if (gameMode === 'BRAWL') return null;
    if (bossInfo.name && bossInfo.hp !== undefined && bossInfo.hp > 0) {
      if (bossInfo.code === '3-11' || bossInfo.name.includes('별빛')) return 'STARLIGHT';
      if (bossInfo.code === 'ERROR' || bossInfo.name.toUpperCase().includes('ERROR')) return 'ERROR';
    }
    return null;
  }, [bossInfo.name, bossInfo.hp, bossInfo.code, gameMode]);

  // Clear boss UI info whenever game mode changes (especially entering Brawl mode)
  useEffect(() => {
    setBossInfo({});
  }, [gameMode]);

  useEffect(() => {
    sound.setBossTheme(activeBossType);
  }, [activeBossType]);

  useEffect(() => {
    sound.enabled = soundEnabled;
    if (soundEnabled) {
      sound.startBgm();
    } else {
      sound.stopBgm();
    }
  }, [soundEnabled]);

  // Show wave banner briefly when wave starts and restore all HP on stage change
  useEffect(() => {
    setShowWaveBanner(true);
    const timer = setTimeout(() => setShowWaveBanner(false), 4500);

    if (currentWave !== lastHealedWaveRef.current) {
      setHp(effectiveStats.maxHp);
      addNotification("❤️ 다음 스테이지 진입! 모든 체력이 회복되었습니다.", "❇️", "emerald");
      lastHealedWaveRef.current = currentWave;
    }

    return () => clearTimeout(timer);
  }, [currentWave, effectiveStats.maxHp, addNotification]);

  const lastSkillCheckXpRef = useRef<number>(0);

  // --- XP & LEVEL UP HANDLING ---
  const addXp = useCallback((amount: number) => {
    if (amount <= 0) return;
    const currentTotal = totalXpRef.current;
    const newTotal = currentTotal + amount;
    totalXpRef.current = newTotal;
    setTotalXp(newTotal);

    const prevLevel = Math.floor(currentTotal / 50) + 1;
    const newLevel = Math.floor(newTotal / 50) + 1;

    if (newLevel > prevLevel) {
      sound.playLevelUp();
      const levelDiff = newLevel - prevLevel;
      setLevel(newLevel);
      setUnspentPoints((pts) => pts + levelDiff);
      // Also heal player a bit upon leveling up!
      setHp((h) => Math.min(effectiveStats.maxHp, h + 1));
    }

    // 100 XP 단위 스킬 가챠 누적 체크 (관리자 모드에서 스킬 획득 안 받기 설정 시 스킵)
    if (newTotal >= lastSkillCheckXpRef.current + 100) {
      const count = Math.floor((newTotal - lastSkillCheckXpRef.current) / 100);
      if (count > 0) {
        lastSkillCheckXpRef.current += count * 100;
        setLastSkillCheckXp(lastSkillCheckXpRef.current);
        if (!(adminSettings.isAdminActive && adminSettings.disableLevelUpSkills)) {
          setPendingSkillSelections((p) => p + count);
        }
      }
    }
  }, [effectiveStats.maxHp]);

  // --- AUTOMATIC RANDOM STAT UPGRADE UPON LEVEL UP ---
  useEffect(() => {
    if (level > 1 && playerClass) {
      const base = CLASS_BASE_STATS[playerClass] || CLASS_BASE_STATS['ASSASSIN'];
      const baseAtk = base.attack;
      const baseSpd = base.moveSpeed;
      const baseHp = base.maxHp;
      const baseAtkSpd = base.attackSpeed;

      let pickedStatName = '';

      setStats((prev) => {
        const next = { ...prev };
        const eligible: { key: keyof PlayerStats; name: string }[] = [];
        if (next.attackPoints < 30) eligible.push({ key: 'attackPoints', name: '공격력' });
        if (next.moveSpeedPoints < 30) eligible.push({ key: 'moveSpeedPoints', name: '이동 속도' });
        if (next.maxHpPoints < 10) eligible.push({ key: 'maxHpPoints', name: '최대 체력' });
        if (next.attackSpeedPoints < 30) eligible.push({ key: 'attackSpeedPoints', name: '공격 속도' });
        if (next.rangePoints < 30) eligible.push({ key: 'rangePoints', name: '공격 사거리' });
        if (next.regenSpeedPoints < 10) eligible.push({ key: 'regenSpeedPoints', name: '재생 속도' });

        if (eligible.length > 0) {
          const picked = eligible[Math.floor(Math.random() * eligible.length)];
          pickedStatName = picked.name;
          if (picked.key === 'attackPoints') {
            next.attackPoints++;
            next.attack = baseAtk * (1 + next.attackPoints * 0.015);
          } else if (picked.key === 'moveSpeedPoints') {
            next.moveSpeedPoints++;
            next.moveSpeed = baseSpd * (1 + next.moveSpeedPoints * 0.017);
          } else if (picked.key === 'maxHpPoints') {
            next.maxHpPoints++;
            const oldMax = next.maxHp;
            next.maxHp = baseHp + next.maxHpPoints * 0.5;
            setHp((h) => Math.min(next.maxHp, h + (next.maxHp - oldMax)));
          } else if (picked.key === 'attackSpeedPoints') {
            next.attackSpeedPoints++;
            next.attackSpeed = baseAtkSpd * (1 + next.attackSpeedPoints * 0.013);
          } else if (picked.key === 'rangePoints') {
            next.rangePoints++;
            next.range = 1 * (1 + next.rangePoints * 0.011);
          } else if (picked.key === 'regenSpeedPoints') {
            next.regenSpeedPoints++;
            next.regenSpeed = 1 * (1 + next.regenSpeedPoints * 0.012);
          }
        }

        return next;
      });

      if (pickedStatName) {
        addNotification(`레벨업! ${pickedStatName} +1`, '✨', 'amber');
      }
    }
  }, [level, playerClass, addNotification]);

  // --- SKILL DRAW HELPER ---
  const triggerNextSkillDraw = useCallback(() => {
    // Draw 3 random skills weighted by probability
    const available = SKILL_DEFINITIONS.filter((s) => s.probability > 0);
    const drawn: SkillDefinition[] = [];
    while (drawn.length < 3 && available.length > 0) {
      const totalWeight = available.reduce((acc, s) => acc + s.probability, 0);
      let rand = Math.random() * totalWeight;
      let pickedIndex = 0;
      for (let i = 0; i < available.length; i++) {
        rand -= available[i].probability;
        if (rand <= 0) {
          pickedIndex = i;
          break;
        }
      }
      drawn.push(available[pickedIndex]);
      available.splice(pickedIndex, 1);
    }

    sound.playLevelUp();
    setSkillChoices(drawn);
    setIsSkillSelectOpen(true);
  }, []);

  // --- CUMULATIVE 100 XP SKILL GACHA TRIGGER ---
  useEffect(() => {
    if (totalXp >= lastSkillCheckXp + 100) {
      const count = Math.floor((totalXp - lastSkillCheckXp) / 100);
      if (count > 0) {
        const nextThreshold = lastSkillCheckXp + count * 100;
        setLastSkillCheckXp(nextThreshold);
        setPendingSkillSelections((prev) => prev + count);
      }
    }
  }, [totalXp, lastSkillCheckXp]);

  // --- PERSISTENT SKILL SELECTION QUEUE PROCESSOR ---
  useEffect(() => {
    if (adminSettings.isAdminActive && adminSettings.disableLevelUpSkills) {
      if (isSkillSelectOpen) setIsSkillSelectOpen(false);
      return;
    }
    if (
      pendingSkillSelections > 0 &&
      !isSkillSelectOpen &&
      !isBlueprintSelectionOpen &&
      !isGameOverOpen &&
      playerClass !== null
    ) {
      triggerNextSkillDraw();
    }
  }, [
    pendingSkillSelections,
    isSkillSelectOpen,
    isBlueprintSelectionOpen,
    isGameOverOpen,
    playerClass,
    triggerNextSkillDraw,
  ]);

  // --- SKILL TRIGGER QUEUE PROCESSOR (Handles stacked easter egg, rapid skill triggers, etc.) ---
  useEffect(() => {
    if (activeSkillTrigger === null && skillTriggerQueue.length > 0 && !isSkillSelectOpen && playerClass !== null && gameMode !== null) {
      const delay = skillTriggerQueue.length > 1 ? 120 : 0;
      const timer = setTimeout(() => {
        setSkillTriggerQueue((prev) => {
          if (prev.length === 0) return prev;
          const next = prev[0];
          setActiveSkillTrigger(next);
          return prev.slice(1);
        });
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [activeSkillTrigger, skillTriggerQueue, isSkillSelectOpen, playerClass, gameMode]);

  // --- STAT RESET EFFECT (RESEMARAMON DEBUFF) ---
  useEffect(() => {
    const hasStatReset = activeStatusEffects.some((e) => e.type === 'STAT_RESET');
    if (hasStatReset && playerClass) {
      const base = CLASS_BASE_STATS[playerClass];
      setStats((prev) => {
        const investedPoints =
          prev.attackPoints +
          prev.moveSpeedPoints +
          prev.maxHpPoints +
          prev.attackSpeedPoints +
          prev.rangePoints +
          prev.regenSpeedPoints;

        if (investedPoints > 0) {
          setUnspentPoints((pts) => pts + investedPoints);
          setHp((h) => Math.min(base.maxHp, h));
          sound.playWarning();
        }
        return {
          attack: base.attack,
          attackPoints: 0,
          moveSpeed: base.moveSpeed,
          moveSpeedPoints: 0,
          maxHp: base.maxHp,
          maxHpPoints: 0,
          attackSpeed: base.attackSpeed,
          attackSpeedPoints: 0,
          range: 1.0,
          rangePoints: 0,
          regenSpeed: 1.0,
          regenSpeedPoints: 0,
          sawbladeSpeedPoints: 0,
          sawbladeSpeedBonus: 1.0,
        };
      });

      // Clear the reset debuff so it only fires once per trigger
      setActiveStatusEffects((prev) => prev.filter((e) => e.type !== 'STAT_RESET'));
    }
  }, [activeStatusEffects, playerClass]);

  // --- CLASS SELECTION ---
  const handleSelectClass = (chosenClass: PlayerClassType) => {
    setPlayerClass(chosenClass);
    const base = CLASS_BASE_STATS[chosenClass];

    setStats({
      attack: base.attack,
      attackPoints: 0,
      moveSpeed: base.moveSpeed,
      moveSpeedPoints: 0,
      maxHp: base.maxHp,
      maxHpPoints: 0,
      attackSpeed: base.attackSpeed,
      attackSpeedPoints: 0,
      range: 1.0,
      rangePoints: 0,
      regenSpeed: 1.0,
      regenSpeedPoints: 0,
      sawbladeSpeedPoints: 0,
      sawbladeSpeedBonus: 1.0,
    });
    setHp(base.maxHp);

    // 꿈뜨락 궁극기 초기화 및 관리자 사전 장착 궁극기 판정
    const adminUlt = adminSettings.isAdminActive ? adminSettings.startingUltimate : null;
    if (adminUlt) {
      setEquippedUltimate(adminUlt);
      setIsUltimatePadOpen(false);
      setUltimateCdRemaining(0);
      try { localStorage.setItem('byulbit_current_equipped_ult', adminUlt); } catch (e) {}
      const def = ULTIMATE_DEFINITIONS[adminUlt];
      addNotification(`⚡ [관리자 특권] 『${def.name}』 사전 장착 출격!`, '🔮', 'purple');
    } else {
      setEquippedUltimate(null);
      try { localStorage.removeItem('byulbit_current_equipped_ult'); } catch (e) {}
      setUltimateCdRemaining(0);
      setIsUltimatePadOpen(true);
      addNotification('🔢 꿈뜨락 모드 진입: 시작 전 숫자 패드에서 궁극기를 먼저 조합하세요!', '🔮', 'amber');
    }

    // 관리자 모드 시작 프리셋 (스킬 및 설계도)
    const isAdminActive = adminSettings.isAdminActive;
    let initialSkills: AcquiredSkill[] = [];
    if (isAdminActive && Object.keys(adminSettings.startingSkills).length > 0) {
      Object.entries(adminSettings.startingSkills).forEach(([code, countVal]) => {
        const count = Number(countVal);
        if (count > 0) {
          const def = SKILL_DEFINITIONS.find((s) => s.code === code);
          if (def) {
            initialSkills.push({
              id: def.id,
              definition: def,
              level: count,
              currentCooldown: 0,
            });
          }
        }
      });
      setAcquiredSkills(initialSkills);
      addNotification('🛡️ 관리자 프리셋: ' + initialSkills.length + '개 스킬 지급 완료!', '⚡', 'emerald');
    }

    // 관리자 사전 장착 설계도
    let initialBps: string[] = [];
    if (isAdminActive && adminSettings.startingBlueprints.length > 0) {
      initialBps = [...adminSettings.startingBlueprints];
      setOwnedBlueprints(initialBps);
      addNotification('📜 관리자 설계도: ' + initialBps.length + '개 장비 장착 출격!', '🛡️', 'cyan');
    }

    // 모드별 쿠폰 및 설계도 오픈 판정 (관리자 전모드 허용 포함)
    const allowBpAllModes = isAdminActive && adminSettings.allowBlueprintsInAllModes;
    const adminCouponCount = isAdminActive ? adminSettings.blueprintCouponsToGive : 0;

    if (gameMode === 'HARDCORE') {
      const hcCoupons = isAdminActive && adminCouponCount > 0 ? adminCouponCount : 3;
      setCoupons(hcCoupons);
      if (!isAdminActive) setOwnedBlueprints([]);
      setIsBlueprintSelectionOpen(true);
    } else if (allowBpAllModes && adminCouponCount > 0) {
      setCoupons(adminCouponCount);
      setIsBlueprintSelectionOpen(true);
      addNotification('📜 관리자 권한: ' + adminCouponCount + '개 설계도 선택 쿠폰 지급!', '🎁', 'amber');
    }

    if (gameMode === 'RANK') {
      // 랭크 모드: 시작 후 20회 스킬을 획득 후 시작
      setPendingSkillSelections((prev) => prev + 20);
      triggerNextSkillDraw();
      addNotification('⭐ 랭크 모드 돌입: 스킬 20회 선택 혜택이 주어집니다!', '🏆', 'amber');
    }
  };

  // --- STAT UPGRADES ---
  const handleUpgradeStat = (statKey: keyof PlayerStats) => {
    if (unspentPoints <= 0) return;

    // Direct cap checks to avoid unneeded state updates
    if (statKey === 'attackPoints' && stats.attackPoints >= 30) return;
    if (statKey === 'moveSpeedPoints' && stats.moveSpeedPoints >= 30) return;
    if (statKey === 'maxHpPoints' && stats.maxHpPoints >= 10) return;
    if (statKey === 'attackSpeedPoints' && stats.attackSpeedPoints >= 30) return;
    if (statKey === 'rangePoints' && stats.rangePoints >= 30) return;
    if (statKey === 'regenSpeedPoints' && stats.regenSpeedPoints >= 10) return;

    const base = CLASS_BASE_STATS[playerClass || 'ASSASSIN'];
    const baseAtk = base.attack;
    const baseSpd = base.moveSpeed;
    const baseHp = base.maxHp;
    const baseAtkSpd = base.attackSpeed;

    // Deduct exactly 1 point cleanly
    setUnspentPoints((pts) => Math.max(0, pts - 1));

    setStats((prev) => {
      const next = { ...prev };
      if (statKey === 'attackPoints' && next.attackPoints < 30) {
        next.attackPoints++;
        next.attack = baseAtk * (1 + next.attackPoints * 0.015);
      } else if (statKey === 'moveSpeedPoints' && next.moveSpeedPoints < 30) {
        next.moveSpeedPoints++;
        next.moveSpeed = baseSpd * (1 + next.moveSpeedPoints * 0.017);
      } else if (statKey === 'maxHpPoints' && next.maxHpPoints < 10) {
        next.maxHpPoints++;
        const oldMax = next.maxHp;
        next.maxHp = baseHp + next.maxHpPoints * 0.5;
        setHp((h) => Math.min(next.maxHp, h + (next.maxHp - oldMax)));
      } else if (statKey === 'attackSpeedPoints' && next.attackSpeedPoints < 30) {
        next.attackSpeedPoints++;
        next.attackSpeed = baseAtkSpd * (1 + next.attackSpeedPoints * 0.013);
      } else if (statKey === 'rangePoints' && next.rangePoints < 30) {
        next.rangePoints++;
        next.range = 1 * (1 + next.rangePoints * 0.011);
      } else if (statKey === 'regenSpeedPoints' && next.regenSpeedPoints < 10) {
        next.regenSpeedPoints++;
        next.regenSpeed = 1 * (1 + next.regenSpeedPoints * 0.012);
      }
      return next;
    });
  };

  // --- SKILL SELECTION ---
  const handleSelectSkill = useCallback((skill: SkillDefinition) => {
    if (skill.code === '10-8') {
      // Instant Easter Egg Star Rain queued
      queueSkillTrigger('10-8_STAR_EASTER_EGG');
    }

    setAcquiredSkills((prev) => {
      const existing = prev.find((s) => s.definition.id === skill.id);
      if (existing) {
        return prev.map((s) =>
          s.definition.id === skill.id ? { ...s, level: s.level + 1 } : s
        );
      } else {
        return [
          ...prev,
          { id: skill.id, definition: skill, level: 1, currentCooldown: 0 },
        ];
      }
    });

    setPendingSkillSelections((prev) => {
      const nextPending = Math.max(0, prev - 1);
      if (nextPending > 0) {
        triggerNextSkillDraw();
      } else {
        setIsSkillSelectOpen(false);
      }
      return nextPending;
    });
  }, [triggerNextSkillDraw, queueSkillTrigger]);

  // --- QUICK AUTO-PICK ALL REMAINING SKILLS ---
  const handleSkipSkillSelection = useCallback(() => {
    setIsSkillSelectOpen(false);
    setPendingSkillSelections(0);
    addNotification('🚫 스킬 선택을 건너뛰었습니다.', '⚡', 'slate');
  }, [addNotification]);

  const handleAutoPickAll = useCallback(() => {
    if (pendingSkillSelections <= 0) return;
    const countToPick = pendingSkillSelections;

    sound.playLevelUp();
    setAcquiredSkills((prev) => {
      let currentSkills = [...prev];
      for (let i = 0; i < countToPick; i++) {
        const validPool = SKILL_DEFINITIONS.filter((s) => s.probability > 0);
        const totalWeight = validPool.reduce((acc, s) => acc + s.probability, 0);
        let rand = Math.random() * totalWeight;
        let picked = validPool[0];
        for (const s of validPool) {
          rand -= s.probability;
          if (rand <= 0) {
            picked = s;
            break;
          }
        }

        if (picked.code === '10-8') {
          queueSkillTrigger('10-8_STAR_EASTER_EGG');
        }

        const existing = currentSkills.find((s) => s.definition.id === picked.id);
        if (existing) {
          currentSkills = currentSkills.map((s) =>
            s.definition.id === picked.id ? { ...s, level: s.level + 1 } : s
          );
        } else {
          currentSkills.push({
            id: picked.id,
            definition: picked,
            level: 1,
            currentCooldown: 0,
          });
        }
      }
      return currentSkills;
    });

    setPendingSkillSelections(0);
    setIsSkillSelectOpen(false);
    addNotification(`🎁 남은 스킬 ${countToPick}개를 모두 자동 수령 완료했습니다!`, '⚡', 'emerald');
  }, [pendingSkillSelections, addNotification, queueSkillTrigger]);

  // --- TICK COOL DOWNS & REGEN (Every 1 second) ---
  useEffect(() => {
    if (
      playerClass === null ||
      isStatsOpen ||
      isQuestsOpen ||
      isCodexOpen ||
      isSkillSelectOpen ||
      isGameOverOpen ||
      isBlueprintSelectionOpen ||
      isBlueprintInventoryOpen ||
      isRankingOpen
    )
      return;
    const interval = setInterval(() => {
      // Tick skill cooldowns
      setAcquiredSkills((prev) =>
        prev.map((s) =>
          s.currentCooldown > 0
            ? { ...s, currentCooldown: Math.max(0, s.currentCooldown - 1) }
            : s
        )
      );

      // Tick status effects
      setActiveStatusEffects((prev) =>
        prev
          .map((e) => ({ ...e, duration: e.duration - 1 }))
          .filter((e) => e.duration > 0)
      );

      // HP Regeneration (Base 1 HP per class.regenSeconds accelerated by regenSpeed)
      setHp((prevHp) => {
        if (prevHp <= 0) return prevHp;
        const baseSeconds = playerClass ? CLASS_BASE_STATS[playerClass].regenSeconds : 10;
        const healRatePerSec = (1 / baseSeconds) * stats.regenSpeed;
        return Math.min(effectiveStats.maxHp, prevHp + healRatePerSec);
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [
    stats.regenSpeed,
    effectiveStats.maxHp,
    playerClass,
    isStatsOpen,
    isQuestsOpen,
    isCodexOpen,
    isSkillSelectOpen,
    isGameOverOpen,
    isBlueprintSelectionOpen,
    isBlueprintInventoryOpen,
    isRankingOpen,
    getEffectiveSkillCooldown,
  ]);

  // --- WAVE CLEAR CALLBACK ---
  const handleWaveClear = useCallback(() => {
    if (isGameOverOpen) return;

    if (gameMode === 'BRAWL' || gameMode === 'HARDCORE' || gameMode === 'RANK') {
      sound.playLevelUp();
      setIsVictory(true);
      setIsGameOverOpen(true);
      return;
    }

    if (currentWave < 6) {
      // Apply wave clear rewards
      sound.playLevelUp();
      if (currentWave === 1) {
        // 9-1-2 보상: 이동속도 1.2% 증가
        setStats((prev) => ({ ...prev, moveSpeed: prev.moveSpeed * 1.012 }));
      } else if (currentWave === 2) {
        // 9-2-2 보상: 조종불가 지속시간 1.2% 감소
      } else if (currentWave === 3) {
        // 9-3-2 보상: 공격력 2 증가
        setStats((prev) => ({ ...prev, attack: prev.attack + 2 }));
      } else if (currentWave === 4) {
        // 9-4-2 보상: 체력 3 증가
        setStats((prev) => ({ ...prev, maxHp: prev.maxHp + 3 }));
        setHp((h) => h + 3);
      } else if (currentWave === 5) {
        // 9-5-3 보상: 공격속도 1.2% 증가
        setStats((prev) => ({ ...prev, attackSpeed: prev.attackSpeed * 1.012 }));
      }
      setCurrentWave((w) => w + 1);
    } else {
      // Wave 6 cleared (Starlight Defeated!) -> Final Victory!
      sound.playLevelUp();
      setIsVictory(true);
      setIsGameOverOpen(true);
    }
  }, [currentWave, gameMode, isGameOverOpen]);

  // --- ENEMY KILLED CALLBACK ---
  const handleEnemyKilled = useCallback((enemy: EnemyEntity) => {
    setEnemiesKilled((prev) => prev + 1);
    addXp(enemy.xp);

    if (enemy.isBoss) {
      setBossesKilled((prev) => prev + 1);

      // Check Last Strike (10-5) revival check
      const hasLastStrikeGhost = activeStatusEffects.some((e) => e.type === 'REVIVAL_GHOST');
      if (hasLastStrikeGhost) {
        setHp(effectiveStats.maxHp);
        setActiveStatusEffects((prev) => prev.filter((e) => e.type !== 'REVIVAL_GHOST'));
      }
    }

    // 최종 보스 처치 즉시 게임 클리어 처리 (별빛 또는 하드코어 ERROR)
    
      if (enemy.code === '3-11') {
        if (gameMode === 'RANK') {
          setRankClearTime((prev) => (prev > 0 ? prev : rankElapsed));
          handleWaveClear();
        } else if (currentWave >= 6) {
          handleWaveClear();
        }
      } else if (enemy.code === 'ERROR' && gameMode === 'HARDCORE') {
        setHardcoreClearTime((prev) => (prev > 0 ? prev : hardcoreElapsed));
        handleWaveClear();
      }

    if (enemy.category === 'BUG') {
      setKilledBugCount((prev) => prev + 1);
    }

    // Update quest progress
    setQuests((prevQuests) =>
      prevQuests.map((q) => {
        if (q.code === '5-1') {
          const nextCnt = q.currentCount + 1;
          return { ...q, currentCount: nextCnt, completed: nextCnt >= q.targetCount };
        }
        return q;
      })
    );
  }, [addXp, activeStatusEffects, effectiveStats.maxHp, gameMode, currentWave, rankElapsed, handleWaveClear]);

  // --- TAKE DAMAGE & REVIVAL CHECK ---
  const handlePlayerTakeDamage = useCallback((dmg: number, isInstantDeath = false) => {
    setHp((prevHp) => {
      const nextHp = isInstantDeath ? 0 : prevHp - dmg;
      if (nextHp <= 0) {
        // 하드코어 모드는 단 1회 사망 시 부활 없이 즉시 게임오버 및 리셋
        if (gameMode === 'HARDCORE') {
          setIsVictory(false);
          setIsGameOverOpen(true);
        // 플레이어 사망 시 장착 궁극기 초기화 (다음 판에서 새로 선택)
        setEquippedUltimate(null);
        setUltimateCdRemaining(0);
          return 0;
        }

        // Check Last Strike skill (10-5)
        const hasLastStrike = acquiredSkills.some((s) => s.definition.code === '10-5');
        const alreadyGhost = activeStatusEffects.some((e) => e.type === 'REVIVAL_GHOST');

        if (hasLastStrike && !alreadyGhost && !isInstantDeath) {
          // Calculate admin or stack duration
          const lastStrikeSkill = acquiredSkills.find((s) => s.definition.code === '10-5');
          const lvl = lastStrikeSkill ? lastStrikeSkill.level : 1;
          const adminCfg = adminSettings.isAdminActive ? adminSettings.skillStats?.['10-5'] : undefined;
          const baseDuration = adminCfg?.ghostDuration ?? 10;
          const reductionPerStack = adminCfg?.durationReductionPerStack ?? 1;
          const ghostDur = Math.max(3, baseDuration - (lvl - 1) * reductionPerStack);

          setActiveStatusEffects((prev) => {
            if (prev.some((e) => e.type === 'REVIVAL_GHOST')) return prev;
            return [...prev, { type: 'REVIVAL_GHOST', duration: ghostDur, maxDuration: ghostDur }];
          });

          // Single clean notification without double triggering
          addNotification('👻 [10-5 마지막 일격 발동!] 유령 상태로 전장 잔류! 제한 시간 내 보스를 처치하면 완전 부활!', '👻', 'rose');
          sound.playWarning();

          return 0.1; // surviving at 0.1 HP during ghost state
        } else if (!alreadyGhost) {
          setIsVictory(false);
          setIsGameOverOpen(true);
          return 0;
        } else {
          // Already in ghost state and took damage: immune or remain at 0.1
          return 0.1;
        }
      }
      return nextHp;
    });
  }, [acquiredSkills, activeStatusEffects, gameMode]);

  // --- OPEN QUESTS (WITH DEVELOPER CHEAT TRACKING) ---
  const handleOpenQuests = () => {
    const now = Date.now();
    let nextCount = 1;
    if (now - lastQuestOpenTime < 2500) {
      nextCount = questOpenCount + 1;
    }
    setQuestOpenCount(nextCount);
    setLastQuestOpenTime(now);

    if (nextCount >= 10) {
      setCurrentWave(6);
      addNotification("🛠️ 제작자 루트 활성화! 별빛 보스전 즉시 진입!", "⭐", "emerald");
      setQuestOpenCount(0);
      setIsQuestsOpen(false);
    } else {
      if (nextCount >= 3) {
        addNotification(`🛠️ 제작자 루트 감지 중... (${nextCount}/10)`, "⚙️", "amber");
      }
      setIsQuestsOpen(true);
    }
  };

  const isClaimingQuestRef = useRef<boolean>(false);

  // --- CLAIM QUEST REWARD ---
  const handleClaimQuest = (questId: string) => {
    if (questId === 'DEVELOPER_CHEAT_WAVE6') {
      setCurrentWave(6);
      addNotification("🛠️ 제작자 루트 활성화! 별빛 보스전 즉시 진입!", "⭐", "emerald");
      setIsQuestsOpen(false);
      return;
    }

    if (isClaimingQuestRef.current) return;

    const targetQuest = quests.find((item) => item.id === questId);
    if (!targetQuest || !targetQuest.completed || targetQuest.claimed) {
      return;
    }

    isClaimingQuestRef.current = true;
    setTimeout(() => {
      isClaimingQuestRef.current = false;
    }, 400);

    const cycles = Math.max(1, Math.floor(targetQuest.currentCount / targetQuest.targetCount));
    const totalXpGain = cycles * targetQuest.rewardXp;
    const remainingCount = targetQuest.currentCount - (cycles * targetQuest.targetCount);

    // 1. 단 1회만 정확히 XP 및 알림 실행
    addXp(totalXpGain);
    sound.playLevelUp();
    addNotification(
      `📜 퀘스트 ${cycles > 1 ? `${cycles}회 일괄 완료! ` : '완료! '}+${totalXpGain} XP 획득!`,
      '✨',
      'amber'
    );

    // 2. 퀘스트 창 닫기
    setIsQuestsOpen(false);

    // 3. 순수 상태 갱신만 수행
    setQuests((prevQuests) =>
      prevQuests.map((item) => {
        if (item.id === questId) {
          return {
            ...item,
            currentCount: remainingCount,
            completed: remainingCount >= item.targetCount,
            claimed: false,
          };
        }
        return item;
      })
    );
  };

  // --- RESTART GAME ---
  const handleRestart = () => {
    setPlayerClass(null);
    setGameMode(null);
    setBrawlElapsed(0);
    setRankElapsed(0);
    setRankClearTime(0);
    setHardcoreElapsed(0);
    setHardcoreClearTime(0);
    setIsRankingOpen(false);
    setCurrentWave(1);
    lastHealedWaveRef.current = 1;
    totalXpRef.current = 0;
    setTotalXp(0);
    setLastSkillCheckXp(0);
    lastSkillCheckXpRef.current = 0;
    setPendingSkillSelections(0);
    setQuestOpenCount(0);
    setLastQuestOpenTime(0);
    setLevel(1);
    setUnspentPoints(0);
    const initialStats = {
      attack: 1,
      attackPoints: 0,
      moveSpeed: 0.8,
      moveSpeedPoints: 0,
      maxHp: 5,
      maxHpPoints: 0,
      attackSpeed: 1,
      attackSpeedPoints: 0,
      range: 1.0,
      rangePoints: 0,
      regenSpeed: 1.0,
      regenSpeedPoints: 0,
      sawbladeSpeedPoints: 0,
      sawbladeSpeedBonus: 1.0,
    };
    setStats(initialStats);
    setHp(5);
    setAcquiredSkills([]);
    setActiveStatusEffects([]);
    setEnemiesKilled(0);
    setBossesKilled(0);
    setKilledBugCount(0);
    setBossInfo({});
    setIsGameOverOpen(false);
    setIsVictory(false);
    setIsSkillSelectOpen(false);
    setIsStatsOpen(false);
    setCoupons(0);
    setOwnedBlueprints([]);
    setIsBlueprintSelectionOpen(false);
    setIsBlueprintInventoryOpen(false);
    setDashTrigger(0);
    setDashCdRemaining(0);
    // 사망 또는 재시작 시 장착 궁극기 초기화 및 새로운 무작위 범위 생성
    setEquippedUltimate(null);
    setUltimateCdRemaining(0);
    setIsUltimatePadOpen(false);
    setActiveSkillTrigger(null);
    setSkillTriggerQueue([]);
    setQuests([
      {
        id: 'q1',
        code: '5-1',
        title: '몬스터 3회 잡기',
        targetCount: 3,
        currentCount: 0,
        rewardXp: 30,
        completed: false,
        claimed: false,
      },
    ]);
    hardcoreSkillsTriggeredRef.current = false;
  };

  // Blueprint Confirmation Handler
  const handleConfirmBlueprints = (selectedBlueprintIds: string[], remainingCoupons: number) => {
    setOwnedBlueprints(selectedBlueprintIds);
    setCoupons(remainingCoupons);
    setIsBlueprintSelectionOpen(false);

    const synergies = checkSatisfiedSynergies(selectedBlueprintIds);
    const newBpStats = calculateBlueprintStats(selectedBlueprintIds, synergies);
    const newMaxHp = Math.max(1, stats.maxHp + newBpStats.hpFlat);
    const oldMaxHp = effectiveStats.maxHp;

    // 특수 조합 등으로 최대 체력이 증가했을 경우 전체 체력을 100% 완전 충전 (예: 11칸 중 11칸 채움)
    if (newMaxHp > oldMaxHp) {
      setHp(newMaxHp);
    }

    if (synergies.length > 0) {
      addNotification(`📜 조합 ${synergies.length}개 완성 완료!`, '✨', 'emerald');
      sound.playLevelUp();
    } else {
      sound.playSlash();
    }

    // 하드코어 모드 시작 시 20회 스킬 뽑기 발동
    if (gameMode === 'HARDCORE' && !hardcoreSkillsTriggeredRef.current) {
      hardcoreSkillsTriggeredRef.current = true;
      setPendingSkillSelections((prev) => prev + 20);
      triggerNextSkillDraw();
      addNotification('하드코어 특별 보급: 스킬 20회 뽑기 가동!', '🎁', 'cyan');
    }
  };

  const handleCloseBlueprintSelection = () => {
    setIsBlueprintSelectionOpen(false);
    if (gameMode === 'HARDCORE' && !hardcoreSkillsTriggeredRef.current) {
      hardcoreSkillsTriggeredRef.current = true;
      setPendingSkillSelections((prev) => prev + 20);
      triggerNextSkillDraw();
      addNotification('하드코어 특별 보급: 스킬 20회 뽑기 가동!', '🎁', 'cyan');
    }
  };

  // Global ESC Key Handler to close open modals
  useEffect(() => {
    const handleEscKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Escape') {
        // Close modals in priority order
        if (isAdminControlOpen) {
          setIsAdminControlOpen(false);
          return;
        }
        if (isAdminCodeOpen) {
          setIsAdminCodeOpen(false);
          return;
        }
        if (isStatsOpen) {
          setIsStatsOpen(false);
          return;
        }
        if (isQuestsOpen) {
          setIsQuestsOpen(false);
          return;
        }
        if (isCodexOpen) {
          setIsCodexOpen(false);
          return;
        }
        if (isBlueprintInventoryOpen) {
          setIsBlueprintInventoryOpen(false);
          return;
        }
        if (isBlueprintSelectionOpen) {
          handleCloseBlueprintSelection();
          return;
        }
        if (isRankingOpen) {
          setIsRankingOpen(false);
          return;
        }
        // If skill select is open and admin mode is active, allow skipping via ESC
        if (isSkillSelectOpen && adminSettings.isAdminActive) {
          handleSkipSkillSelection();
          return;
        }
      }
    };
    window.addEventListener('keydown', handleEscKeyDown);
    return () => {
      window.removeEventListener('keydown', handleEscKeyDown);
    };
  }, [
    isAdminControlOpen,
    isAdminCodeOpen,
    isStatsOpen,
    isQuestsOpen,
    isCodexOpen,
    isBlueprintInventoryOpen,
    isBlueprintSelectionOpen,
    isRankingOpen,
    isSkillSelectOpen,
    adminSettings.isAdminActive,
    handleSkipSkillSelection,
  ]);

  // Keyboard shortcut for Skills (E, Q, R)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      // Prevent triggering skills while typing in input fields
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      // Prevent triggering skills during menu, pause, or class selection
      if (
        playerClass === null ||
        gameMode === null ||
        isStatsOpen ||
        isQuestsOpen ||
        isCodexOpen ||
        isSkillSelectOpen ||
        isGameOverOpen ||
        isBlueprintSelectionOpen ||
        isBlueprintInventoryOpen ||
        isRankingOpen ||
        isAdminCodeOpen
      ) {
        return;
      }

      if (!e?.key) return;
      const key = e.key;
      const activeList = acquiredSkills.filter((s) => s.definition.type === 'ACTIVE');

      let targetIndex = -1;
      const num = parseInt(key, 10);
      const isKeyE = e.code === 'KeyE' || key.toLowerCase?.() === 'e' || key === 'ㄷ';
      const isKeyQ = e.code === 'KeyQ' || key.toLowerCase?.() === 'q' || key === 'ㅂ';

      // [F] Ultimate activation
      if (e.code === 'KeyF' || key.toLowerCase?.() === 'f' || key === 'ㄹ') {
        handleTriggerUltimate();
        return;
      }

      // [U] Ultimate Numpad Pad open (단, 이미 궁극기를 고른 상태라면 사망 전까지 변경 불가)
      if (e.code === 'KeyU' || key.toLowerCase?.() === 'u' || key === 'ㅕ') {
        if (equippedUltimate) {
          addNotification('🔒 궁극기는 사망 전까지 다른 궁극기로 교체할 수 없습니다!', '🛡️', 'slate');
        } else {
          setIsUltimatePadOpen((prev) => !prev);
        }
        return;
      }

      // Space / Shift Dash
      if (e.key === ' ' || e.key === 'Shift') {
        setDashTrigger((t) => t + 1);
        return;
      }

      if (!isNaN(num) && num >= 1 && num <= activeList.length) {
        targetIndex = num - 1;
      } else if (isKeyE) {
        targetIndex = 0;
      } else if (isKeyQ) {
        targetIndex = 1;
      } else if (e.code === 'KeyR' || key.toLowerCase?.() === 'r' || key === 'ㄱ') {
        targetIndex = 2;
      }

      if (targetIndex >= 0 && activeList[targetIndex] && activeList[targetIndex].currentCooldown <= 0) {
        const targetSkill = activeList[targetIndex];
        queueSkillTrigger(targetSkill.id);
        setAcquiredSkills((prev) =>
          prev.map((s) =>
            s.id === targetSkill.id ? { ...s, currentCooldown: getEffectiveSkillCooldown(s.definition) } : s
          )
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    acquiredSkills,
    playerClass,
    gameMode,
    isStatsOpen,
    isQuestsOpen,
    isCodexOpen,
    isSkillSelectOpen,
    isGameOverOpen,
    isBlueprintSelectionOpen,
    isBlueprintInventoryOpen,
    isRankingOpen,
    isUltimatePadOpen,
    handleTriggerUltimate,
  ]);

  const unclaimedQuestsCount = quests.filter((q) => q.completed && !q.claimed).length;
  const currentWaveConfig = WAVE_CONFIGS.find((w) => w.waveNumber === currentWave) || null;
  const rankWaveConfig = useMemo(() => ({
    waveNumber: 1,
    title: '⭐ 랭크 모드: 최종 보스 「별빛」',
    bossCode: '3-11_STARLIGHT_BOSS',
    bugCode: '',
    description: '최종 보스 별빛과의 1:1 보스전! 11-1 조무래기 없이 오직 별빛만을 상대합니다.',
    rewardText: '최단 시간 클리어 & 글로벌 명예의 전당 등록',
  }), []);
  const activeWaveConfig = gameMode === 'RANK' ? rankWaveConfig : currentWaveConfig;

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Top Navbar */}
      <Navbar
        currentWave={currentWave}
        level={level}
        unspentPoints={unspentPoints}
        unclaimedQuests={unclaimedQuestsCount}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        onOpenCodex={() => setIsCodexOpen(true)}
        onOpenQuests={handleOpenQuests}
        onOpenStats={() => setIsStatsOpen(true)}
        onRestart={handleRestart}
        onOpenBlueprints={() => {
          if (gameMode === 'BRAWL') {
            // 현재 시간에 따른 다음 분 계산:
            // 0~59초 -> 1분으로 워프
            // 60~119초 -> 2분으로 워프
            // 120~179초 -> 3분으로 워프
            // 180~239초 -> 4분으로 워프
            // 240~299초 -> 5분으로 워프
            // 300초 이상 -> 6분(보스 총공격)으로 워프
            const nextMinuteTarget = Math.min(6, Math.floor(brawlElapsed / 60) + 1);

            setBrawlBpOpenCount((prev) => {
              const next = prev + 1;
              if (next >= 10) {
                setBrawlSetTimeTrigger({ targetMinute: nextMinuteTarget, id: Date.now() });
                sound.playLevelUp?.();
                addNotification(
                  `⏩ [비기] 설계도 10회 완성! ${nextMinuteTarget === 6 ? '6분(보스 총공격)' : `${nextMinuteTarget}분`}으로 시간 도약!`,
                  '⏳',
                  'cyan'
                );
                return 0;
              } else {
                addNotification(
                  `📜 설계도 조작: ${next}/10회 (10회 시 ${nextMinuteTarget === 6 ? '6분(보스)' : `${nextMinuteTarget}분`} 워프)`,
                  '⚡',
                  'amber'
                );
                return next;
              }
            });
          }
          if (coupons > 0) {
            setIsBlueprintSelectionOpen(true);
          } else {
            setIsBlueprintInventoryOpen(true);
          }
        }}
        onOpenRanking={(tab) => {
          setRankingTab(tab || (gameMode === 'HARDCORE' ? 'HARDCORE' : 'RANK'));
          setIsRankingOpen(true);
        }}
        onOpenAdminCode={() => setIsAdminCodeOpen(true)}
        blueprintCount={ownedBlueprints.length}
        coupons={coupons}
        gameMode={gameMode || 'STORY'}
        synergyCount={activeSynergies.length}
      />

      {/* Main Canvas Arena & HUD Container */}
      <main className="relative flex-1 w-full overflow-hidden">
        {/* Full-screen Subtle Ambient Hue Shift for Starlight & ERROR Boss Fights */}
        {activeBossType === 'STARLIGHT' && (
          <div className="absolute inset-0 pointer-events-none z-10 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.08)_0%,rgba(168,85,247,0.11)_65%,transparent_100%)] transition-opacity duration-1000" />
        )}
        {activeBossType === 'ERROR' && (
          <div className="absolute inset-0 pointer-events-none z-10 bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.09)_0%,rgba(6,182,212,0.08)_65%,transparent_100%)] transition-opacity duration-1000" />
        )}

        {/* Brawl Mode Timeline Gauge */}
        {gameMode === 'BRAWL' && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 w-full max-w-sm sm:max-w-md px-4 pointer-events-none animate-fade-in">
            <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-3 shadow-xl flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px] sm:text-xs font-black">
                <div className="flex items-center gap-2">
                  <span className={brawlElapsed >= 360 ? "text-red-400 animate-pulse flex items-center gap-1" : "text-amber-400 flex items-center gap-1"}>
                    {brawlElapsed >= 360 ? "☠️ 보스 총공격!" : "⚔️ 조무래기 난투"}
                  </span>
                  <span className="text-rose-400 font-mono bg-rose-950/60 border border-rose-500/30 px-1.5 py-0.5 rounded flex items-center gap-1 text-[10px]">
                    ❤️ {Math.ceil(hp)}/{Math.ceil(effectiveStats.maxHp)}
                  </span>
                </div>
                <span className="text-slate-300 font-mono tracking-wider">
                  {brawlElapsed >= 360 ? "보스를 처치하십시오!" : `${Math.floor(brawlElapsed / 60)}분 ${Math.floor(brawlElapsed % 60)}초 / 6분`}
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full transition-all duration-100 ${
                    brawlElapsed >= 360
                      ? "bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 animate-pulse"
                      : "bg-gradient-to-r from-amber-500 to-rose-500"
                  }`}
                  style={{ width: `${Math.min(100, (brawlElapsed / 360) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Game Arena Canvas */}
        <GameCanvas
          currentWave={currentWave}
          stats={effectiveStats}
          acquiredSkills={acquiredSkills}
          activeStatusEffects={activeStatusEffects}
          onAddStatusEffect={(type, dur) => {
            setActiveStatusEffects((prev) => {
              if (prev.some((e) => e.type === type)) return prev;
              return [...prev, { type, duration: dur, maxDuration: dur }];
            });
          }}
          onRemoveStatusEffect={(type) => {
            setActiveStatusEffects((prev) => prev.filter((e) => e.type !== type));
          }}
          onEnemyKilled={handleEnemyKilled}
          onPlayerTakeDamage={handlePlayerTakeDamage}
          onWaveClear={handleWaveClear}
          moveDirection={moveDirection}
          isAttackPressed={isAttackPressed}
          activeSkillTrigger={activeSkillTrigger}
          onSkillTriggerHandled={() => setActiveSkillTrigger(null)}
          onUpdateBossStatus={(name, bossHp, maxHp, code, phase) =>
            setBossInfo({ name, hp: bossHp, maxHp, code, phase })
          }
          onUpdateAttackCooldown={(remaining, total) => {
            setAttackCdRemaining(remaining);
            setAttackCdTotal(total);
          }}
          onTriggerNotification={addNotification}
          isPaused={
            playerClass === null ||
            isStatsOpen ||
            isQuestsOpen ||
            isCodexOpen ||
            isSkillSelectOpen ||
            isGameOverOpen ||
            isBlueprintSelectionOpen ||
            isBlueprintInventoryOpen ||
            isRankingOpen ||
            isAdminCodeOpen ||
            isUltimatePadOpen ||
            gameMode === null
          }
          playerClass={playerClass || 'ASSASSIN'}
          killedBugCount={killedBugCount}
          gameMode={gameMode}
          onUpdateBrawlTime={setBrawlElapsed}
          onUpdateRankTime={setRankElapsed}
          onRankCleared={(clearSec) => {
            setRankClearTime(clearSec);
            setRankElapsed(clearSec);
          }}
          onUpdateHardcoreTime={setHardcoreElapsed}
          onHardcoreCleared={(clearSec) => {
            setHardcoreClearTime(clearSec);
            setHardcoreElapsed(clearSec);
          }}
          dashTrigger={dashTrigger}
          ultimateTrigger={ultimateTrigger}
          onUpdateDashCooldown={(remaining, total) => {
            setDashCdRemaining(remaining);
            setDashCdTotal(total);
          }}
          isMobileMode={isMobileMode}
          adminSettings={adminSettings}
          brawlSetTimeTrigger={brawlSetTimeTrigger}

        />

        {/* HUD Overlay */}
        <HUD
          hp={hp}
          maxHp={effectiveStats.maxHp}
          level={level}
          xp={totalXp}
          nextLevelXp={totalXp + (50 - (totalXp % 50))}
          currentWave={currentWave}
          stats={effectiveStats}
          acquiredSkills={acquiredSkills}
          activeStatusEffects={activeStatusEffects}
          bossName={bossInfo.name}
          bossHp={bossInfo.hp}
          bossMaxHp={bossInfo.maxHp}
          bossCode={bossInfo.code}
          bossPhase={bossInfo.phase}
          onUseSkill={(skillId) => {
            const skill = acquiredSkills.find((s) => s.id === skillId);
            if (skill && skill.currentCooldown <= 0) {
              queueSkillTrigger(skillId);
              setAcquiredSkills((prev) =>
                prev.map((s) =>
                  s.id === skillId ? { ...s, currentCooldown: getEffectiveSkillCooldown(s.definition) } : s
                )
              );
            }
          }}
          moveDirection={moveDirection}
          onSetMoveDirection={setMoveDirection}
          isAttackPressed={isAttackPressed}
          onSetAttackPressed={setIsAttackPressed}
          playerClass={playerClass}
          attackCdRemaining={attackCdRemaining}
          attackCdTotal={attackCdTotal}
          onDash={() => setDashTrigger((t) => t + 1)}
          dashCdRemaining={dashCdRemaining}
          dashCdTotal={dashCdTotal}
          equippedUltimate={equippedUltimate}
          ultimateCdRemaining={ultimateCdRemaining}
          ultimateCdTotal={ultimateCdTotal}
          onTriggerUltimate={handleTriggerUltimate}
          onOpenUltimatePad={equippedUltimate ? undefined : () => setIsUltimatePadOpen(true)}
          gameMode={gameMode || 'STORY'}
          activeSynergies={activeSynergies}
          onOpenBlueprints={() => {
            if (gameMode === 'BRAWL') {
              const nextMinuteTarget = Math.min(6, Math.floor(brawlElapsed / 60) + 1);
              setBrawlBpOpenCount((prev) => {
                const next = prev + 1;
                if (next >= 10) {
                  setBrawlSetTimeTrigger({ targetMinute: nextMinuteTarget, id: Date.now() });
                  sound.playLevelUp?.();
                  addNotification(
                    `⏩ [비기] 설계도 10회 완성! ${nextMinuteTarget === 6 ? '6분(보스 총공격)' : `${nextMinuteTarget}분`}으로 시간 도약!`,
                    '⏳',
                    'cyan'
                  );
                  return 0;
                } else {
                  addNotification(
                    `📜 설계도 조작: ${next}/10회 (10회 시 ${nextMinuteTarget === 6 ? '6분(보스)' : `${nextMinuteTarget}분`} 워프)`,
                    '⚡',
                    'amber'
                  );
                  return next;
                }
              });
            }
            setIsBlueprintInventoryOpen(true);
          }}
          hardcoreElapsed={hardcoreElapsed}
          rankElapsed={rankElapsed}
          isMobileMode={isMobileMode}
          onToggleMobileMode={() => setIsMobileMode((prev) => !prev)}
        />

        {/* Wave Banner Announcement */}
        {gameMode !== 'BRAWL' && gameMode !== 'HARDCORE' && (
          <WaveBanner
            waveInfo={activeWaveConfig}
            visible={showWaveBanner}
            isRank={gameMode === 'RANK'}
          />
        )}

        {/* Level Up & Resistance Random Stat Notifications */}
        <div
          className={`absolute ${
            bossInfo.name && bossInfo.hp !== undefined && bossInfo.hp > 0 ? 'top-24 sm:top-28' : 'top-16'
          } left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-1.5 pointer-events-none select-none w-full max-w-xs sm:max-w-md px-4 transition-all duration-300`}
        >
          <AnimatePresence>
            {notifications.map((notif) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: -15, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -15, scale: 0.95 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className={`bg-slate-950/95 border ${
                  notif.colorTheme === 'emerald'
                    ? 'border-emerald-500/50 text-emerald-300 shadow-emerald-500/10'
                    : 'border-amber-500/50 text-amber-200 shadow-amber-500/10'
                } px-3.5 py-1 rounded-full shadow-xl flex items-center gap-2 backdrop-blur-md`}
              >
                <span className="text-sm sm:text-base">{notif.icon}</span>
                <span className="text-xs sm:text-sm font-extrabold tracking-tight">{notif.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>

      {/* MODALS */}
      <LevelUpModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        level={level}
        unspentPoints={unspentPoints}
        stats={stats}
        onUpgradeStat={handleUpgradeStat}
      />

      <SkillSelectModal
        isOpen={isSkillSelectOpen}
        choices={skillChoices}
        onSelectSkill={handleSelectSkill}
        remainingPicks={pendingSkillSelections}
        onAutoPickAll={handleAutoPickAll}
        onSkip={handleSkipSkillSelection}
        canSkip={adminSettings.isAdminActive}
      />

      <QuestModal
        isOpen={isQuestsOpen}
        onClose={() => setIsQuestsOpen(false)}
        quests={quests}
        onClaimQuest={handleClaimQuest}
      />

      <CodexModal
        isOpen={isCodexOpen}
        onClose={() => setIsCodexOpen(false)}
      />

      <GameOverModal
        isOpen={isGameOverOpen}
        isVictory={isVictory}
        waveReached={currentWave}
        level={level}
        totalXp={totalXp}
        enemiesKilled={enemiesKilled}
        bossesKilled={bossesKilled}
        onRestart={handleRestart}
        gameMode={gameMode}
        clearTime={
          gameMode === 'RANK'
            ? (rankClearTime || rankElapsed)
            : gameMode === 'HARDCORE'
            ? (hardcoreClearTime || hardcoreElapsed)
            : undefined
        }
        playerClass={playerClass || undefined}
        isAdminActive={adminSettings.isAdminActive}
        onOpenRanking={(tab) => {
          setRankingTab(tab || (gameMode === 'HARDCORE' ? 'HARDCORE' : 'RANK'));
          setIsRankingOpen(true);
        }}
      />

      <BlueprintSelectionModal
        isOpen={isBlueprintSelectionOpen}
        onClose={handleCloseBlueprintSelection}
        coupons={coupons}
        ownedBlueprints={ownedBlueprints}
        onConfirm={handleConfirmBlueprints}
      />

      <BlueprintInventoryModal
        isOpen={isBlueprintInventoryOpen}
        onClose={() => setIsBlueprintInventoryOpen(false)}
        inventoryIds={ownedBlueprints}
        ownedBlueprints={ownedBlueprints}
        onOpenSelection={() => {
          setIsBlueprintInventoryOpen(false);
          setIsBlueprintSelectionOpen(true);
        }}
        onOpenCouponShop={() => {
          setIsBlueprintInventoryOpen(false);
          setIsBlueprintSelectionOpen(true);
        }}
        coupons={coupons}
      />

      <HomeModeSelect
        isOpen={gameMode === null}
        onSelect={(mode) => {
          setGameMode(mode);
          if (mode === 'HARDCORE') {
            setCoupons(3);
            setOwnedBlueprints([]);
          }
        }}
        onOpenRanking={(tab) => {
          setRankingTab(tab || 'RANK');
          setIsRankingOpen(true);
        }}
        onOpenAdminCode={() => setIsAdminCodeOpen(true)}
        adminSettings={adminSettings}
        onOpenAdminControl={() => setIsAdminControlOpen(true)}
      />

      <RankingModal
        isOpen={isRankingOpen}
        onClose={() => setIsRankingOpen(false)}
        onOpenAdminCode={() => setIsAdminCodeOpen(true)}
        initialTab={rankingTab}
      />

      <AdminCodeModal
        isOpen={isAdminCodeOpen}
        onClose={() => setIsAdminCodeOpen(false)}
        onOpenAdminControl={() => {
          setIsAdminUnlocked(true);
          setIsAdminControlOpen(true);
        }}
      />
      <AdminControlModal
        isOpen={isAdminControlOpen}
        onClose={() => setIsAdminControlOpen(false)}
        adminSettings={adminSettings}
        onUpdateAdminSettings={handleUpdateAdminSettings}
        onOpenDataAdmin={() => {
          setIsAdminControlOpen(false);
          setIsAdminCodeOpen(true);
        }}
        isUnlocked={isAdminUnlocked}
        onUnlockSuccess={() => {
          setIsAdminUnlocked(true);
          try {
            localStorage.setItem('byulbit_admin_unlocked', 'true');
          } catch (e) {}
        }}
        onResetSettings={handleResetAdminSettings}
        onLockAdmin={handleLockAdmin}
      />

      <UltimatePadModal
        isOpen={isUltimatePadOpen}
        onClose={() => setIsUltimatePadOpen(false)}
        currentUltimate={equippedUltimate}
        onEquipUltimate={handleEquipUltimate}
        canClose={equippedUltimate !== null}
      />

      <ClassSelectModal
        isOpen={gameMode !== null && playerClass === null}
        onSelect={handleSelectClass}
      />
    </div>
  );
}
