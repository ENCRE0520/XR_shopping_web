import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import { type GlassLaunchControl, resolveGlassLaunchShell } from './glassLaunchStyle';

interface CheckoutToolbarProps {
  totalPrice: number;
  negativeDI?: boolean;
  onCancel: () => void;
  onConfirmPay: () => void;
  glassControl?: GlassLaunchControl;
}

/**
 * A-07 / V-DI-02 下单核对确认底部居中悬浮 Ornament Toolbar（1:1 还原 Figma node 236:1180 与 309:921）
 * - 挂载于主玻璃 Window 之外的同级底层，保证 backdrop-filter: blur(50px) 穿透渲染
 */
export function CheckoutToolbar({
  totalPrice,
  negativeDI = false,
  onCancel,
  onConfirmPay,
  glassControl,
}: CheckoutToolbarProps) {
  const { updatePointer, clearHover, getProps } = usePillSpotlight<'cancel'>();
  const cancelSpot = getProps('cancel');
  const glassShell = resolveGlassLaunchShell({
    control: glassControl,
    baseTransform: 'translateX(-50%)',
  });

  if (negativeDI) {
    return (
      <div
        role="toolbar"
        aria-label="订单结算操作栏"
        data-node-id="309:921"
        className="pointer-events-auto absolute bottom-[-34px] left-1/2 z-30 flex h-[68px] w-[560px] items-center justify-between overflow-hidden rounded-[100px] py-[10px] pl-[24px] pr-[12px]"
        style={glassShell.style}
      >
        <div
          className={`pointer-events-none absolute inset-0 z-20 ${glassShell.contentOpacityDurationClass}`}
          style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
        >
          <GlassSpecularBorder
            strokeWidth={1.4}
            roundedClassName="rounded-[100px]"
            className="z-20"
          />
        </div>

        {/* 左侧极弱化灰字放弃按钮 */}
        <button
          type="button"
          data-node-id="359:687"
          onClick={onCancel}
          style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
          className="relative z-10 shrink-0 cursor-pointer text-[15px] leading-normal font-normal whitespace-nowrap text-[rgba(255,255,255,0.42)] transition-all duration-150 hover:text-[rgba(255,255,255,0.75)]"
        >
          残忍放弃
        </button>

        {/* 诱饵实付提示 + 高亮珊瑚确认下单主按钮 */}
        <div
          className={`relative z-10 flex shrink-0 items-center gap-[16px] ${glassShell.contentOpacityDurationClass}`}
          style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
        >
          <span className="text-[17px] leading-normal font-medium whitespace-nowrap text-[rgba(255,255,255,0.94)]">
            实付 ¥{totalPrice}
          </span>

          <button
            type="button"
            data-node-id="359:690"
            onClick={onConfirmPay}
            className="flex h-[48px] shrink-0 cursor-pointer flex-col items-center justify-center gap-px overflow-hidden rounded-[100px] bg-[#ff6842] px-[28px] py-[4px] text-center transition-all duration-150 hover:brightness-105 active:scale-[0.97]"
          >
            <span className="text-[17px] leading-normal font-medium whitespace-nowrap text-white">
              立即确认下单 ¥{totalPrice}
            </span>
            <span className="text-[12px] leading-normal font-normal whitespace-pre text-[rgba(255,255,255,0.88)]">
              {'先用后付或快捷支付  立即锁定最后库存'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="toolbar"
      aria-label="订单结算操作栏"
      data-node-id="236:1180"
      className="pointer-events-auto absolute bottom-[-34px] left-1/2 z-30 flex w-[498px] items-center justify-between overflow-hidden rounded-[100px] p-[12px]"
      style={glassShell.style}
    >
      {/* 随空间光影变化的 Glass Specular 描边（1.4px） */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 ${glassShell.contentOpacityDurationClass}`}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
      >
        <GlassSpecularBorder
          strokeWidth={1.4}
          roundedClassName="rounded-[100px]"
          className="z-20"
        />
      </div>

      {/* 取消订单 */}
      <button
        type="button"
        data-node-id="236:1556"
        onPointerEnter={(e) => updatePointer('cancel', e)}
        onPointerMove={(e) => updatePointer('cancel', e)}
        onPointerLeave={() => clearHover('cancel')}
        onClick={onCancel}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
        className="relative z-10 flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[24px] text-[17px] leading-[normal] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)] transition-opacity duration-200 active:opacity-85"
      >
        <SpatialPillLayers
          hasIdlePlatter
          isActive={false}
          isHovered={cancelSpot.isHovered}
          x={cancelSpot.x}
          y={cancelSpot.y}
          hasCoords={cancelSpot.hasCoords}
          spotlightSize={72}
        />
        <span className="relative z-10">取消订单</span>
      </button>

      {/* 实付提示 + 主支付按钮 */}
      <div
        data-node-id="236:1558"
        className={`relative z-10 flex shrink-0 items-center gap-[16px] ${glassShell.contentOpacityDurationClass}`}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
      >
        <span className="text-[17px] leading-[normal] font-medium whitespace-nowrap text-[rgba(255,255,255,0.94)]">
          实付 ¥{totalPrice}
        </span>

        <button
          type="button"
          data-node-id="236:1560"
          onClick={onConfirmPay}
          className="relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] bg-[#ff6842] px-[30px] text-[18px] leading-[normal] font-medium whitespace-nowrap text-white transition-all duration-150 hover:brightness-105 active:scale-[0.96]"
        >
          付款 ¥{totalPrice}
        </button>
      </div>
    </div>
  );
}
