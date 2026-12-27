import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  useFloating,
  autoUpdate,
  offset,
  flip,
  shift,
  useHover,
  useFocus,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
  useTransitionStatus,
} from '@floating-ui/react';

interface TooltipProps {
  text: string;
  children: React.ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  disabled?: boolean;
}

const Tooltip: React.FC<TooltipProps> = ({
  text,
  children,
  placement = 'bottom',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const hasText = Boolean(text && text.trim() !== '');

  // 안에 누를 것이 있으면 그것만 초점을 받고 (Tab을 두 번 누르지 않게), 글뿐이면 이 칸이 받아 설명을 보임
  const box = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const inside = el.querySelector('button, a, input, select, [tabindex]');
    if (inside || !hasText) el.removeAttribute('tabindex');
    else el.tabIndex = 0;
    el.style.cursor = inside ? '' : hasText ? 'help' : '';
  });

  // Floating UI 설정
  const { refs, floatingStyles, context } = useFloating({
    open: isOpen && !disabled,
    onOpenChange: (next) => {
      if (!disabled) setIsOpen(next);
    }, // 단순히 상태만 변경
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [offset(2), flip(), shift({ padding: 8 })],
  });

  const { setReference } = refs;
  const setBox = useCallback(
    (el: HTMLDivElement | null) => {
      box.current = el;
      setReference(el);
    },
    [setReference]
  );

  // 상호작용 정의 (기기 구분 없음)
  const hover = useHover(context, {
    move: false,
    delay: { open: 200 },
  });

  const focus = useFocus(context);

  // Esc는 말풍선만 닫고 끝나지 않게 (그 아래의 창도 한 번에 닫히게)
  const dismiss = useDismiss(context, { bubbles: { escapeKey: true } });
  const role = useRole(context, { role: 'tooltip' });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    dismiss,
    role,
  ]);

  // 애니메이션 효과
  const { isMounted, status } = useTransitionStatus(context, { duration: 150 });
  const opacity = status === 'open' ? 1 : 0;

  return (
    <>
      <div
        ref={setBox}
        {...getReferenceProps()}
        style={{ display: 'inline-block' }}
      >
        {children}
      </div>

      {hasText && isMounted && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={{
              ...floatingStyles,
              backgroundColor: 'var(--main-bg-color)',
              color: 'var(--main-color)',
              border: '1px solid var(--main-line-color)',
              padding: '4px 8px',
              borderRadius: '3px',
              fontSize: '0.7rem',
              maxWidth: '300px',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              zIndex: 1202,
              pointerEvents: 'none',
              boxShadow: '0 1px 4px var(--ice-shadow-light)',
              opacity: opacity,
              transition: 'opacity 0.15s ease',
              willChange: 'transform',
            }}
            {...getFloatingProps()}
          >
            {text}
          </div>
        </FloatingPortal>
      )}
    </>
  );
};

export default Tooltip;
