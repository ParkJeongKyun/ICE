import { useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useBookmarks } from '@/contexts/BookmarkContext/BookmarkContext';
import { useConfig } from '@/contexts/ConfigContext/ConfigContext';
import {
  useDisk,
  usePartitionName,
  usePlaceText,
  useImageNotes,
} from '@/contexts/DiskContext/DiskContext';
import { useVerificationText } from '@/hooks/useVerificationText';
import type { Bookmark, CaseInfo } from '@/utils/bookmarks';
import {
  entryDate,
  entryState,
  ewfDetails,
  hasStoredHash,
  skipsDeleted,
  TIME_KEYS,
} from '@/utils/diskImage';
import {
  formatOffset,
  getBytes,
  getUtcWallDate,
  getZonedDate,
  type DateFormat,
} from '@/utils/formatters';
import { hexToBytes } from '@/utils/hexViewer';
import { reportHtml, toCsv, type ReportRow } from '@/utils/report';
import { hexDump } from '@/utils/webMcp';
import { shownName } from '@/utils/shownName';

// 날짜만 적힌 시각 (FAT 접근 시각)
const dateOnly = (iso: string, format: DateFormat) => {
  const shown = getUtcWallDate(Date.parse(iso), format);
  return shown.slice(0, shown.lastIndexOf(' '));
};

/** 북마크로 보고서(HTML)와 표(CSV)를 만듦 */
export function useReport() {
  const t = useTranslations('bookmarks');
  const tDisk = useTranslations('diskExplorer');
  const locale = useLocale();
  const { config } = useConfig();
  const { images, verifications, outerPlaces } = useDisk();
  const placeText = usePlaceText();
  const { imagesOf } = useBookmarks();
  const partitionName = usePartitionName();
  const imageNotes = useImageNotes();
  const verificationText = useVerificationText();
  const { dateFormat, timeZone, numberBase } = config.ui;

  const when = useCallback(
    (iso?: string) =>
      !iso
        ? ''
        : iso.endsWith('Z')
          ? getZonedDate(iso, dateFormat, timeZone)
          : `${
              iso.includes('T')
                ? getUtcWallDate(Date.parse(`${iso}Z`), dateFormat)
                : dateOnly(iso, dateFormat)
            } (${tDisk('noTimeZone')})`,
    [dateFormat, timeZone, tDisk]
  );

  const place = useCallback(
    (b: Bookmark) =>
      shownName(
        b.disk ? placeText([...(b.disk.within ?? []), b.disk]) : b.file.name
      ),
    [placeText]
  );

  const dump = useCallback(
    ({ offset, length, bytes }: NonNullable<Bookmark['range']>) => {
      const shown = hexToBytes(bytes);
      const text = hexDump(shown, offset);
      return shown.length < length
        ? `${text}\n${t('partialDump', { shown: shown.length, total: length })}`
        : text;
    },
    [t]
  );

  const state = useCallback(
    (b: Bookmark) =>
      [
        entryState(b.disk ?? {}, tDisk),
        b.changed && t('changedContent'),
        b.hashes?.imported && t(b.changed ? 'fileHash' : 'importedHash'),
      ]
        .filter(Boolean)
        .join(', '),
    [t, tDisk]
  );

  const html = useCallback(
    (bookmarks: Bookmark[], info: CaseInfo) => {
      const opened = images.filter((i) => i.info);
      // 북마크했지만 지금 탐색기에 열려 있지 않은 이미지 (이름이 같은 다른 이미지로 대신하지 않음)
      const absent = new Map(
        bookmarks.flatMap((b) =>
          b.disk && !imagesOf(b).some((i) => i.info)
            ? [
                [
                  JSON.stringify([
                    b.disk.image,
                    b.disk.imageSize,
                    b.disk.within?.map((p) => p.path),
                  ]),
                  b.disk,
                ] as const,
              ]
            : []
        )
      );
      const present = (rows: [string, string | undefined | false | 0][]) =>
        rows.filter((r): r is ReportRow => !!r[1]);
      return reportHtml({
        lang: locale,
        title: t('reportTitle'),
        summary: present([
          [t('caseName'), info.name],
          [t('author'), info.author],
          [t('created'), when(new Date().toISOString())],
          [t('tool'), `ICE ${process.env.NEXT_PUBLIC_APP_VERSION}`],
          [t('count'), String(bookmarks.length)],
        ]),
        memo: info.memo.trim() && { title: t('memo'), text: info.memo },
        sections: [
          {
            title: t('images'),
            items: [
              ...opened.map((image) => {
                const check = verifications[image.key];
                const checked = check && 'md5' in check ? check : undefined;
                const outer = outerPlaces(image.key);
                const { unlocked, cautions } = imageNotes(image.info);
                const skipped = (image.info?.partitions ?? []).filter((p) =>
                  skipsDeleted(p.fs)
                );
                return {
                  title: shownName(image.file.name),
                  rows: present([
                    [
                      t('takenFrom'),
                      outer.length > 0 && shownName(placeText(outer)),
                    ],
                    [
                      tDisk('size'),
                      getBytes(image.info?.size ?? image.file.size),
                    ],
                    ...ewfDetails(image.info?.info).map(
                      ({ key, value }): ReportRow => [
                        tDisk(key),
                        typeof value === 'number'
                          ? entryDate(value, config.ui)
                          : value,
                      ]
                    ),
                    [
                      tDisk('verify'),
                      check && check.status !== 'running'
                        ? verificationText(check)
                        : // 하지 않은 것인지, 할 수 없는 것인지 구별
                          t(
                            image.info && !hasStoredHash(image.info.info)
                              ? 'noStoredHash'
                              : 'notVerified'
                          ),
                    ],
                    [
                      tDisk('deleted'),
                      skipped.length > 0 &&
                        tDisk('noDeletedIn', {
                          names: skipped.map(partitionName).join(', '),
                        }),
                    ],
                    [tDisk('unlocked'), unlocked],
                    ...cautions.map(
                      (text): ReportRow => [tDisk('exportCaution'), text]
                    ),
                    [tDisk('md5Now'), checked?.md5],
                    [tDisk('sha1Now'), checked?.sha1],
                  ]),
                };
              }),
              // 확인하지 못했다는 것을 빠뜨리지 않게
              ...[...absent.values()].map((disk) => ({
                title: shownName(disk.image),
                rows: present([
                  [
                    t('takenFrom'),
                    disk.within && shownName(placeText(disk.within)),
                  ],
                  [tDisk('size'), disk.imageSize && getBytes(disk.imageSize)],
                  [tDisk('verify'), t('imageNotOpen')],
                ]),
              })),
            ],
          },
          {
            title: t('title'),
            items: bookmarks.map((b, i) => ({
              title: `${i + 1}. ${shownName(b.file.name)}`,
              note: b.note,
              rows: present([
                [t('location'), place(b)],
                [t('state'), state(b)],
                [tDisk('size'), getBytes(b.file.size)],
                [t('type'), b.file.type],
                ...TIME_KEYS.map((key): [string, string] => [
                  tDisk(key),
                  when(b.times[key]),
                ]),
                [tDisk('mftId'), b.disk?.mft?.toString()],
                [tDisk('owner'), b.disk?.owner],
                ['MD5', b.hashes?.md5 ?? t('noHash')],
                ['SHA-256', b.hashes?.sha256 ?? t('noHash')],
                [
                  t('range'),
                  b.range &&
                    `${formatOffset(b.range.offset, numberBase)}, ${getBytes(b.range.length)}`,
                ],
                [t('added'), when(b.added)],
              ]),
              dump: b.range?.bytes ? dump(b.range) : undefined,
            })),
          },
        ],
      });
    },
    [
      config.ui,
      dump,
      images,
      imagesOf,
      locale,
      numberBase,
      outerPlaces,
      placeText,
      partitionName,
      place,
      state,
      t,
      tDisk,
      imageNotes,
      verificationText,
      verifications,
      when,
    ]
  );

  const csv = useCallback(
    (bookmarks: Bookmark[]) =>
      toCsv([
        [
          t('fileName'),
          t('location'),
          t('state'),
          t('sizeBytes'),
          t('type'),
          ...TIME_KEYS.map((key) => tDisk(key)),
          tDisk('mftId'),
          tDisk('owner'),
          'MD5',
          'SHA-256',
          t('rangeStart'),
          t('rangeLength'),
          t('note'),
          t('added'),
        ],
        ...bookmarks.map((b) => [
          shownName(b.file.name),
          place(b),
          state(b),
          b.file.size,
          b.file.type,
          ...TIME_KEYS.map((key) => when(b.times[key])),
          b.disk?.mft,
          b.disk?.owner,
          b.hashes?.md5,
          b.hashes?.sha256,
          b.range?.offset,
          b.range?.length,
          b.note,
          when(b.added),
        ]),
      ]),
    [place, state, t, tDisk, when]
  );

  return { html, csv, place };
}
