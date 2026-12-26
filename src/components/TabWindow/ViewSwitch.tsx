import React from 'react';
import { useTranslations } from 'next-intl';
import {
  CENTER_VIEWS,
  type CenterView,
} from '@/contexts/CenterViewContext/CenterViewContext';
import { Switch } from './TabWindow.styles';

const LINES: Record<CenterView, string> = {
  list: 'M2 4.5h12M2 8h12M2 11.5h12',
  split:
    'M2 3h12M2 5.8h12M1.5 8.5h13M3 11h2M7 11h2M11 11h2M3 13.5h2M7 13.5h2M11 13.5h2',
  hex: 'M3 4h2M7 4h2M11 4h2M3 8h2M7 8h2M11 8h2M3 12h2M7 12h2M11 12h2',
};

const ViewSwitch: React.FC<{
  view: CenterView;
  /** 위 칸에 보이는 것의 이름 */
  label: 'list' | 'analysis';
  disabled: boolean;
  onChange: (view: CenterView) => void;
}> = ({ view, label, disabled, onChange }) => {
  const t = useTranslations('centerView');
  return (
    <Switch role="group" aria-label={t('title')}>
      {CENTER_VIEWS.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === view}
          disabled={disabled}
          title={t(v === 'list' ? `${label}Hint` : `${v}Hint`)}
          onClick={() => onChange(v)}
        >
          <svg
            width={13}
            height={13}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden
          >
            <path d={LINES[v]} />
          </svg>
          <span>{t(v === 'list' ? label : v)}</span>
        </button>
      ))}
    </Switch>
  );
};

export default ViewSwitch;
