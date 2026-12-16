import { useEffect, useState } from 'react';

export type ModalPresencePhase = 'enter-from' | 'entered' | 'exiting';

/**
 * 统一管理弹窗的显隐生命周期：
 * - 初次开启以 'enter-from' 首帧挂载，经双 requestAnimationFrame 切至 'entered'，保障 glass blur(50px) 从首帧渲染
 * - 关闭时立即进入 'exiting'，维持当前数据并播放对称退场动效，待 exitMs 结束后卸载 DOM
 * - 支持打断回拉：若弹窗仍在 'exiting' 中途重新开启，直接切回 'entered' 从实时位置平滑复位
 */
export function useAnimatedPresence<T>(
  value: T | null,
  presenceKey: string | null,
  exitMs = 220
): {
  renderedValue: T | null;
  phase: ModalPresencePhase;
} {
  const [cachedValue, setCachedValue] = useState<T | null>(value);
  const [prevOpenKey, setPrevOpenKey] = useState<string | null>(
    value !== null ? presenceKey : null
  );
  const [phase, setPhase] = useState<ModalPresencePhase>('enter-from');

  const isOpen = value !== null;

  if (isOpen) {
    if (phase === 'exiting' && prevOpenKey === presenceKey) {
      if (cachedValue !== value) {
        setCachedValue(value);
      }
      setPhase('entered');
    } else if (prevOpenKey !== presenceKey) {
      setCachedValue(value);
      setPrevOpenKey(presenceKey);
      setPhase('enter-from');
    }
  } else if (cachedValue !== null && phase !== 'exiting') {
    setPhase('exiting');
  }

  useEffect(() => {
    if (isOpen) {
      if (phase !== 'enter-from') return;
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setPhase('entered');
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    if (cachedValue !== null) {
      const timer = window.setTimeout(() => {
        setCachedValue(null);
        setPrevOpenKey(null);
        setPhase('enter-from');
      }, exitMs);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, presenceKey, phase, cachedValue !== null, exitMs]);

  return {
    renderedValue: isOpen ? value : cachedValue,
    phase,
  };
}
