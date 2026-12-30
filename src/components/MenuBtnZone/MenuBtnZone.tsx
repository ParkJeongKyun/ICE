'use client';

import React, {
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useState,
  ChangeEvent,
} from 'react';
import styled from 'styled-components';
import { useTranslations, useLocale } from 'next-intl';
import MenuBtn, { MenuLink } from '@/components/common/MenuBtn/MenuBtn';
import { useProcess } from '@/contexts/ProcessContext/ProcessContext';
import { useWorker } from '@/contexts/WorkerContext/WorkerContext';
import { useRefs } from '@/contexts/RefContext/RefContext';
import { useOpenFiles } from '@/hooks/useOpenFiles';
import { useShowIp } from '@/hooks/useShowIp';
import SettingsModal from '@/components/SettingsModal/SettingsModal';
import { useEscape } from '@/hooks/useEscape';

export interface MenuBtnZoneRef {
  openBtnClick: () => void;
  docsBtnClick: () => void;
  aboutBtnClick: () => void;
}

const MenuBtnZone: React.FC = () => {
  const t = useTranslations();
  const locale = useLocale();
  const { setMenuBtnZoneRef, openModal } = useRefs();
  const openFiles = useOpenFiles();
  const { showIp } = useShowIp();
  const { isAnalysisProcessing } = useProcess();
  const { isWasmReady } = useWorker();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolsMenuRef = useRef<HTMLDivElement>(null);
  const [showToolsMenu, setShowToolsMenu] = useState(false);

  const handleOpenClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleToolsMenuItemClick = useCallback(
    (action: string) => {
      setShowToolsMenu(false);
      if (action === 'show-ip') {
        showIp();
      }
    },
    [showIp]
  );

  const handleFileChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const files = [...(e.target.files ?? [])];
      if (!files.length) return;

      await openFiles(files);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [openFiles]
  );

  const handleDocsClick = useCallback(() => {
    window.open(`/${locale}/docs`, '_blank');
  }, [locale]);

  const menuMethods = useMemo(
    () => ({
      openBtnClick: handleOpenClick,
      docsBtnClick: handleDocsClick,
      aboutBtnClick: () => openModal('about'),
    }),
    [handleOpenClick, handleDocsClick, openModal]
  );

  useEffect(() => {
    if (setMenuBtnZoneRef) {
      setMenuBtnZoneRef(menuMethods);
      return () => setMenuBtnZoneRef(null);
    }
    return undefined;
  }, [setMenuBtnZoneRef, menuMethods]);

  useEscape(showToolsMenu, () => setShowToolsMenu(false));
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        toolsMenuRef.current &&
        !toolsMenuRef.current.contains(event.target as Node)
      ) {
        setShowToolsMenu(false);
      }
    };

    if (showToolsMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showToolsMenu]);

  return (
    // data-wasm-ready: 하이드레이션과 core 엔진 초기화가 끝났는지 (E2E 테스트에서 대기 조건으로 사용)
    <Div data-wasm-ready={isWasmReady}>
      <MenuBtn
        onClick={handleOpenClick}
        text={t('menu.open')}
        disabled={isAnalysisProcessing}
        disabledTxt={t('menu.fileProcessing')}
      />
      <label
        htmlFor="file-upload-input"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        {t('menu.open')}
      </label>
      <FileInput
        id="file-upload-input"
        ref={fileInputRef}
        onChange={handleFileChange}
        aria-label={t('menu.open')}
        title={t('menu.open')}
      />
      <ToolsMenuContainer ref={toolsMenuRef}>
        <MenuBtn
          onClick={() => setShowToolsMenu(!showToolsMenu)}
          text={t('menu.tools')}
          expanded={showToolsMenu}
        />
        {showToolsMenu && (
          <ToolsDropdownMenu>
            <ToolsMenuList>
              <ToolsMenuItem style={{ padding: 0 }}>
                <ItemButton
                  type="button"
                  onClick={() => handleToolsMenuItemClick('show-ip')}
                >
                  {t('menu.showIp')}
                </ItemButton>
              </ToolsMenuItem>

              <ToolsMenuItem style={{ padding: 0 }}>
                <StyledLink
                  href={`https://docs.ice-forensic.com/${locale}/linknote`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowToolsMenu(false)}
                >
                  {t('menu.linknote')}
                </StyledLink>
              </ToolsMenuItem>
            </ToolsMenuList>
          </ToolsDropdownMenu>
        )}
      </ToolsMenuContainer>

      <MenuLink href="/docs" target="_blank" rel="noopener noreferrer">
        {t('menu.docs')}
      </MenuLink>

      <MenuBtn onClick={() => openModal('about')} text={t('menu.about')} />
      <SettingsModal />
    </Div>
  );
};

const Div = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  height: 100%;
  user-select: none;
  flex-shrink: 0;
`;

const FileInput = styled.input.attrs({
  type: 'file',
  multiple: true,
  tabIndex: -1,
})`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
  opacity: 0;
  pointer-events: none;
`;

const ToolsMenuContainer = styled.div`
  position: relative;
`;

const ToolsDropdownMenu = styled.div`
  position: absolute;
  top: calc(100%);
  left: 0;
  background-color: var(--main-bg-color);
  border: 1px solid var(--main-line-color);
  box-shadow: 0 2px 8px var(--ice-shadow-heavy);
  z-index: 1100;
  min-width: 120px;
  border-radius: 4px;
  padding: 0;
  user-select: none;
  outline: none;
`;

const ToolsMenuList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 5px 5px;
`;

const ToolsMenuItem = styled.li`
  cursor: pointer;
  color: var(--main-color);
  background: transparent;
  font-size: 0.75rem;
  text-align: left;
  border-radius: 3px;
  transition: all 0.15s ease;

  padding: ${(props) =>
    props.style?.padding !== undefined ? props.style.padding : '3px 12px'};

  &:hover {
    background: var(--main-hover-color);
    color: var(--ice-main-color);
  }
`;

const ItemButton = styled.button`
  display: block;
  width: 100%;
  padding: 3px 12px;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
`;

// 링크노트는 문서 사이트 (docs.ice-forensic.com)로 옮김: 바깥 주소라 일반 링크
const StyledLink = styled.a`
  display: block;
  width: 100%;
  height: 100%;
  padding: 3px 12px;
  text-decoration: none;
  color: inherit;
`;

export default React.memo(MenuBtnZone);
