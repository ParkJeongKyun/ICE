import React, { useEffect, useLayoutEffect, useRef } from 'react';
import styled from 'styled-components';
import { COARSE } from '@/constants/touch';
import { buttonReset } from '@/components/common/Btn/buttonReset';

export interface ContextMenuItem {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

const Menu = styled.div`
  position: fixed;
  /* 떠 있는 메모창(1050)보다 위에 */
  z-index: 1060;
  min-width: 140px;
  padding: 5px;
  border: 1px solid var(--main-line-color);
  border-radius: 4px;
  outline: none;
  background-color: var(--main-bg-color);
  box-shadow: 0 2px 8px var(--ice-shadow-heavy);
  user-select: none;

  button {
    ${buttonReset}
    display: block;
    box-sizing: border-box;
    width: 100%;
    padding: 4px 10px;
    border-radius: 3px;
    color: var(--main-color);
    font-size: 0.75rem;
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
  }
  button:hover:enabled,
  button:focus {
    outline: none;
    color: var(--ice-main-color);
    background: var(--main-hover-color);
  }
  button:disabled {
    color: var(--main-disabled-color);
    cursor: default;
  }
  @media ${COARSE} {
    button {
      padding: 9px 12px;
    }
  }
`;

/**
 * 누른 자리에 뜨는 메뉴 (탭, 헥스 뷰어): 화면 밖으로 나가지 않게 놓고, 방향키로 고름
 * Esc, 바깥 누름, 굴림, 창 크기 변경에 닫히고, Esc나 고른 뒤의 초점은 열기 전의 자리로
 */
const ContextMenu: React.FC<{
  x: number;
  y: number;
  label: string;
  items: ContextMenuItem[];
  onClose: () => void;
}> = ({ x, y, label, items, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  // 메뉴를 열기 전에 초점이 있던 곳
  const before = useRef<HTMLElement | null>(null);

  // 화면 밖으로 나가지 않게 놓고, 키보드로 고를 수 있게 초점을 옮김
  useLayoutEffect(() => {
    const menu = ref.current!;
    before.current ??= document.activeElement as HTMLElement | null;
    const { width, height } = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(0, Math.min(x, window.innerWidth - width - 4))}px`;
    menu.style.top = `${Math.max(0, Math.min(y, window.innerHeight - height - 4))}px`;
    menu.focus();
  }, [x, y]);

  // 굴리거나 창이 바뀌면 메뉴가 가리키던 자리가 달라지므로 닫음
  useEffect(() => {
    // 초점을 옮기지 않는 누름(스크롤 막대 등)에도 닫음. 이 메뉴를 여닫는 단추(data-menu-toggle)는 스스로 처리
    const press = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (
        !ref.current?.contains(target) &&
        !target?.closest('[data-menu-toggle]')
      )
        onClose();
    };
    document.addEventListener('pointerdown', press, true);
    document.addEventListener('wheel', onClose, { passive: true });
    window.addEventListener('resize', onClose);
    window.addEventListener('blur', onClose);
    return () => {
      document.removeEventListener('pointerdown', press, true);
      document.removeEventListener('wheel', onClose);
      window.removeEventListener('resize', onClose);
      window.removeEventListener('blur', onClose);
    };
  }, [onClose]);

  // 뗄 때(effect 정리) 되돌리면 개발 모드에서는 뜨자마자 초점을 잃어 닫힘
  const back = () => {
    if (before.current?.isConnected) before.current.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      back();
      return;
    }
    const buttons = [
      ...ref.current!.querySelectorAll<HTMLElement>('button:enabled'),
    ];
    const at = buttons.indexOf(document.activeElement as HTMLElement);
    const next = {
      ArrowDown: at + 1,
      ArrowUp: at < 0 ? -1 : at - 1,
      Home: 0,
      End: -1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    buttons.at(next % buttons.length)?.focus();
  };

  return (
    <Menu
      ref={ref}
      role="menu"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      // 누르는 동안 초점이 빠져 메뉴가 먼저 닫히지 않게 (Safari는 단추에 초점을 주지 않음)
      onMouseDown={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) onClose();
      }}
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          tabIndex={-1}
          disabled={item.disabled}
          onClick={() => {
            onClose();
            back();
            item.onSelect();
          }}
        >
          {item.label}
        </button>
      ))}
    </Menu>
  );
};

export default ContextMenu;
