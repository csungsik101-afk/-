import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseReady } from './firebase';
import { RankingRecord, HardcoreClearRecord } from '../types/game';

const PLAYER_ID_KEY = 'starlight_player_id';
const PLAYER_NICKNAME_KEY = 'starlight_player_nickname';
const COLLECTION_NAME = 'rankings';
const HARDCORE_COLLECTION = 'hardcore_clears';
const HARDCORE_STORAGE_KEY = 'starlight_hardcore_clears';

/**
 * 기기 고유 playerId를 가져오거나 없으면 생성
 */
export function getOrCreatePlayerId(): string {
  try {
    let id = localStorage.getItem(PLAYER_ID_KEY);
    if (!id) {
      const rand = Math.random().toString(36).substring(2, 8);
      id = `hero_${Date.now().toString(36)}_${rand}`;
      localStorage.setItem(PLAYER_ID_KEY, id);
    }
    return id;
  } catch {
    return `hero_${Date.now()}`;
  }
}

/**
 * 저장된 닉네임 가져오기
 */
export function getStoredNickname(): string {
  try {
    const saved = localStorage.getItem(PLAYER_NICKNAME_KEY);
    if (saved && saved.trim().length > 0) return saved.trim();
    const pid = getOrCreatePlayerId();
    const defaultName = `용사_${pid.slice(-4)}`;
    return defaultName;
  } catch {
    return '별빛수호자';
  }
}

/**
 * 닉네임 저장
 */
export function saveStoredNickname(nickname: string): void {
  try {
    if (nickname && nickname.trim()) {
      localStorage.setItem(PLAYER_NICKNAME_KEY, nickname.trim());
    }
  } catch (err) {
    console.warn('닉네임 로컬 캐시 실패:', err);
  }
}

/**
 * 특정 플레이어의 기존 최고 기록 조회
 */
export async function getPlayerBestRecord(playerId: string): Promise<RankingRecord | null> {
  if (!isFirebaseReady || !db) return null;
  try {
    const docRef = doc(db, COLLECTION_NAME, playerId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as RankingRecord;
    }
    return null;
  } catch (err) {
    console.warn('플레이어 기록 조회 실패:', err);
    return null;
  }
}

/**
 * 실시간 Top 10 랭킹 구독 (onSnapshot)
 */
export function subscribeToTop10Rankings(
  callback: (rankings: RankingRecord[], error?: string) => void
): Unsubscribe {
  if (!isFirebaseReady || !db) {
    callback([]);
    return () => {};
  }

  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('clearTime', 'asc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const records: RankingRecord[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as RankingRecord;
          records.push({
            ...data,
            id: d.id,
          });
        });
        callback(records);
      },
      (error) => {
        console.warn('실시간 랭킹 구독 에러:', error);
        callback([], error.message);
      }
    );

    return unsubscribe;
  } catch (err: any) {
    console.warn('랭킹 리스너 초기화 실패:', err);
    callback([], err?.message || '구독 실패');
    return () => {};
  }
}

/**
 * 1회성 Top 10 랭킹 조회
 */
export async function fetchTop10Rankings(): Promise<RankingRecord[]> {
  if (!isFirebaseReady || !db) return [];
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('clearTime', 'asc'),
      limit(10)
    );
    const snap = await getDocs(q);
    const records: RankingRecord[] = [];
    snap.forEach((d) => {
      records.push({
        ...(d.data() as RankingRecord),
        id: d.id,
      });
    });
    return records;
  } catch (err) {
    console.warn('랭킹 목록 가져오기 실패:', err);
    return [];
  }
}

export interface SaveRecordResult {
  success: boolean;
  isNewBest: boolean;
  previousBest?: number;
  newTime: number;
  nickname: string;
  error?: string;
}

/**
 * 별빛 보스 클리어 타임 기록 제출
 * - 새로운 닉네임을 저장 및 반영
 * - 이전 기록보다 빠를 때는 클리어 타임도 갱신, 아니면 기존 최고 기록을 유지하되 닉네임은 업데이트
 */
export async function submitStarlightClearRecord(
  nickname: string,
  clearTime: number,
  playerClass: string
): Promise<SaveRecordResult> {
  const roundedTime = Math.round(clearTime * 100) / 100; // 소수점 둘째 자리까지
  const cleanNickname = (nickname || getStoredNickname()).trim().substring(0, 20);
  const playerId = getOrCreatePlayerId();

  saveStoredNickname(cleanNickname);

  if (!isFirebaseReady || !db) {
    return {
      success: false,
      isNewBest: true,
      newTime: roundedTime,
      nickname: cleanNickname,
      error: 'Firebase 연결이 활성화되지 않았습니다. 인터넷 상태를 확인해 주세요.',
    };
  }

  try {
    const docRef = doc(db, COLLECTION_NAME, playerId);
    const currentSnap = await getDoc(docRef);

    if (currentSnap.exists()) {
      const currentData = currentSnap.data() as RankingRecord;
      const prevBest = currentData.clearTime;

      // 새 기록이 더 빠른 경우 (시간이 더 적게 걸린 경우)에만 clearTime 업데이트,
      // 그 외에도 저장할 닉네임은 최신 닉네임으로 확실히 갱신!
      if (roundedTime < prevBest) {
        await setDoc(docRef, {
          ...currentData,
          playerId,
          nickname: cleanNickname,
          clearTime: roundedTime,
          playerClass: playerClass || currentData.playerClass,
          updatedAt: new Date().toISOString(),
        });
        return {
          success: true,
          isNewBest: true,
          previousBest: prevBest,
          newTime: roundedTime,
          nickname: cleanNickname,
        };
      } else {
        // 기존 최고 기록 유지하되, 닉네임은 최신 닉네임으로 업데이트
        await setDoc(docRef, {
          ...currentData,
          playerId,
          nickname: cleanNickname,
          clearTime: prevBest,
          playerClass: playerClass || currentData.playerClass,
          updatedAt: new Date().toISOString(),
        });
        return {
          success: true,
          isNewBest: false,
          previousBest: prevBest,
          newTime: roundedTime,
          nickname: cleanNickname,
        };
      }
    } else {
      // 첫 기록 등록
      await setDoc(docRef, {
        playerId,
        nickname: cleanNickname,
        clearTime: roundedTime,
        playerClass,
        updatedAt: new Date().toISOString(),
      });
      return {
        success: true,
        isNewBest: true,
        newTime: roundedTime,
        nickname: cleanNickname,
      };
    }
  } catch (err: any) {
    console.error('글로벌 랭킹 등록 실패:', err);
    return {
      success: false,
      isNewBest: false,
      newTime: roundedTime,
      nickname: cleanNickname,
      error: err?.message || '기록 등록에 실패했습니다.',
    };
  }
}

/**
 * 등록할 닉네임 저장 시 로컬 스토리지에 저장하고,
 * 이미 등록된 랭킹 기록이 있으면 Firestore의 닉네임도 즉시 갱신
 */
export async function updateStoredAndRemoteNickname(
  newNickname: string
): Promise<{ success: boolean; hasRemoteRecord: boolean; nickname: string; error?: string }> {
  const cleanNickname = newNickname.trim().substring(0, 20);
  if (!cleanNickname) {
    return { success: false, hasRemoteRecord: false, nickname: '', error: '닉네임을 입력해 주세요.' };
  }

  saveStoredNickname(cleanNickname);

  if (!isFirebaseReady || !db) {
    return { success: true, hasRemoteRecord: false, nickname: cleanNickname };
  }

  try {
    const playerId = getOrCreatePlayerId();
    let hasRemote = false;

    // 1. 랭킹 데이터 닉네임 동기화
    const rankDocRef = doc(db, COLLECTION_NAME, playerId);
    const rankSnap = await getDoc(rankDocRef);
    if (rankSnap.exists()) {
      hasRemote = true;
      const currentData = rankSnap.data() as RankingRecord;
      await setDoc(rankDocRef, {
        ...currentData,
        playerId,
        nickname: cleanNickname,
        updatedAt: new Date().toISOString(),
      });
    }

    // 2. 하드코어 클리어 명단 닉네임 동기화
    const hcDocRef = doc(db, HARDCORE_COLLECTION, playerId);
    const hcSnap = await getDoc(hcDocRef);
    if (hcSnap.exists()) {
      hasRemote = true;
      const hcData = hcSnap.data() as HardcoreClearRecord;
      await setDoc(hcDocRef, {
        ...hcData,
        playerId,
        nickname: cleanNickname,
      });
    }

    return { success: true, hasRemoteRecord: hasRemote, nickname: cleanNickname };
  } catch (err: any) {
    console.warn('Firestore 닉네임 동기화 실패:', err);
    return { success: true, hasRemoteRecord: false, nickname: cleanNickname, error: err?.message };
  }
}

/**
 * 특정 랭킹 기록 단건 삭제
 */
export async function deleteRankingRecord(recordIdOrPlayerId: string): Promise<{ success: boolean; error?: string }> {
  if (!isFirebaseReady || !db) {
    return { success: false, error: 'Firebase 연결이 활성화되지 않았습니다.' };
  }
  try {
    const docRef = doc(db, COLLECTION_NAME, recordIdOrPlayerId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (err: any) {
    console.error('랭킹 기록 삭제 실패:', err);
    return { success: false, error: err?.message || '삭제 중 오류가 발생했습니다.' };
  }
}

/**
 * 전체 랭킹 초기화 (모든 랭킹 데이터 일괄 삭제)
 */
export async function resetAllRankings(): Promise<{ success: boolean; deletedCount: number; error?: string }> {
  if (!isFirebaseReady || !db) {
    return { success: false, deletedCount: 0, error: 'Firebase 연결이 활성화되지 않았습니다.' };
  }
  try {
    const snap = await getDocs(collection(db, COLLECTION_NAME));
    const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);
    return { success: true, deletedCount: snap.docs.length };
  } catch (err: any) {
    console.error('전체 랭킹 초기화 실패:', err);
    return { success: false, deletedCount: 0, error: err?.message || '초기화 중 오류가 발생했습니다.' };
  }
}

/* =========================================================================
 * HARDCORE CLEAR LIST SERVICES (하드코어 클리어 명단)
 * ========================================================================= */

/**
 * 하드코어 모드 클리어 기록 제출
 * - "만약 랭킹에 있으면 그 이름으로 하고":
 *   플레이어의 랭킹 기록이 존재하면 랭킹의 닉네임을 최우선 채택하여 일관성 유지
 */
export async function submitHardcoreClearRecord(
  nickname: string,
  clearTime: number,
  playerClass: string
): Promise<SaveRecordResult> {
  const roundedTime = Math.max(0.1, Math.round(clearTime * 100) / 100);
  const playerId = getOrCreatePlayerId();

  let resolvedNickname = (nickname || getStoredNickname()).trim().substring(0, 20);
  let hasRankingRecord = false;

  // 1. 만약 랭킹에 있으면 그 이름으로 적용
  if (isFirebaseReady && db) {
    try {
      const rankDocRef = doc(db, COLLECTION_NAME, playerId);
      const rankSnap = await getDoc(rankDocRef);
      if (rankSnap.exists()) {
        const rankData = rankSnap.data() as RankingRecord;
        if (rankData.nickname && rankData.nickname.trim().length > 0) {
          resolvedNickname = rankData.nickname.trim();
          hasRankingRecord = true;
        }
      }
    } catch (err) {
      console.warn('하드코어 명단 랭킹 닉네임 조회 실패 (폴백 사용):', err);
    }
  }

  saveStoredNickname(resolvedNickname);

  // 로컬 스토리지 캐시 업데이트
  try {
    const cached = JSON.parse(localStorage.getItem(HARDCORE_STORAGE_KEY) || '[]');
    const existingIdx = cached.findIndex((c: any) => c.playerId === playerId);
    const item: HardcoreClearRecord = {
      id: playerId,
      playerId,
      nickname: resolvedNickname,
      clearTime: roundedTime,
      playerClass,
      clearedAt: new Date().toISOString(),
      hasRankingRecord,
    };
    if (existingIdx >= 0) {
      if (roundedTime < cached[existingIdx].clearTime) {
        cached[existingIdx] = item;
      } else {
        cached[existingIdx].nickname = resolvedNickname;
      }
    } else {
      cached.push(item);
    }
    localStorage.setItem(HARDCORE_STORAGE_KEY, JSON.stringify(cached));
  } catch (e) {
    console.warn('하드코어 로컬 캐시 실패:', e);
  }

  if (!isFirebaseReady || !db) {
    return {
      success: true,
      isNewBest: true,
      newTime: roundedTime,
      nickname: resolvedNickname,
    };
  }

  try {
    const docRef = doc(db, HARDCORE_COLLECTION, playerId);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      const currentData = snap.data() as HardcoreClearRecord;
      const prevBest = currentData.clearTime;
      const isNewBest = roundedTime < prevBest;

      await setDoc(docRef, {
        playerId,
        nickname: resolvedNickname,
        clearTime: isNewBest ? roundedTime : prevBest,
        playerClass: playerClass || currentData.playerClass,
        clearedAt: isNewBest ? new Date().toISOString() : (currentData.clearedAt || new Date().toISOString()),
        hasRankingRecord,
      });

      return {
        success: true,
        isNewBest,
        previousBest: prevBest,
        newTime: roundedTime,
        nickname: resolvedNickname,
      };
    } else {
      await setDoc(docRef, {
        playerId,
        nickname: resolvedNickname,
        clearTime: roundedTime,
        playerClass,
        clearedAt: new Date().toISOString(),
        hasRankingRecord,
      });

      return {
        success: true,
        isNewBest: true,
        newTime: roundedTime,
        nickname: resolvedNickname,
      };
    }
  } catch (err: any) {
    console.error('하드코어 클리어 기록 등록 실패:', err);
    return {
      success: false,
      isNewBest: false,
      newTime: roundedTime,
      nickname: resolvedNickname,
      error: err?.message || '하드코어 기록 등록에 실패했습니다.',
    };
  }
}

/**
 * 실시간 하드코어 클리어 명단 구독
 */
export function subscribeToHardcoreClears(
  callback: (records: HardcoreClearRecord[], error?: string) => void
): Unsubscribe {
  if (!isFirebaseReady || !db) {
    try {
      const cached = JSON.parse(localStorage.getItem(HARDCORE_STORAGE_KEY) || '[]');
      callback(cached);
    } catch {
      callback([]);
    }
    return () => {};
  }

  try {
    const q = query(
      collection(db, HARDCORE_COLLECTION),
      orderBy('clearTime', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const records: HardcoreClearRecord[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as HardcoreClearRecord;
          records.push({
            ...data,
            id: d.id,
          });
        });
        try {
          localStorage.setItem(HARDCORE_STORAGE_KEY, JSON.stringify(records));
        } catch {}
        callback(records);
      },
      (error) => {
        console.warn('하드코어 명단 구독 에러:', error);
        try {
          const cached = JSON.parse(localStorage.getItem(HARDCORE_STORAGE_KEY) || '[]');
          callback(cached, error.message);
        } catch {
          callback([], error.message);
        }
      }
    );

    return unsubscribe;
  } catch (err: any) {
    console.warn('하드코어 리스너 초기화 실패:', err);
    callback([], err?.message || '구독 실패');
    return () => {};
  }
}

/**
 * 1회성 하드코어 클리어 명단 조회
 */
export async function fetchHardcoreClears(): Promise<HardcoreClearRecord[]> {
  if (!isFirebaseReady || !db) {
    try {
      return JSON.parse(localStorage.getItem(HARDCORE_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }
  try {
    const q = query(
      collection(db, HARDCORE_COLLECTION),
      orderBy('clearTime', 'asc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const records: HardcoreClearRecord[] = [];
    snap.forEach((d) => {
      records.push({
        ...(d.data() as HardcoreClearRecord),
        id: d.id,
      });
    });
    try {
      localStorage.setItem(HARDCORE_STORAGE_KEY, JSON.stringify(records));
    } catch {}
    return records;
  } catch (err) {
    console.warn('하드코어 명단 가져오기 실패:', err);
    try {
      return JSON.parse(localStorage.getItem(HARDCORE_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }
}

/**
 * 하드코어 클리어 단건 삭제 (관리자용)
 */
export async function deleteHardcoreClearRecord(recordIdOrPlayerId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // 로컬 스토리지 삭제
    const cached = JSON.parse(localStorage.getItem(HARDCORE_STORAGE_KEY) || '[]');
    const nextCached = cached.filter((c: any) => c.playerId !== recordIdOrPlayerId && c.id !== recordIdOrPlayerId);
    localStorage.setItem(HARDCORE_STORAGE_KEY, JSON.stringify(nextCached));
  } catch {}

  if (!isFirebaseReady || !db) {
    return { success: true };
  }
  try {
    const docRef = doc(db, HARDCORE_COLLECTION, recordIdOrPlayerId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (err: any) {
    console.error('하드코어 기록 삭제 실패:', err);
    return { success: false, error: err?.message || '삭제 중 오류가 발생했습니다.' };
  }
}

/**
 * 하드코어 명단 전체 초기화 (관리자용)
 */
export async function resetAllHardcoreClears(): Promise<{ success: boolean; deletedCount: number; error?: string }> {
  try {
    localStorage.removeItem(HARDCORE_STORAGE_KEY);
  } catch {}

  if (!isFirebaseReady || !db) {
    return { success: true, deletedCount: 0 };
  }
  try {
    const snap = await getDocs(collection(db, HARDCORE_COLLECTION));
    const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);
    return { success: true, deletedCount: snap.docs.length };
  } catch (err: any) {
    console.error('하드코어 명단 초기화 실패:', err);
    return { success: false, deletedCount: 0, error: err?.message || '초기화 중 오류가 발생했습니다.' };
  }
}


