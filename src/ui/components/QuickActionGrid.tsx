import type { ReactNode } from 'react';
import {
  IconBolt,
  IconCalendar,
  IconClock,
  IconDieFace5,
  IconGiftcard,
  IconWalletBifold,
} from './SfIcons';

interface QuickActionItem {
  id: string;
  label: string;
  color: string;
  renderIcon: (className: string) => ReactNode;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'coupons',
    label: '领优惠',
    color: '#FF4245',
    renderIcon: (className) => <IconGiftcard className={className} />,
  },
  {
    id: 'events',
    label: '活动',
    color: '#6D7CFF',
    renderIcon: (className) => <IconDieFace5 className={className} />,
  },
  {
    id: 'flash-sale',
    label: '秒杀',
    color: '#30D158',
    renderIcon: (className) => <IconBolt className={className} />,
  },
  {
    id: 'subsidy',
    label: '补贴',
    color: '#B78A66',
    renderIcon: (className) => <IconWalletBifold className={className} />,
  },
  {
    id: 'check-in',
    label: '签到',
    color: '#0091FF',
    renderIcon: (className) => <IconCalendar className={className} />,
  },
  {
    id: 'history',
    label: '历史',
    color: '#FF9230',
    renderIcon: (className) => <IconClock className={className} />,
  },
];

interface QuickActionGridProps {
  onActionClick?: (id: string) => void;
}

/**
 * 2×3 快捷入口宫格模块（对应 Figma node 160:239，尺寸 256 × 362）
 * 各入口为页面跳转动作而非开关状态，点击后不保留选中底色，松手即恢复默认白底
 */
export function QuickActionGrid({ onActionClick }: QuickActionGridProps) {
  return (
    <div
      data-node-id="160:239"
      className="grid h-[362px] w-[256px] shrink-0 grid-cols-2 grid-rows-3 overflow-hidden bg-white"
    >
      {QUICK_ACTIONS.map((action) => (
        <button
          key={action.id}
          type="button"
          onClick={() => onActionClick?.(action.id)}
          className="group flex cursor-pointer flex-col items-center justify-center gap-[12px] overflow-hidden bg-white px-[16px] py-[12px] transition-colors duration-200 hover:bg-[#fafafa] active:bg-[#f3f3f4]"
        >
          <div
            className="flex size-[64px] shrink-0 items-center justify-center rounded-[32px] bg-[#f1f1f1] transition-transform duration-200 group-hover:scale-[1.04] group-active:scale-95"
            style={{ color: action.color }}
          >
            {action.renderIcon('size-[64px]')}
          </div>
          <span className="text-[15px] leading-[22px] font-normal whitespace-nowrap text-black">
            {action.label}
          </span>
        </button>
      ))}
    </div>
  );
}
