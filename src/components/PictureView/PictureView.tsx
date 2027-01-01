import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { InlineButton } from '@/components/InfoCollapse/InfoCollapse.styles';
import { Bar } from '@/components/TextView/TextView.styles';
import type { TabData } from '@/types';
import { contentHints, entryState } from '@/utils/diskImage';
import {
  inspectPicture,
  lacksEnd,
  pictureFault,
  type PictureFault,
} from '@/utils/pictures';
import { toViewable } from '@/utils/thumbnail';
import { Frame, Info, Message, Stage, Tools } from './PictureView.styles';

const STEPS = [0.1, 0.25, 0.5, 1, 2, 4, 8, 16];
/** 이만큼 키우면 화소가 네모로 보이게 (흐리게 섞으면 없는 모양이 생김) */
const SHARP = 3;

interface Shown {
  url: string;
  /** 브라우저가 풀지 못해 바꾼 것 */
  converted?: boolean;
}

/** EXIF의 회전 정보 (1이거나 없으면 그대로) */
const rotationOf = (tab: TabData[string]) => {
  if (tab.fileInfo.mimeType !== 'image/jpeg') return undefined;
  const tag = tab.exifInfo?.tagInfos?.find(
    (x) => x.tag === 'Orientation' && x.ifd === 'IFD'
  );
  const value = Number(/\d+/.exec(String(tag?.data ?? ''))?.[0]);
  return value >= 2 && value <= 8 ? value : undefined;
};

/** 사진·그림을 실제 내용으로 봄: 화면 맞춤, 확대 */
const PictureView: React.FC<{ tab: TabData[string] }> = ({ tab }) => {
  const t = useTranslations('pictureView');
  const tDisk = useTranslations('diskExplorer');
  const { file, fileInfo, diskSource } = tab;
  const [shown, setShown] = useState<Shown | null>(null);
  const [problem, setProblem] = useState<'large' | 'broken' | null>(null);
  const [forced, setForced] = useState(false);
  /** TIFF의 쪽수 (첫 쪽만 보임) */
  const [pages, setPages] = useState(1);
  /** 보이지만 온전하지 않음 */
  const [fault, setFault] = useState<PictureFault>();
  const [natural, setNatural] = useState<[number, number] | null>(null);
  /** null: 화면 맞춤 */
  const [zoom, setZoom] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    let active = true;
    let url = '';
    setShown(null);
    setProblem(null);
    const start = async () => {
      const { tiff, large } = await inspectPicture(file);
      if (!active) return;
      if (large && !forced) return setProblem('large');
      // 잘린 TIFF는 없는 곳이 검게 나오므로 온전한 사진처럼 보이지 않게
      if (tiff && !tiff.complete) return setProblem('broken');
      setPages(tiff?.pages ?? 1);
      url = URL.createObjectURL(file);
      setShown({ url });
      // 아주 큰 것은 한 번 더 풀어 보지 않음 (메모리를 두 배로 쓰지 않게)
      const found = large
        ? (await lacksEnd(file)) && 'cut'
        : await pictureFault(file);
      if (active) setFault(found || undefined);
    };
    start().catch(() => active && setProblem('broken'));
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file, forced]);

  /** 브라우저가 풀지 못함: 바꿀 수 있는 형식(HEIC, TIFF)이면 바꿔서 */
  const converting = useRef<Shown | null>(null);
  const onError = () => {
    if (!shown || shown.converted) {
      setProblem('broken');
      return;
    }
    converting.current = shown;
    toViewable(file, fileInfo.mimeType ?? '')
      .catch(() => null)
      .then((made) => {
        // 그사이 다른 파일로 바뀜
        if (converting.current !== shown) return;
        if (!made) setProblem('broken');
        else setShown({ url: URL.createObjectURL(made), converted: true });
      });
  };
  // 바꾼 것은 여기서 만든 주소이므로 따로 놓아 줌
  useEffect(() => {
    if (shown?.converted) return () => URL.revokeObjectURL(shown.url);
    return undefined;
  }, [shown]);
  useEffect(
    () => () => {
      converting.current = null;
    },
    [file]
  );

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      // 스크롤 막대가 생겼다 없어졌다 하며 크기가 흔들리지 않게 막대를 뺀 크기가 아니라 칸의 크기로
      setRoom([el.offsetWidth, el.offsetHeight])
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fit = natural
    ? Math.min(1, room[0] / natural[0], room[1] / natural[1])
    : 1;
  const scale = zoom ?? fit;

  // 키우고 줄여도 보던 자리가 그대로 (가운데, 휠이면 가리킨 곳)
  const hold = useRef<{ x: number; y: number; fx: number; fy: number } | null>(
    null
  );
  const zoomTo = (next: number | null, at?: { x: number; y: number }) => {
    const el = stage.current;
    const img = el?.querySelector('img');
    if (el && img) {
      const box = el.getBoundingClientRect();
      const x = at ? at.x - box.left : box.width / 2;
      const y = at ? at.y - box.top : box.height / 2;
      const pic = img.getBoundingClientRect();
      hold.current = {
        x,
        y,
        fx: (box.left + x - pic.left) / (pic.width || 1),
        fy: (box.top + y - pic.top) / (pic.height || 1),
      };
    }
    setZoom(next);
  };
  useLayoutEffect(() => {
    const el = stage.current;
    const img = el?.querySelector('img');
    const kept = hold.current;
    hold.current = null;
    if (!el || !img || !kept) return;
    const box = el.getBoundingClientRect();
    const pic = img.getBoundingClientRect();
    el.scrollLeft += pic.left - box.left + kept.fx * pic.width - kept.x;
    el.scrollTop += pic.top - box.top + kept.fy * pic.height - kept.y;
  }, [scale]);
  const step = (up: boolean, at?: { x: number; y: number }) => {
    const next = up
      ? STEPS.find((s) => s > scale * 1.01)
      : STEPS.findLast((s) => s < scale * 0.99);
    if (next) zoomTo(next, at);
  };

  // Ctrl(⌘)+휠, 트랙패드의 벌리기 (페이지가 커지지 않게 직접 받음)
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let sum = 0;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      sum += e.deltaY;
      if (Math.abs(sum) < 30) return;
      stepRef.current(sum < 0, { x: e.clientX, y: e.clientY });
      sum = 0;
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') step(true);
    else if (e.key === '-') step(false);
    else if (e.key === '0') zoomTo(null);
    else if (e.key === '1') zoomTo(1);
    else return;
    e.preventDefault();
  };

  const rotation = rotationOf(tab);
  const entry = diskSource?.entry;
  const state = entry && entryState(entry, tDisk);
  const ready = !!shown && !problem && !!natural;
  return (
    <Frame>
      <Bar>
        {natural && !problem && (
          <Info>
            {natural[0]} × {natural[1]} · {Math.round(scale * 100)}%
          </Info>
        )}
        {state && (
          <Info $bad title={contentHints(entry, tDisk).join('\n')}>
            {state}
          </Info>
        )}
        {ready && rotation && <Info>{t('rotated', { value: rotation })}</Info>}
        {ready && fault && <Info $bad>{t(fault)}</Info>}
        {ready && pages > 1 && (
          <Info $bad>{t('firstPage', { count: pages })}</Info>
        )}
        <Tools>
          <InlineButton
            disabled={!ready || zoom === null}
            onClick={() => zoomTo(null)}
          >
            {t('fit')}
          </InlineButton>
          <InlineButton disabled={!ready} onClick={() => zoomTo(1)}>
            100%
          </InlineButton>
          <InlineButton
            aria-label={t('zoomOut')}
            disabled={!ready || scale <= STEPS[0]}
            onClick={() => step(false)}
          >
            −
          </InlineButton>
          <InlineButton
            aria-label={t('zoomIn')}
            disabled={!ready || scale >= STEPS[STEPS.length - 1]}
            onClick={() => step(true)}
          >
            +
          </InlineButton>
        </Tools>
      </Bar>
      <Stage
        ref={stage}
        tabIndex={0}
        role="group"
        aria-label={t('title')}
        onKeyDown={onKeyDown}
        onDoubleClick={(e) =>
          ready &&
          zoomTo(zoom === null ? 1 : null, { x: e.clientX, y: e.clientY })
        }
      >
        {problem ? (
          <Message>
            {t(problem)}{' '}
            {problem === 'large' && (
              <InlineButton onClick={() => setForced(true)}>
                {t('showAnyway')}
              </InlineButton>
            )}
          </Message>
        ) : (
          shown && (
            <img
              key={shown.url}
              src={shown.url}
              alt={fileInfo.name}
              draggable={false}
              onLoad={({ currentTarget: img }) =>
                setNatural([img.naturalWidth, img.naturalHeight])
              }
              onError={onError}
              style={
                natural
                  ? {
                      width: Math.max(1, natural[0] * scale),
                      height: Math.max(1, natural[1] * scale),
                      imageRendering: scale >= SHARP ? 'pixelated' : undefined,
                    }
                  : { visibility: 'hidden' }
              }
            />
          )
        )}
      </Stage>
    </Frame>
  );
};

export default PictureView;
