import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  offset,
  shift,
  size,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useListNavigation,
  useRole,
  useTypeahead,
} from '@floating-ui/react';
import Tooltip from '../Tooltip/Tooltip';
import {
  SelectButton,
  SelectDropdown,
  SelectOption,
  type SelectVariant,
} from './Select.styles';

interface SelectProps<T extends string> {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  /** 화면 읽기 프로그램이 읽는 이름 */
  label: string;
  tooltip?: string;
  variant?: SelectVariant;
}

/** 목록에서 하나 고르기 (모든 곳에서 같은 모양: 브라우저 기본 목록은 쓰지 않음) */
function Select<T extends string>({
  value,
  options,
  onChange,
  label,
  tooltip,
  variant = 'field',
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const selected = options.findIndex((o) => o.value === value);
  const items = useRef<(HTMLElement | null)[]>([]);
  const labels = useRef<string[]>([]);
  labels.current = options.map((o) => o.label);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    strategy: 'fixed',
    placement: variant === 'bar' ? 'top-end' : 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(4),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      size({
        padding: 8,
        apply: ({ availableHeight, rects, elements }) => {
          Object.assign(elements.floating.style, {
            maxHeight: `${Math.max(80, availableHeight)}px`,
            minWidth: `${rects.reference.width}px`,
          });
        },
      }),
    ],
  });

  const choose = (index: number) => {
    setOpen(false);
    if (options[index].value !== value) onChange(options[index].value);
  };
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions(
    [
      useClick(context, { event: 'mousedown' }),
      // Esc는 아래에서: 담은 창(설정)까지 함께 닫히지 않게
      useDismiss(context, { escapeKey: false }),
      useRole(context, { role: 'select' }),
      useListNavigation(context, {
        listRef: items,
        activeIndex: active,
        selectedIndex: selected < 0 ? null : selected,
        onNavigate: setActive,
        loop: true,
      }),
      useTypeahead(context, {
        listRef: labels,
        activeIndex: active,
        selectedIndex: selected < 0 ? null : selected,
        onMatch: (i) => (open ? setActive(i) : choose(i)),
      }),
    ]
  );

  const { floating } = refs;
  useLayoutEffect(() => {
    const list = floating.current;
    if (!open || !list) return;
    list.showPopover?.();
    // 초점이 단추에 있든 목록에 있든, 담은 창보다 먼저 받아 목록만 닫음
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      e.preventDefault();
      setOpen(false);
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, floating]);

  const button = (
    <SelectButton
      ref={refs.setReference}
      type="button"
      $variant={variant}
      {...getReferenceProps({
        'aria-label': label,
        onClick: (e) => e.stopPropagation(),
      })}
    >
      <span>{options[selected]?.label}</span>
      {variant !== 'bar' && (
        <svg
          width={10}
          height={10}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M3.5 5.5 8 10l4.5-4.5" />
        </svg>
      )}
    </SelectButton>
  );

  return (
    <>
      {tooltip ? (
        <Tooltip text={tooltip} disabled={open}>
          {button}
        </Tooltip>
      ) : (
        button
      )}
      {open && (
        <FloatingFocusManager context={context} modal={false}>
          <SelectDropdown
            ref={refs.setFloating}
            popover="manual"
            style={floatingStyles}
            {...getFloatingProps({ 'aria-label': label })}
          >
            {options.map((o, i) => (
              <SelectOption
                key={o.value}
                ref={(el) => {
                  items.current[i] = el;
                }}
                tabIndex={i === active ? 0 : -1}
                {...getItemProps({
                  onClick: () => choose(i),
                  onKeyDown: (e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return;
                    e.preventDefault();
                    choose(i);
                  },
                })}
                role="option"
                aria-selected={i === selected}
              >
                {o.label}
              </SelectOption>
            ))}
          </SelectDropdown>
        </FloatingFocusManager>
      )}
    </>
  );
}

export default Select;
