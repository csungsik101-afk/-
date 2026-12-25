import React, { useState } from 'react';
import { ENEMY_DEFINITIONS, SKILL_DEFINITIONS, WAVE_CONFIGS } from '../data/encyclopedia';
import { BookOpen, Bug, ShieldAlert, Cpu, ServerCrash, Database, Eye, UserX, Flame, Copy, Skull, Bot, Bomb, Sword, Sparkles, ShieldCheck, HeartHandshake, Syringe, Zap, Star, X, Shield, Trophy, Clock, Target, Swords, Move, HelpCircle } from 'lucide-react';

interface CodexModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<'SKILLS' | 'ENEMIES' | 'WAVES' | 'RULES'>('SKILLS');
  const [skillCategory, setSkillCategory] = useState<'ALL' | 'ACTIVE' | 'PASSIVE' | 'ACTIONS' | 'CLASSES'>('ALL');
  const [enemyCategory, setEnemyCategory] = useState<'ALL' | 'BOSS' | 'BUG' | 'BOT'>('ALL');

  if (!isOpen) return null;

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Bug': return Bug;
      case 'Cpu': return Cpu;
      case 'ServerCrash': return ServerCrash;
      case 'Database': return Database;
      case 'ShieldAlert': return ShieldAlert;
      case 'Eye': return Eye;
      case 'UserX': return UserX;
      case 'Flame': return Flame;
      case 'Copy': return Copy;
      case 'Skull': return Skull;
      case 'Bot': return Bot;
      case 'Bomb': return Bomb;
      case 'Sword': return Sword;
      case 'Sparkles': return Sparkles;
      case 'ShieldCheck': return ShieldCheck;
      case 'HeartHandshake': return HeartHandshake;
      case 'Syringe': return Syringe;
      case 'Zap': return Zap;
      case 'Star': return Star;
      default: return Shield;
    }
  };

  const rawEnemyList = Object.values(ENEMY_DEFINITIONS);
  const enemyList = rawEnemyList.filter((e) => {
    if (enemyCategory === 'BOSS') return e.isBoss;
    if (enemyCategory === 'BUG') return !e.isBoss && e.category === 'BUG';
    if (enemyCategory === 'BOT') return !e.isBoss && e.category === 'BOT';
    return true;
  });

  const filteredSkills = SKILL_DEFINITIONS.filter((s) => {
    if (skillCategory === 'ACTIVE') return s.type === 'ACTIVE';
    if (skillCategory === 'PASSIVE') return s.type !== 'ACTIVE';
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[88vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white">별빛 마을 종합 도감 & 규칙</h2>
              <p className="text-xs text-slate-400">플레이어 스킬 도감, 몬스터 스킬 패턴, 웨이브 규칙 및 스탯 성장 가이드</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-5 gap-2 overflow-x-auto">
          {[
            { id: 'SKILLS', label: '⚔️ 스킬 도감 (플레이어·유물)' },
            { id: 'ENEMIES', label: '👾 몬스터 도감 (적·보스 스킬)' },
            { id: 'WAVES', label: '🌊 웨이브 정보 (9-1~9-5)' },
            { id: 'RULES', label: '📜 스탯 및 레벨업 시스템 (6, 7, 8)' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap ${
                tab === t.id
                  ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto flex-grow space-y-4">
          {tab === 'ENEMIES' && (
            <div className="space-y-4">
              {/* Quick switch banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-slate-950/70 rounded-xl border border-slate-800 gap-2">
                <span className="text-xs text-slate-300">
                  일반 버그 몬스터 및 각 웨이브별 <strong>네임드 보스(3-6~3-10, 3-11 별빛, ERROR)</strong>의 패턴과 공략법입니다.
                </span>
                <button
                  onClick={() => setTab('SKILLS')}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-sm shrink-0 self-start sm:self-auto"
                >
                  ⚔️ 플레이어 스킬 도감 보러가기 →
                </button>
              </div>

              {/* Enemy Category Filter Tabs */}
              <div className="flex flex-wrap gap-2 p-1 bg-slate-950/60 rounded-xl border border-slate-800">
                {[
                  { id: 'ALL', label: `전체 개체 (${rawEnemyList.length})` },
                  { id: 'BOSS', label: `👑 네임드 & 최종 보스 (${rawEnemyList.filter((e) => e.isBoss).length})` },
                  { id: 'BUG', label: `👾 시스템 버그 몹 (${rawEnemyList.filter((e) => !e.isBoss && e.category === 'BUG').length})` },
                  { id: 'BOT', label: `🤖 지원 봇 (${rawEnemyList.filter((e) => !e.isBoss && e.category === 'BOT').length})` },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setEnemyCategory(cat.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      enemyCategory === cat.id
                        ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {enemyList.map((enemy) => {
                  const Icon = getIcon(enemy.icon);
                  return (
                    <div key={enemy.id} className={`p-4 rounded-xl flex flex-col justify-between gap-3 shadow-lg transition-all ${
                    enemy.isBoss
                      ? 'bg-slate-800/90 border-2 border-rose-500/60 shadow-rose-950/40'
                      : 'bg-slate-800/60 border border-slate-700/80'
                  }`}>
                      <div className="flex gap-3.5">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border"
                          style={{ backgroundColor: `${enemy.color}20`, borderColor: `${enemy.color}60` }}
                        >
                          <Icon className="w-6 h-6" style={{ color: enemy.color }} />
                        </div>
                        <div className="flex-grow min-w-0">
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 shrink-0">
                                [{enemy.code}]
                              </span>
                              <h4 className="font-bold text-sm text-white truncate">{enemy.name}</h4>
                              {enemy.isBoss && (
                                <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 shrink-0">
                                  👑 BOSS
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-bold text-amber-400 shrink-0">{enemy.xp} XP</span>
                          </div>
                          <div className="flex flex-wrap gap-2 text-[11px] font-mono text-slate-300 mb-2 bg-slate-900/50 px-2 py-1 rounded border border-slate-800">
                            <span>체력: <strong className="text-rose-400">{enemy.hp}</strong></span>
                            <span>• 속도: <strong className="text-amber-300">{enemy.speed}</strong></span>
                            <span>• 공격력: <strong className="text-orange-400">{enemy.damage}</strong></span>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed mb-2">{enemy.description}</p>

                          {/* Dedicated Skill & Pattern Box */}
                          <div className="p-2.5 rounded-lg bg-slate-900/90 border border-amber-500/30 text-[11px] space-y-1.5">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-amber-300 flex items-center gap-1">
                                <Zap className="w-3.5 h-3.5 text-amber-400" />
                                스킬 설명: {enemy.skillDetails?.skillName || enemy.abilityName}
                              </span>
                              {enemy.skillDetails?.cooldown && (
                                <span className="text-[10px] text-cyan-300 font-mono bg-cyan-950/70 px-1.5 py-0.5 rounded border border-cyan-800 shrink-0">
                                  {enemy.skillDetails.cooldown}
                                </span>
                              )}
                            </div>
                            <p className="text-slate-200 leading-relaxed">
                              {enemy.skillDetails?.effect || enemy.description}
                            </p>
                            {enemy.skillDetails?.evadeTip && (
                              <div className="text-[10px] text-emerald-300/90 bg-emerald-950/40 px-2 py-1 rounded border border-emerald-500/20">
                                <strong>공략 팁:</strong> {enemy.skillDetails.evadeTip}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'SKILLS' && (
            <div className="space-y-4">
              {/* Quick switch banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-slate-950/70 rounded-xl border border-slate-800 gap-2">
                <span className="text-xs text-slate-300">
                  플레이어의 <strong>유물 스킬, 대시 회피, 기본 공격 및 직업별 고유 특성</strong> 상세 설명입니다.
                </span>
                <button
                  onClick={() => setTab('ENEMIES')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 shrink-0 self-start sm:self-auto"
                >
                  👾 몬스터 스킬 도감 보러가기 →
                </button>
              </div>

              {/* Category Filter Chips */}
              <div className="flex flex-wrap gap-2 p-1 bg-slate-950/60 rounded-xl border border-slate-800">
                {[
                  { id: 'ALL', label: `전체 유물 스킬 (${SKILL_DEFINITIONS.length})` },
                  { id: 'ACTIVE', label: `액티브 스킬 (${SKILL_DEFINITIONS.filter((s) => s.type === 'ACTIVE').length})` },
                  { id: 'PASSIVE', label: `패시브 & 즉발 (${SKILL_DEFINITIONS.filter((s) => s.type !== 'ACTIVE').length})` },
                  { id: 'ACTIONS', label: '기본 액션 & 대시 회피 (2)' },
                  { id: 'CLASSES', label: '직업별 고유 특성 (4)' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSkillCategory(cat.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      skillCategory === cat.id
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Artifact Skills List (ALL, ACTIVE, PASSIVE) */}
              {(skillCategory === 'ALL' || skillCategory === 'ACTIVE' || skillCategory === 'PASSIVE') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {filteredSkills.map((s) => {
                    const Icon = getIcon(s.icon);
                    return (
                      <div
                        key={s.id}
                        className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/80 hover:border-slate-600 transition-all flex flex-col justify-between gap-3 shadow-lg"
                      >
                        <div className="flex gap-3.5">
                          <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border shadow-inner"
                            style={{ backgroundColor: `${s.color}20`, borderColor: `${s.color}60` }}
                          >
                            <Icon className="w-6 h-6" style={{ color: s.color }} />
                          </div>
                          <div className="flex-grow min-w-0">
                            <div className="flex items-center justify-between mb-1 gap-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 text-amber-400 shrink-0">
                                  [{s.code}]
                                </span>
                                <h4 className="font-bold text-sm text-white truncate">{s.name}</h4>
                              </div>
                              <span
                                className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 border ${
                                  s.type === 'ACTIVE'
                                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                    : s.type === 'PASSIVE'
                                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                }`}
                              >
                                {s.type === 'ACTIVE' ? '액티브 (Active)' : s.type === 'PASSIVE' ? '패시브 (Passive)' : '1회성 즉발 (Instant)'}
                              </span>
                            </div>

                            {/* Stat Chips Row */}
                            <div className="flex flex-wrap gap-1.5 text-[11px] font-mono mb-2">
                              {s.cooldown && (
                                <span className="bg-slate-900/80 text-cyan-300 px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-cyan-400" /> 쿨타임 {s.cooldown}초
                                </span>
                              )}
                              {s.damage !== undefined && (
                                <span className="bg-slate-900/80 text-rose-300 px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1">
                                  <Swords className="w-3 h-3 text-rose-400" /> 기본 피해 {s.damage}
                                </span>
                              )}
                              <span className="bg-slate-900/80 text-slate-300 px-2 py-0.5 rounded border border-slate-800">
                                🎲 가챠 확률 {s.probability}%
                              </span>
                            </div>

                            {s.range && (
                              <div className="text-[11px] text-slate-400 flex items-center gap-1 mb-2 bg-slate-950/40 px-2 py-1 rounded border border-slate-800/80">
                                <Target className="w-3 h-3 text-amber-400 shrink-0" />
                                <span className="text-slate-300 font-medium">유효 범위:</span>
                                <span className="text-slate-200">{s.range}</span>
                              </div>
                            )}

                            {/* Detailed Description */}
                            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60 mb-2">
                              <strong className="text-amber-300 mr-1.5">📖 스킬 설명:</strong>
                              {s.description}
                            </p>

                            {/* Upgrade & Key Hint */}
                            <div className="space-y-1 text-[11px]">
                              {s.upgradeEffect && (
                                <div className="text-amber-300/90 bg-amber-950/30 px-2 py-1 rounded border border-amber-500/20 flex items-start gap-1.5">
                                  <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                                  <span><strong className="text-amber-200">중첩 강화:</strong> {s.upgradeEffect}</span>
                                </div>
                              )}
                              {s.keyHint && (
                                <div className="text-indigo-300/90 bg-indigo-950/30 px-2 py-1 rounded border border-indigo-500/20 flex items-start gap-1.5">
                                  <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                                  <span><strong className="text-indigo-200">조작 안내:</strong> {s.keyHint}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Basic Actions & Dash (ACTIONS) */}
              {skillCategory === 'ACTIONS' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-800/70 border border-cyan-500/40 shadow-lg flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
                            <Move className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                              [ACTION-1]
                            </span>
                            <h4 className="font-bold text-sm text-white">대시 회피 기동 (Dash Evade)</h4>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                          생존 / 기동기
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-mono mb-2">
                        <span className="bg-slate-900 text-cyan-300 px-2 py-0.5 rounded border border-slate-800">
                          ⏱️ 쿨타임 3.0초
                        </span>
                        <span className="bg-slate-900 text-emerald-300 px-2 py-0.5 rounded border border-slate-800">
                          🛡️ 0.25초 완전 무적
                        </span>
                        <span className="bg-slate-900 text-amber-300 px-2 py-0.5 rounded border border-slate-800">
                          💨 180px 순간 돌진
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/50 p-2.5 rounded-lg border border-slate-800 mb-2">
                        바라보는 이동 방향으로 순식간에 180px 돌진하며 0.25초 동안 모든 몬스터의 공격, 투사체, 보스의 광역 참격 및 기절 디버프를 완전히 무효화합니다.
                      </p>
                    </div>
                    <div className="space-y-1 text-[11px]">
                      <div className="text-cyan-300 bg-cyan-950/40 px-2.5 py-1.5 rounded border border-cyan-500/20">
                        <strong>단축키:</strong> Spacebar / Shift 키 / 모바일 우하단 [대시] 버튼
                      </div>
                      <div className="text-amber-300/90 bg-amber-950/30 px-2.5 py-1.5 rounded border border-amber-500/20">
                        <strong>전투 팁:</strong> 보스의 120° 부채꼴 공격 직전이나 공허 즉사 장판을 순간적으로 돌파할 때 결정적인 생존기로 사용하세요!
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-800/70 border border-rose-500/40 shadow-lg flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/40">
                            <Swords className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/30">
                              [ACTION-2]
                            </span>
                            <h4 className="font-bold text-sm text-white">기본 근접 참격 (Melee Slash)</h4>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                          기본 공격기
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-mono mb-2">
                        <span className="bg-slate-900 text-rose-300 px-2 py-0.5 rounded border border-slate-800">
                          💥 기본 공격력 (스탯 연동)
                        </span>
                        <span className="bg-slate-900 text-amber-300 px-2 py-0.5 rounded border border-slate-800">
                          ⚡ 공속 비례 연타
                        </span>
                        <span className="bg-slate-900 text-indigo-300 px-2 py-0.5 rounded border border-slate-800">
                          📐 직업별 부채꼴 각도
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/50 p-2.5 rounded-lg border border-slate-800 mb-2">
                        바라보는 방향으로 직업 고유의 각도와 사거리를 가진 참격을 휘둘러 범위 내의 모든 적을 일제히 타격하고 밀쳐냅니다.
                      </p>
                    </div>
                    <div className="space-y-1 text-[11px]">
                      <div className="text-rose-300 bg-rose-950/40 px-2.5 py-1.5 rounded border border-rose-500/20">
                        <strong>조작 방식:</strong> 마우스 좌클릭 / Enter 키 / 모바일 공격 버튼
                      </div>
                      <div className="text-emerald-300/90 bg-emerald-950/30 px-2.5 py-1.5 rounded border border-emerald-500/20">
                        <strong>레벨업 연계:</strong> 적을 타격하여 처치하면 XP가 누적되어 50 XP마다 스탯 포인트, 100 XP마다 유물 스킬을 획득합니다.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Class Characteristics (CLASSES) */}
              {skillCategory === 'CLASSES' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      name: '암살자 (Assassin)',
                      title: '극한의 속도 & 20° 핀포인트 참격',
                      color: 'border-rose-500/40 bg-rose-950/20',
                      textColor: 'text-rose-400',
                      badgeColor: 'bg-rose-500/20 text-rose-300',
                      stats: '공격력: 2.0 | 공속: 1.5 | 이속: 1.0 | 체력: 3칸 | 각도: 20° | 재생: 15초',
                      desc: '매우 날렵한 이동속도(1.0)와 빠른 공격속도(1.5)를 보유한 극딜형 클래스입니다. 공격 각도는 20도로 좁지만 단일 타겟에 파괴적인 참격을 쏟아붓습니다.',
                    },
                    {
                      name: '탱커 (Tanker)',
                      title: '강인한 체력 & 90° 광역 휩쓸기',
                      color: 'border-indigo-500/40 bg-indigo-950/20',
                      textColor: 'text-indigo-400',
                      badgeColor: 'bg-indigo-500/20 text-indigo-300',
                      stats: '공격력: 5.0 | 공속: 0.6 | 이속: 0.3 | 체력: 7칸 | 각도: 90° | 재생: 17초',
                      desc: '이동속도는 느리지만 압도적인 기본 한 방 공격력(5.0)과 7칸의 거대한 생명력, 90도 전방 광역 휩쓸기로 다가오는 버그들을 가볍게 분쇄합니다.',
                    },
                    {
                      name: '버서커 (Berserker)',
                      title: '광폭한 연사 & 10초 고속 자가회복',
                      color: 'border-amber-500/40 bg-amber-950/20',
                      textColor: 'text-amber-400',
                      badgeColor: 'bg-amber-500/20 text-amber-300',
                      stats: '공격력: 1.0 | 공속: 1.0 | 이속: 0.8 | 체력: 6칸 | 각도: 40° | 재생: 10초',
                      desc: '체력 6칸의 균형 잡힌 스펙과 10초마다 빠른 생명력 자가 회복력으로 위기 상황에서도 끈질기게 생존하며 적을 지속 압박하는 전투형 클래스입니다.',
                    },
                    {
                      name: '마법사 (Mage)',
                      title: '180° 전방위 제어 & 강력한 마력',
                      color: 'border-purple-500/40 bg-purple-950/20',
                      textColor: 'text-purple-400',
                      badgeColor: 'bg-purple-500/20 text-purple-300',
                      stats: '공격력: 2.0 | 공속: 0.9 | 이속: 0.8 | 체력: 5칸 | 각도: 180° | 재생: 10초',
                      desc: '자신의 전방과 좌우 180도 전체를 커버하는 초광역 제어 참격을 구사하여 어떤 사각지대도 허용하지 않고 다수의 적을 제압하는 광역 마법형 클래스입니다.',
                    },
                  ].map((cls, idx) => (
                    <div key={idx} className={`p-4 rounded-xl border ${cls.color} flex flex-col justify-between shadow-lg`}>
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <h4 className={`font-black text-sm ${cls.textColor}`}>{cls.name}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-700 ${cls.badgeColor}`}>
                            직업 특성
                          </span>
                        </div>
                        <p className="text-[11px] font-bold text-slate-300 mb-2">{cls.title}</p>
                        <div className="text-[10px] font-mono text-cyan-300 bg-slate-900/80 px-2 py-1 rounded border border-slate-800 mb-2">
                          {cls.stats}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60">
                          {cls.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'WAVES' && (
            <div className="space-y-3">
              {WAVE_CONFIGS.map((w) => (
                <div key={w.waveNumber} className="p-4 rounded-xl bg-slate-800/70 border border-slate-700">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-black text-base text-amber-400">{w.title}</h4>
                    <span className="text-xs font-bold bg-emerald-950/80 text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                      클리어 보상: {w.rewardText}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{w.description}</p>
                  {w.isSpecialRule && (
                    <div className="mt-2 text-xs font-bold text-rose-400 bg-rose-950/40 p-2 rounded border border-rose-500/30">
                      ⚠️ [9-5-2 특수룰] 상태이상이 한 번에 1개만 적용됩니다!
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'RULES' && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-300">
              <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                <h4 className="font-black text-amber-400 text-base mb-2 flex items-center gap-2">
                  <Trophy className="w-5 h-5" /> 6. 레벨업 & XP 규칙
                </h4>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong>XP 50의 배수</strong>(50, 100, 150, 200...) 달성 시마다 레벨업하며 스탯 포인트 1점이 지급됩니다.</li>
                  <li><strong>XP 100의 배수</strong>(100, 200, 300...) 누적 시 랜덤 스킬 가챠(3개 중 1개 선택) 창이 열립니다.</li>
                </ul>
              </div>

              <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                <h4 className="font-black text-indigo-400 text-base mb-2">8. 기본 스탯 (시작치)</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
                  <div className="bg-slate-900 p-2 rounded">공격력: <strong>1</strong></div>
                  <div className="bg-slate-900 p-2 rounded">이동 속도: <strong>0.8</strong></div>
                  <div className="bg-slate-900 p-2 rounded">체력: <strong>5칸</strong></div>
                  <div className="bg-slate-900 p-2 rounded">공격속도: <strong>1</strong></div>
                  <div className="bg-slate-900 p-2 rounded">사거리: <strong>반지름 1</strong></div>
                  <div className="bg-slate-900 p-2 rounded">재생: <strong>10초당 1칸</strong></div>
                </div>
              </div>

              <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                <h4 className="font-black text-emerald-400 text-base mb-2">7. 스탯 성장률</h4>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  <li>공격력 (최대 30): 1레벨당 +1.5% 증가</li>
                  <li>이동 속도 (최대 30): 1레벨당 +1.7% 증가</li>
                  <li>체력 (최대 30): 1레벨당 +1.2% 증가</li>
                  <li>공격속도 (최대 30): 1레벨당 +1.3% 증가</li>
                  <li>공격 사거리 (최대 30): 1레벨당 +1.1% 증가</li>
                  <li>재생 속도 (최대 10): 1레벨당 +1.2% 가속</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
