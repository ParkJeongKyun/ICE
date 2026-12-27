'use client';

import React, { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/locales/routing';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import { encodingOptions } from '@/components/HexViewer/hexViewerConstants';
import USFlagIcon from '../common/Icons/USFlagIcon';
import KRFlagIcon from '../common/Icons/KRFlagIcon';
import HeartIcon from '../common/Icons/HeartIcon';
import CoffeeIcon from '../common/Icons/CoffeeIcon';
import IssueIcon from '../common/Icons/IssueIcon';
import { CloseBtn } from '@/components/common/Modal/Modal.styles';
import XIcon from '../common/Icons/XIcon';
import {
  LangFlagBtn,
  LangFlagRow,
  SettingsButton,
  SettingsPanel,
  SettingsHeader,
  SettingsTitle,
  SettingsContent,
  SettingsSection,
  SettingsSectionLabel,
  SettingsSectionNote,
  SettingsWrapper,
  SettingsRow,
  SettingsLabel,
  ToggleTrack,
  ToggleThumb,
  ReportSection,
  ReportLink,
  SponsorLink,
  SettingsGrid,
  ResetButton,
} from './SettingsModal.styles';
import Select from '@/components/common/Select/Select';
import Tooltip from '@/components/common/Tooltip/Tooltip';
import {
  useFloating,
  autoUpdate,
  offset,
  flip,
  shift,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
  FloatingOverlay,
  FloatingFocusManager,
} from '@floating-ui/react';
import SettingsIcon from '@/components/common/Icons/SettingsIcon';

/** 켜고 끄는 스위치 (컴포넌트 안에서 만들면 누를 때마다 새로 그려져 키보드 초점을 잃음) */
const ToggleSwitch: React.FC<{
  label: string;
  checked: boolean;
  onChange: () => void;
}> = ({ label, checked, onChange }) => (
  <ToggleTrack
    $on={checked}
    onClick={onChange}
    role="switch"
    aria-label={label}
    aria-checked={checked}
  >
    <ToggleThumb $on={checked} />
  </ToggleTrack>
);

const SettingsModal: React.FC = () => {
  const t = useTranslations('settings');
  const tCommon = useTranslations('common');
  const tReport = useTranslations('report');
  const tSponsor = useTranslations('sponsor');
  const tCoffee = useTranslations('coffee');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const { isHashProcessing, isAnalysisProcessing } = useProcess();
  const { config, updateConfig, resetConfig } = useConfig();

  const [open, setOpen] = useState(false);
  // 창을 닫아 초점이 단추로 돌아온 것 (말풍선을 띄울 일이 아님)
  const [returned, setReturned] = useState(false);
  const show = (next: boolean) => {
    setOpen(next);
    setReturned(!next);
  };
  const isProcessing = isHashProcessing || isAnalysisProcessing;

  const { refs, context } = useFloating({
    open,
    onOpenChange: (next) => show(next),
    placement: 'bottom',
    whileElementsMounted: autoUpdate,
    middleware: [offset(4), flip(), shift({ padding: 8 })],
  });

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: 'dialog' });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const handleLangSelect = (lang: 'ko' | 'en') => {
    if (isProcessing || lang === locale) return;
    localStorage.setItem('user-locale', lang);
    startTransition(() => {
      router.replace(pathname, { locale: lang });
    });
  };

  const handleToggleNotification = () => {
    updateConfig({
      notifications: {
        enabled: !config.notifications.enabled,
      },
    });
  };

  const handleToggleMapAutoLoad = () => {
    updateConfig({
      analysis: { mapAutoLoad: !config.analysis.mapAutoLoad },
    });
  };

  const handleUIChange = (key: string, value: any) => {
    updateConfig({
      ui: {
        ...config.ui,
        [key]: value,
      },
    });
  };

  return (
    <SettingsWrapper>
      <Tooltip text={t('title')} placement="bottom" disabled={open || returned}>
        <SettingsButton
          ref={refs.setReference}
          aria-label={t('title')}
          aria-expanded={open}
          {...getReferenceProps({
            onBlur: () => setReturned(false),
            onMouseEnter: () => setReturned(false),
          })}
        >
          <SettingsIcon />
        </SettingsButton>
      </Tooltip>

      {open && (
        <FloatingPortal>
          <FloatingOverlay
            lockScroll
            style={{
              zIndex: 1100,
              backgroundColor: 'var(--ice-bg-overlay)',
            }}
          >
            {/* 초점은 창 안에서만 돌고, 닫으면 설정 단추로 */}
            <FloatingFocusManager
              context={context}
              modal
              // 창 자체에 (닫기 단추에 두면 말풍선이 뜸)
              initialFocus={refs.floating}
            >
              <SettingsPanel
                ref={refs.setFloating}
                tabIndex={-1}
                {...getFloatingProps()}
              >
                <SettingsHeader>
                  <SettingsTitle>{t('title')}</SettingsTitle>
                  <Tooltip text={tCommon('close')}>
                    <CloseBtn
                      onClick={() => show(false)}
                      aria-label={tCommon('close')}
                    >
                      <XIcon width={14} height={14} />
                    </CloseBtn>
                  </Tooltip>
                </SettingsHeader>

                <SettingsContent>
                  <SettingsGrid>
                    {/* 왼쪽 컬럼 */}
                    <div>
                      {/* 기본 설정 (Core) */}
                      <SettingsSection>
                        <SettingsSectionLabel>
                          {t('language')}
                        </SettingsSectionLabel>
                        <LangFlagRow>
                          <LangFlagBtn
                            $active={locale === 'ko'}
                            onClick={() => handleLangSelect('ko')}
                            disabled={isProcessing || isPending}
                            aria-label="한국어로 변경"
                          >
                            <KRFlagIcon width={20} height={14} />
                            한국어
                          </LangFlagBtn>
                          <LangFlagBtn
                            $active={locale === 'en'}
                            onClick={() => handleLangSelect('en')}
                            disabled={isProcessing || isPending}
                            aria-label="Switch to English"
                          >
                            <USFlagIcon width={20} height={14} />
                            English
                          </LangFlagBtn>
                        </LangFlagRow>
                        <SettingsSectionNote>
                          {t('languageCloseNote')}
                        </SettingsSectionNote>
                      </SettingsSection>

                      {/* 테마 설정 */}
                      <SettingsSection>
                        <SettingsSectionLabel>
                          {t('theme')}
                        </SettingsSectionLabel>
                        <LangFlagRow>
                          {(['light', 'dark', 'system'] as const).map(
                            (mode) => (
                              <LangFlagBtn
                                key={mode}
                                $active={config.theme === mode}
                                onClick={() => updateConfig({ theme: mode })}
                                aria-label={t(`themeOptions.${mode}`)}
                              >
                                {t(`themeOptions.${mode}`)}
                              </LangFlagBtn>
                            )
                          )}
                        </LangFlagRow>
                      </SettingsSection>

                      {/* 알람 설정 */}
                      <SettingsSection>
                        <SettingsSectionLabel>
                          {t('notifications.title')}
                        </SettingsSectionLabel>
                        <SettingsRow>
                          <SettingsLabel>
                            {t('notifications.enable')}
                          </SettingsLabel>
                          <ToggleSwitch
                            label={t('notifications.enable')}
                            checked={config.notifications.enabled}
                            onChange={() => handleToggleNotification()}
                          />
                        </SettingsRow>
                      </SettingsSection>

                      <SettingsSection>
                        <SettingsSectionLabel>
                          {t('analysis.title')}
                        </SettingsSectionLabel>
                        {(
                          [
                            [
                              t('analysis.mapAutoLoad'),
                              config.analysis.mapAutoLoad,
                              handleToggleMapAutoLoad,
                            ],
                            [
                              t('analysis.diskExplorer'),
                              config.analysis.diskExplorer,
                              () =>
                                updateConfig({
                                  analysis: {
                                    diskExplorer: !config.analysis.diskExplorer,
                                  },
                                }),
                            ],
                            [
                              t('analysis.saveNotes'),
                              config.notes.autoSave,
                              () =>
                                updateConfig({
                                  notes: { autoSave: !config.notes.autoSave },
                                }),
                            ],
                          ] as const
                        ).map(([label, checked, onChange]) => (
                          <SettingsRow key={label}>
                            <SettingsLabel>{label}</SettingsLabel>
                            <ToggleSwitch
                              label={label}
                              checked={checked}
                              onChange={onChange}
                            />
                          </SettingsRow>
                        ))}
                      </SettingsSection>
                    </div>

                    {/* 오른쪽 컬럼 */}
                    <div>
                      {/* UI 설정 */}
                      <SettingsSection>
                        <SettingsSectionLabel>
                          {t('ui.title')}
                        </SettingsSectionLabel>

                        <SettingsRow>
                          <SettingsLabel>{t('ui.bytesPerLine')}</SettingsLabel>
                          <Select
                            label={t('ui.bytesPerLine')}
                            value={String(config.ui.bytesPerLine)}
                            options={['8', '16', '32', '64'].map((v) => ({
                              value: v,
                              label: v,
                            }))}
                            onChange={(v) =>
                              handleUIChange('bytesPerLine', parseInt(v))
                            }
                          />
                        </SettingsRow>
                        <SettingsRow>
                          <SettingsLabel>{t('ui.numberBase')}</SettingsLabel>
                          <Select
                            label={t('ui.numberBase')}
                            value={config.ui.numberBase}
                            options={(
                              [
                                'binary',
                                'octal',
                                'decimal',
                                'hexadecimal',
                              ] as const
                            ).map((v) => ({
                              value: v,
                              label: t(`ui.numberBaseOptions.${v}`),
                            }))}
                            onChange={(v) => handleUIChange('numberBase', v)}
                          />
                        </SettingsRow>
                        <SettingsRow>
                          <SettingsLabel>{t('ui.encoding')}</SettingsLabel>
                          <Select
                            label={t('ui.encoding')}
                            value={config.ui.encoding}
                            options={encodingOptions}
                            onChange={(v) => handleUIChange('encoding', v)}
                          />
                        </SettingsRow>
                        <SettingsRow>
                          <SettingsLabel>{t('ui.dateFormat')}</SettingsLabel>
                          <Select
                            label={t('ui.dateFormat')}
                            value={config.ui.dateFormat}
                            options={(['ISO', 'US', 'KO'] as const).map(
                              (v) => ({
                                value: v,
                                label: t(`ui.dateFormatOptions.${v}`),
                              })
                            )}
                            onChange={(v) => handleUIChange('dateFormat', v)}
                          />
                        </SettingsRow>
                        <SettingsRow>
                          <SettingsLabel>{t('ui.timeZone')}</SettingsLabel>
                          <Select
                            label={t('ui.timeZone')}
                            value={config.ui.timeZone}
                            options={(['local', 'utc'] as const).map((v) => ({
                              value: v,
                              label: t(`ui.timeZoneOptions.${v}`),
                            }))}
                            onChange={(v) => handleUIChange('timeZone', v)}
                          />
                        </SettingsRow>
                      </SettingsSection>
                    </div>
                  </SettingsGrid>

                  {/* 설정 초기화 */}
                  <SettingsSection
                    style={{
                      marginTop: '10px',
                      paddingTop: '10px',
                      border: 'None',
                    }}
                  >
                    <ResetButton
                      onClick={resetConfig}
                      disabled={isProcessing || isPending}
                    >
                      {t('resetSettings')}
                    </ResetButton>
                  </SettingsSection>

                  <ReportSection>
                    <div
                      style={{
                        fontSize: '0.68rem',
                        marginBottom: '4px',
                        color: 'var(--main-color)',
                        opacity: 0.85,
                        lineHeight: 1.4,
                      }}
                    >
                      {t('languageHint')}
                    </div>
                    <ReportLink
                      href={`${process.env.NEXT_PUBLIC_GITHUB_ISSUES_URL}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <IssueIcon width={12} height={12} color="currentColor" />
                      {tReport('description')}
                    </ReportLink>
                    <div
                      style={{
                        display: 'flex',
                        gap: '4px',
                        marginTop: '2px',
                      }}
                    >
                      <SponsorLink
                        href={process.env.NEXT_PUBLIC_GITHUB_SPONSORS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <HeartIcon
                          width={12}
                          height={12}
                          color="currentColor"
                        />
                        {tSponsor('button')}
                      </SponsorLink>
                      <SponsorLink
                        href={process.env.NEXT_PUBLIC_KOFI_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <CoffeeIcon
                          width={12}
                          height={12}
                          color="currentColor"
                        />
                        {tCoffee('description')}
                      </SponsorLink>
                    </div>
                  </ReportSection>
                </SettingsContent>
              </SettingsPanel>
            </FloatingFocusManager>
          </FloatingOverlay>
        </FloatingPortal>
      )}
    </SettingsWrapper>
  );
};

export default SettingsModal;
