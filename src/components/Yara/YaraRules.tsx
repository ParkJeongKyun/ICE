import React, { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlainIconButton } from '@/components/common/Btn/IconButton';
import XIcon from '@/components/common/Icons/XIcon';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import { saveFile } from '@/utils/saveFile';
import { useYara } from '@/contexts/YaraContext/YaraContext';
import {
  Editor,
  EditorButtons,
  Message,
  RuleChips,
  RuleError,
} from './Yara.styles';

/** 처음 쓸 때 채워 두는 본보기 */
const SAMPLE = `rule my_rule {
  strings:
    $a = "text to find" ascii wide nocase
  condition:
    $a
}
`;

/** 규칙을 직접 쓰는 칸 */
const RuleEditor: React.FC<{
  /** 이 자리의 단추로 엶 (두 곳에 함께 보이므로 누른 쪽에만 커서를) */
  focus: boolean;
}> = ({ focus }) => {
  const t = useTranslations('yara');
  const { rules, draft, setDraft, closeDraft, applyDraft } = useYara();
  if (draft === null) return null;
  const applied = rules.find((r) => r.typed)?.text;
  const apply = () => void applyDraft(t('typedName'));
  return (
    <>
      <Editor
        autoFocus={focus}
        aria-label={t('typeRules')}
        value={draft}
        rows={8}
        spellCheck={false}
        autoCapitalize="off"
        wrap="off"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
          e.preventDefault();
          apply();
        }}
      />
      <EditorButtons>
        <InlineButton title="Ctrl+Enter, ⌘Enter" onClick={apply}>
          {t('applyRules')}
        </InlineButton>
        <InlineButton
          disabled={!draft.trim()}
          onClick={() =>
            saveFile(new Blob([draft], { type: 'text/plain' }), 'rules.yar')
          }
        >
          {t('saveRules')}
        </InlineButton>
        <InlineButton onClick={closeDraft}>{t('closeRules')}</InlineButton>
      </EditorButtons>
      {draft !== applied && <Message>{t('notApplied')}</Message>}
    </>
  );
};

/** 규칙 파일 불러오기와 불러온 목록 (쓸 수 없는 파일은 이유와 함께) */
const YaraRules: React.FC = () => {
  const t = useTranslations('yara');
  const { rules, preparing, failed, addRules, removeRules, draft, openDraft } =
    useYara();
  const [clicked, setClicked] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (draft === null) setClicked(false);
  }, [draft]);
  return (
    <div>
      <RuleChips aria-label={t('rules')}>
        {rules.map((r) => (
          <li key={r.name} data-bad={r.error ? '' : undefined}>
            <span>{r.name}</span>
            <PlainIconButton
              aria-label={t('removeRules', { name: r.name })}
              title={t('removeRules', { name: r.name })}
              onClick={() => removeRules(r.name)}
            >
              <XIcon width={11} height={11} />
            </PlainIconButton>
          </li>
        ))}
        <InlineButton onClick={() => input.current?.click()}>
          {t('addRules')}
        </InlineButton>
        {draft === null && (
          <InlineButton
            onClick={() => {
              setClicked(true);
              openDraft(SAMPLE);
            }}
          >
            {t('typeRules')}
          </InlineButton>
        )}
      </RuleChips>
      <input
        ref={input}
        type="file"
        accept=".yar,.yara,.txt"
        multiple
        hidden
        aria-label={t('addRules')}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          if (files.length) void addRules(files);
          e.target.value = '';
        }}
      />
      <RuleEditor focus={clicked} />
      {preparing && <Message role="status">{t('preparing')}</Message>}
      {failed && <Message $bad>{t('engineFailed')}</Message>}
      {rules
        .filter((r) => r.error)
        .map((r) => (
          <div key={r.name}>
            <Message $bad>{t('badRules', { name: r.name })}</Message>
            <RuleError tabIndex={0}>{r.error}</RuleError>
          </div>
        ))}
    </div>
  );
};

export default YaraRules;
