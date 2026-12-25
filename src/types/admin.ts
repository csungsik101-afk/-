export interface SkillStatConfig {
  code: string;
  name: string;
  baseDamage?: number;
  damageMultiplierPerStack?: number;
  cooldownReductionPerStack?: number;
  distanceMultiplierPerStack?: number;
  baseCooldown?: number;
  baseRange?: number;
  customNotes?: string;
}

export interface AdminCustomSkillConfig {
  skillId: string;
  code: string;
  count: number;
}

export interface SkillStatsMap {
  // 10-1 폭발
  '10-1': {
    baseDamage: number;
    damagePerStack: number;
    baseRadius: number;
    baseCooldown: number;
  };
  // 10-2 베기
  '10-2': {
    baseDamage: number;
    damagePerStack: number;
    baseRadius: number;
    radiusPerStack: number;
    baseCooldown: number;
  };
  // 10-3 마법
  '10-3': {
    baseDamage: number;
    speedMultPerStack: number;
    baseCooldown: number;
    baseSpeed: number;
  };
  // 10-4 낙인 (Stigma)
  '10-4': {
    baseDamagePerSec: number;
    damagePerTwoStacks: number;
    requiredStigma: number;
    stigmaReductionPerThreeStacks: number;
    duration: number;
  };
  // 10-5 마지막 일격 (부활 유령)
  '10-5': {
    ghostDuration: number;
    durationReductionPerStack: number;
  };
  // 10-6 영혼 수확 (Soul Harvest)
  '10-6': {
    requiredSouls: number;
    soulReductionPerThreeStacks: number;
    baseDamage: number;
    dmgBonusPerStack: number;
    baseRadius: number;
  };
  // 10-7 저리 꺼져
  '10-7': {
    damageBonusPercent: number; // default 0.025 (+2.5%)
    knockbackBonus: number; // default 35
    attackSpeedBonusPerStack: number; // default 0.015 (+1.5%)
  };
  // 10-8 별 이스터에그
  '10-8': {
    normalDamage: number;
    starlightDamage: number;
    projectileCount: number;
  };
  // 10-9 단검
  '10-9': {
    baseDamage: number;
    daggersPerStack: number;
    baseCooldown: number;
    projectileSpeed: number;
  };
  // 10-10 사슬 (Chain)
  '10-10': {
    chainChance: number;
    baseRadius: number;
    radiusPerThreeStacks: number;
    damageShareRatio: number;
  };
  // 10-11 보호막
  '10-11': {
    baseShieldHp: number;
    shieldHpPerStack: number;
    baseCooldown: number;
    cdReductionPerStack: number;
  };
  // 10-12 단검 자동투척
  '10-12': {
    baseDamage: number;
    daggersPerStack: number;
    baseInterval: number;
    projectileSpeed: number;
  };
  // 10-13 마상창시합
  '10-13': {
    baseDamage: number;
    dmgMultiplierPerStack: number;
    distMultiplierPerStack: number;
    cdReductionPerStack: number;
    baseDistance: number;
    baseCooldown: number;
  };
  [key: string]: any;
}

export interface AdminSettings {
  isAdminActive: boolean;
  startingSkills: { [skillCode: string]: number };
  startingBlueprints: string[];
  blueprintCouponsToGive: number;
  allowBlueprintsInAllModes: boolean;
  disableLevelUpSkills: boolean; // 관리자 모드: 레벨업/XP 달성 시 스킬 선택 팝업 및 자동 획득 비활성화 (스킬 안 받기)
  startingUltimate?: 'FLASH_STRIKE' | 'MIRACLE' | 'EXPLOSIVE_CONTAGION' | 'SHADOW_CLONE' | null; // 관리자 시작 시 궁극기 즉시 지정
  zeroCooldownUltimate?: boolean; // 관리자: 궁극기 쿨타임 0초 (무제한 난사)
  skillStats: SkillStatsMap;
}

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  isAdminActive: false,
  startingSkills: {},
  startingBlueprints: [],
  blueprintCouponsToGive: 0,
  allowBlueprintsInAllModes: false,
  disableLevelUpSkills: false,
  startingUltimate: null,
  zeroCooldownUltimate: false,
  skillStats: {
    '10-1': {
      baseDamage: 6,
      damagePerStack: 1,
      baseRadius: 200,
      baseCooldown: 10,
    },
    '10-2': {
      baseDamage: 5,
      damagePerStack: 1,
      baseRadius: 130,
      radiusPerStack: 15,
      baseCooldown: 5,
    },
    '10-3': {
      baseDamage: 7,
      speedMultPerStack: 0.8,
      baseCooldown: 12,
      baseSpeed: 400,
    },
    '10-4': {
      baseDamagePerSec: 1,
      damagePerTwoStacks: 0.5,
      requiredStigma: 10,
      stigmaReductionPerThreeStacks: 1,
      duration: 10,
    },
    '10-5': {
      ghostDuration: 10,
      durationReductionPerStack: 1,
    },
    '10-6': {
      requiredSouls: 15,
      soulReductionPerThreeStacks: 1,
      baseDamage: 10,
      dmgBonusPerStack: 0.20,
      baseRadius: 160,
    },
    '10-7': {
      damageBonusPercent: 0.025,
      knockbackBonus: 35,
      attackSpeedBonusPerStack: 0.015,
    },
    '10-8': {
      normalDamage: 1,
      starlightDamage: 10,
      projectileCount: 16,
    },
    '10-9': {
      baseDamage: 5,
      daggersPerStack: 1,
      baseCooldown: 7,
      projectileSpeed: 550,
    },
    '10-10': {
      chainChance: 0.15,
      baseRadius: 120,
      radiusPerThreeStacks: 20,
      damageShareRatio: 0.30,
    },
    '10-11': {
      baseShieldHp: 10,
      shieldHpPerStack: 1,
      baseCooldown: 10,
      cdReductionPerStack: 0.5,
    },
    '10-12': {
      baseDamage: 5,
      daggersPerStack: 1,
      baseInterval: 7,
      projectileSpeed: 550,
    },
    '10-13': {
      baseDamage: 3,
      dmgMultiplierPerStack: 0.10,
      distMultiplierPerStack: 0.10,
      cdReductionPerStack: 0.05,
      baseDistance: 320,
      baseCooldown: 2.5,
    },
  },
};
