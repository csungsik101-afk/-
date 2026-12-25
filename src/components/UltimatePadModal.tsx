import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, RotateCcw, Check, HelpCircle, Info, Lock } from 'lucide-react';
import { UltimateType, ULTIMATE_DEFINITIONS, getUltimateBySum } from '../types/ultimate';
import { sound } from '../utils/sound';

interface UltimatePadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUltimate: UltimateType | null;
  
  onEquipUltimate: (type: UltimateType, path: number[]) => void;
  canClose?: boolean;
}

// 3x3 Grid coordinates: 1 is top-left, 9 is bottom-right
const NUM_COORDS: Record<number, { r: number; c: number }> = {
  1: { r: 0, c: 0 }, 2: { r: 0, c: 1 }, 3: { r: 0, c: 2 },
  4: { r: 1, c: 0 }, 5: { r: 1, c: 1 }, 6: { r: 1, c: 2 },
  7: { r: 2, c: 0 }, 8: { r: 2, c: 1 }, 9: { r: 2, c: 2 },
};

function isAdjacent(a: number, b: number): boolean {
  const ca = NUM_COORDS[a];
  const cb = NUM_COORDS[b];
  if (!ca || !cb) return false;
  const dr = Math.abs(ca.r - cb.r);
  const dc = Math.abs(ca.c - cb.c);
  return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
}



export const UltimatePadModal: React.FC<UltimatePadModalProps> = ({
  isOpen,
  onClose,
  currentUltimate,
    onEquipUltimate,
  canClose = true,
}) => {
  const [selectedPath, setSelectedPath] = useState<number[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragPointer, setDragPointer] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedPathRef = useRef<number[]>([]);
  selectedPathRef.current = selectedPath;

  const handleReset = useCallback(() => {
    setSelectedPath([]);
    setDragPointer(null);
    setIsDragging(false);
  }, []);

  // 창이 새로 열릴 때마다 이전 드래그 경로와 선을 완전히 리셋!
  useEffect(() => {
    if (isOpen) {
      setSelectedPath([]);
      setDragPointer(null);
      setIsDragging(false);
    }
  }, [isOpen]);

  const currentSum = selectedPath.reduce((acc, cur) => acc + cur, 0);
  const resolvedType = selectedPath.length === 5 ? getUltimateBySum(currentSum) : null;

  // Find which number is under coordinate (x, y) relative to container viewport
  const getNumberAtCoord = useCallback((clientX: number, clientY: number): number | null => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    if (
      clientX < rect.left - 20 ||
      clientX > rect.right + 20 ||
      clientY < rect.top - 20 ||
      clientY > rect.bottom + 20
    ) {
      return null;
    }

    const cellW = rect.width / 3;
    const cellH = rect.height / 3;

    // Check each cell center, radius threshold
    for (let num = 1; num <= 9; num++) {
      const coord = NUM_COORDS[num];
      const centerX = rect.left + (coord.c + 0.5) * cellW;
      const centerY = rect.top + (coord.r + 0.5) * cellH;
      const dist = Math.hypot(clientX - centerX, clientY - centerY);
      // Tolerance radius: half of cell size
      if (dist <= Math.min(cellW, cellH) * 0.52) {
        return num;
      }
    }

    return null;
  }, []);

  // Update pointer position relative to container for dynamic drawing line to finger/cursor
  const updateDragPointer = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setDragPointer({
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
  }, []);

  // Add number to drag path if valid
  const tryAddNumberToPath = useCallback((num: number) => {
    const cur = selectedPathRef.current;
    if (cur.length >= 5) return;

    if (cur.length === 0) {
      sound.playHit?.();
      setSelectedPath([num]);
    } else {
      const last = cur[cur.length - 1];
      if (last === num) return;
      if (!cur.includes(num) && isAdjacent(last, num)) {
        sound.playHit?.();
        setSelectedPath([...cur, num]);
      }
    }
  }, []);

  // Touch and Mouse Drag handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setSelectedPath([]); // start fresh drag
    const num = getNumberAtCoord(e.clientX, e.clientY);
    if (num) {
      tryAddNumberToPath(num);
    }
    updateDragPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    updateDragPointer(e.clientX, e.clientY);
    const num = getNumberAtCoord(e.clientX, e.clientY);
    if (num) {
      tryAddNumberToPath(num);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (err) {}
    setIsDragging(false);
    setDragPointer(null);
  };

  const handleApply = () => {
    if (selectedPath.length === 5) {
      const finalType = getUltimateBySum(currentSum);
      sound.playLevelUp?.();
      onEquipUltimate(finalType, selectedPath);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-slate-900 border-2 border-amber-500/40 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden text-white"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-amber-500 to-purple-600 text-white shadow-lg shadow-amber-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base sm:text-lg tracking-tight bg-gradient-to-r from-amber-300 via-rose-300 to-purple-300 bg-clip-text text-transparent">
                  꿈뜨락 숫자 패드 궁극기
                </h3>
                <p className="text-xs text-slate-400">
                  {canClose ? '숫자 위를 마우스나 손가락으로 드래그하여 5개를 연결하세요' : '⚠️ 모드 시작: 한번 선택한 궁극기는 사망하기 전까지 고정됩니다!'}
                </p>
              </div>
            </div>
            {canClose && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Body */}
          <div className="p-4 sm:p-6 space-y-5 overflow-y-auto max-h-[75vh]">
            {/* Ultimate Sum Guide Banner */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-amber-400">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>꿈뜨락 궁극기 숫자 합계 조합표</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                인접한 숫자 5개를 드래그(또는 터치)하여 원하는 <strong>숫자 합계 구간</strong>을 완성하세요.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1 text-[11px] text-center font-mono">
                <div className="p-2 rounded-lg bg-sky-950/40 border border-sky-500/40 text-sky-300">
                  <div className="font-black">15 ~ 19</div>
                  <div className="text-[10px] text-sky-400 font-sans">⚡ 일섬</div>
                </div>
                <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-500/40 text-amber-300">
                  <div className="font-black">20 ~ 24</div>
                  <div className="text-[10px] text-amber-400 font-sans">✨ 기적</div>
                </div>
                <div className="p-2 rounded-lg bg-red-950/40 border border-red-500/40 text-red-300">
                  <div className="font-black">25 ~ 29</div>
                  <div className="text-[10px] text-red-400 font-sans">💥 폭발 전염</div>
                </div>
                <div className="p-2 rounded-lg bg-purple-950/40 border border-purple-500/40 text-purple-300">
                  <div className="font-black">30 ~ 35</div>
                  <div className="text-[10px] text-purple-400 font-sans">👥 그림자 분신</div>
                </div>
              </div>
            </div>

            {/* 3x3 Keypad Container with Drag gesture support */}
            <div className="flex flex-col items-center justify-center">
              <div
                ref={containerRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ touchAction: 'none' }}
                className="relative w-64 h-64 sm:w-72 sm:h-72 p-3 bg-slate-950 rounded-2xl border-2 border-slate-800 shadow-inner grid grid-cols-3 grid-rows-3 gap-3 select-none cursor-crosshair"
              >
                {/* SVG connection lines overlay */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                  {/* Fixed lines between locked numbers */}
                  {selectedPath.map((num, i) => {
                    if (i === selectedPath.length - 1) return null;
                    const nextNum = selectedPath[i + 1];
                    const ca = NUM_COORDS[num];
                    const cb = NUM_COORDS[nextNum];
                    const x1 = (ca.c + 0.5) * (100 / 3);
                    const y1 = (ca.r + 0.5) * (100 / 3);
                    const x2 = (cb.c + 0.5) * (100 / 3);
                    const y2 = (cb.r + 0.5) * (100 / 3);
                    return (
                      <line
                        key={`${num}-${nextNum}`}
                        x1={`${x1}%`}
                        y1={`${y1}%`}
                        x2={`${x2}%`}
                        y2={`${y2}%`}
                        stroke="#F59E0B"
                        strokeWidth="6"
                        strokeLinecap="round"
                        className="animate-pulse"
                      />
                    );
                  })}

                  {/* Real-time dragging line from last connected node to current pointer position */}
                  {isDragging && selectedPath.length > 0 && selectedPath.length < 5 && dragPointer && (
                    (() => {
                      const lastNum = selectedPath[selectedPath.length - 1];
                      const ca = NUM_COORDS[lastNum];
                      const x1 = (ca.c + 0.5) * (containerRef.current ? containerRef.current.clientWidth / 3 : 80);
                      const y1 = (ca.r + 0.5) * (containerRef.current ? containerRef.current.clientHeight / 3 : 80);
                      return (
                        <line
                          x1={x1}
                          y1={y1}
                          x2={dragPointer.x}
                          y2={dragPointer.y}
                          stroke="#FBBF24"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray="4 4"
                          className="opacity-80"
                        />
                      );
                    })()
                  )}
                </svg>

                {/* 1 ~ 9 Buttons */}
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                  const isSelected = selectedPath.includes(num);
                  const orderIndex = selectedPath.indexOf(num);
                  const canConnect =
                    selectedPath.length === 0 ||
                    (selectedPath.length < 5 &&
                      !isSelected &&
                      isAdjacent(selectedPath[selectedPath.length - 1], num));

                  return (
                    <div
                      key={num}
                      onClick={() => {
                        // Allow click/tap as alternative to drag
                        tryAddNumberToPath(num);
                      }}
                      className={`relative z-20 rounded-xl font-mono font-black text-xl sm:text-2xl flex flex-col items-center justify-center transition-all shadow-md cursor-pointer select-none ${
                        isSelected
                          ? 'bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 scale-105 border-2 border-amber-300 shadow-amber-500/40 ring-2 ring-amber-400/50 pointer-events-none'
                          : canConnect
                          ? 'bg-slate-800/90 text-white border border-slate-700 hover:border-amber-400 active:scale-95'
                          : 'bg-slate-900/60 text-slate-600 border border-slate-800/50 opacity-40'
                      }`}
                    >
                      <span>{num}</span>
                      {isSelected && (
                        <span className="absolute top-1 right-1.5 text-[9px] font-sans font-bold bg-slate-950/80 text-amber-300 px-1 rounded-full">
                          {orderIndex + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Status and Controls */}
              <div className="mt-4 flex items-center justify-between w-full max-w-xs text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">경로:</span>
                  <div className="flex items-center gap-1 font-mono font-bold text-amber-400">
                    {selectedPath.length > 0 ? (
                      selectedPath.map((n, i) => (
                        <span key={i} className="flex items-center gap-0.5">
                          {n}
                          {i < selectedPath.length - 1 && <span className="text-slate-500">→</span>}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500 font-sans text-[11px]">패드를 누르고 드래그하세요</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>다시 긋기</span>
                </button>
              </div>
            </div>

            {/* Resolved Ultimate Preview Card */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs text-slate-400">선택된 숫자 ({selectedPath.length}/5)</span>
                <span className="text-xs font-mono font-bold text-slate-200">
                  합계: <strong className="text-base text-amber-400 font-black">{currentSum}</strong>
                </span>
              </div>

              {selectedPath.length === 5 && resolvedType ? (
                <div className="space-y-2.5 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-black font-mono shadow-sm"
                        style={{
                          backgroundColor: `${ULTIMATE_DEFINITIONS[resolvedType].color}25`,
                          color: ULTIMATE_DEFINITIONS[resolvedType].color,
                          border: `1px solid ${ULTIMATE_DEFINITIONS[resolvedType].color}50`,
                        }}
                      >
                        합계 {currentSum}
                      </span>
                      <h4 className="font-black text-sm text-white" style={{ color: ULTIMATE_DEFINITIONS[resolvedType].color }}>
                        {ULTIMATE_DEFINITIONS[resolvedType].name}
                      </h4>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400 font-mono">
                      쿨타임 {ULTIMATE_DEFINITIONS[resolvedType].cooldown}초
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                    {ULTIMATE_DEFINITIONS[resolvedType].description}
                  </p>
                </div>
              ) : (
                <div className="text-center py-3 text-xs text-slate-500">
                  {selectedPath.length === 0
                    ? '숫자 위를 누른 채 인접한 숫자로 5개를 연속 드래그하세요.'
                    : `숫자 ${5 - selectedPath.length}개를 더 드래그하여 이어주세요.`}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              현재 장착 궁극기:{' '}
              {currentUltimate ? (
                <strong className="text-amber-400">{ULTIMATE_DEFINITIONS[currentUltimate]?.name || currentUltimate}</strong>
              ) : (
                <span className="text-slate-500">미장착</span>
              )}
            </span>
            <div className="flex items-center gap-2">
              {canClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer transition-all"
                >
                  닫기
                </button>
              )}
              <button
                type="button"
                disabled={selectedPath.length !== 5}
                onClick={handleApply}
                className={`px-5 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-lg ${
                  selectedPath.length === 5
                    ? 'bg-gradient-to-r from-amber-500 to-purple-500 hover:from-amber-400 hover:to-purple-400 text-slate-950 shadow-amber-500/25 active:scale-95'
                    : 'bg-slate-800 text-slate-600 opacity-50 cursor-not-allowed'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>궁극기 확정 & 시작 (사망 전까지 고정)</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
