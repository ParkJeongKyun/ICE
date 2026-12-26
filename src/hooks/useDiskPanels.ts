import { useEffect, useRef, useState } from 'react';
import { useDisk } from '@/contexts/DiskContext/DiskContext';
import { useTab } from '@/contexts/TabDataContext/TabDataContext';

/**
 * 탭 위의 탐색기 창(파일 목록, 전체 찾기)을 지금 보일지
 * 방금 열었으면 보임 (지금 탭과 다른 이미지여도)
 * 탭을 바꾸면 다른 이미지의 탭에서는 가림 (그 이미지의 목록이 대신 보임)
 * 이미지와 관련 없는 파일의 탭에서는 그대로 두어 아래의 탭 줄이 움직이지 않게 (좁으면 자리가 없어 가림)
 * opened: 열 때마다 바뀌는 값 (닫혀 있으면 null)
 * auto: 사용자가 연 것이 아님 (늦게 열린 이미지가 보고 있던 다른 탭을 가리지 않게)
 */
function usePanelVisible(
  imageKey: string | undefined,
  opened: unknown,
  narrow: boolean,
  auto = false
) {
  const { activeData, activeKey } = useTab();
  const { imageFor } = useDisk();
  const [picked, setPicked] = useState(false);
  const lastTab = useRef(activeKey);
  useEffect(() => setPicked(!!opened && !auto), [opened, auto]);
  useEffect(() => {
    if (lastTab.current === activeKey) return;
    lastTab.current = activeKey;
    setPicked(false);
  }, [activeKey]);
  // (이미지 안에서 꺼낸 디스크 이미지를 탐색기에 넣었으면 꺼낸 곳과 그 이미지 모두 관련 있음)
  const related = imageFor(activeData)?.key;
  return (
    !!opened &&
    !!imageKey &&
    (picked ||
      !activeData ||
      (!narrow && !related) ||
      activeData.diskSource?.imageKey === imageKey ||
      imageFor({ file: activeData.file })?.key === imageKey)
  );
}

/** 가운데에 지금 보일 탐색기 창: 전체 찾기가 파일 목록보다 먼저 (CenterViewProvider에서만 씀, 화면은 upper를 봄) */
export function useDiskPanels(narrow: boolean) {
  const { searching, selected } = useDisk();
  const search = usePanelVisible(searching?.imageKey, searching, narrow);
  const files =
    usePanelVisible(selected?.imageKey, selected, narrow, selected?.auto) &&
    !search;
  return { search, files };
}
