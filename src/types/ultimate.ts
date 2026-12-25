export type UltimateType = 'FLASH_STRIKE' | 'MIRACLE' | 'EXPLOSIVE_CONTAGION' | 'SHADOW_CLONE';

export interface UltimateDefinition {
  id: UltimateType;
  name: string;
  minSum: number;
  maxSum: number;
  cooldown: number; // in seconds
  duration?: number; // in seconds (for buff / summons)
  description: string;
  color: string;
  keyHint: string;
}

export const ULTIMATE_DEFINITIONS: Record<UltimateType, UltimateDefinition> = {
  FLASH_STRIKE: {
    id: 'FLASH_STRIKE',
    name: '일섬 (Flash Strike)',
    minSum: 15,
    maxSum: 19,
    cooldown: 45,
    description: '빛의 속도로 전방을 일도양단하여 기본 22의 강력한 피해를 입힙니다. 3마리 이상의 적에게 적중 시, 적중당한 몬스터마다 +10의 추가 피해(총 32 피해)를 입힙니다.',
    color: '#38BDF8', // sky-400
    keyHint: '단축키 [F] 궁극기',
  },
  MIRACLE: {
    id: 'MIRACLE',
    name: '기적 (Miracle)',
    minSum: 20,
    maxSum: 24,
    cooldown: 50,
    duration: 8,
    description: '8초 동안 모든 일반 스킬의 효과가 기존의 200%(2배)로 증폭됩니다.',
    color: '#F59E0B', // amber-500
    keyHint: '단축키 [F] 궁극기',
  },
  EXPLOSIVE_CONTAGION: {
    id: 'EXPLOSIVE_CONTAGION',
    name: '폭발 전염 (Explosive Contagion)',
    minSum: 25,
    maxSum: 29,
    cooldown: 50,
    description: '처음 공격한 몬스터 중심 반지름 5칸(200px) 폭발(5 피해) 및 연쇄 폭발을 일으킵니다.',
    color: '#EF4444', // red-500
    keyHint: '단축키 [F] 궁극기',
  },
  SHADOW_CLONE: {
    id: 'SHADOW_CLONE',
    name: '그림자 분신술 (Shadow Clones)',
    minSum: 30,
    maxSum: 35,
    cooldown: 50,
    duration: 10,
    description: '10초 동안 플레이어를 따라다니며 공격(공격력 1, 체력 10)과 일반 스킬을 함께 시전하는 환영 5마리를 소환합니다.',
    color: '#A855F7', // purple-500
    keyHint: '단축키 [F] 궁극기',
  },
};

// 합계 구간별 궁극기 매핑 (4종 모두 정상 등장):
// 15~19: 일섬 (FLASH_STRIKE)
// 20~24: 기적 (MIRACLE)
// 25~29: 폭발 전염 (EXPLOSIVE_CONTAGION)
// 30~35: 그림자 분신술 (SHADOW_CLONE)
export function getUltimateBySum(sum: number): UltimateType {
  if (sum <= 19) return 'FLASH_STRIKE';
  if (sum <= 24) return 'MIRACLE';
  if (sum <= 29) return 'EXPLOSIVE_CONTAGION';
  return 'SHADOW_CLONE';
}

export interface ShadowCloneEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  angle: number;
  attackTimer: number;
  offsetAngle: number;
  preferredDist: number;
  wanderAngle: number;
  wanderTimer: number;
  personality: 'AGGRESSIVE' | 'FLANKER' | 'PROTECTOR' | 'ROAMER' | 'SKIRMISHER';
  color: string;
}
