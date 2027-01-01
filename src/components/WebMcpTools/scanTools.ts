import type { ContentRow } from '@/hooks/useDiskContent';
import { canFindLost, lostKey } from '@/hooks/useDiskLost';
import type { DiskImage } from '@/contexts/DiskContext/DiskContext';
import type { TabScan } from '@/contexts/YaraContext/YaraContext';
import type { DiskQueryRow } from '@/types/worker/analysis.worker.types';
import type { YaraMatch } from '@/types/yara';
import { MAX_MATCHES } from '@/utils/byteSearch';
import { hasStoredHash, unsearchedPartitions } from '@/utils/diskImage';
import { diskReach } from '@/utils/diskReach';
import { findAll } from '@/utils/findAll';
import { matchText } from '@/utils/matchText';
import { num } from '@/utils/webMcp';
import {
  AGAIN,
  CHANGES_VIEW,
  createPending,
  follow,
  imageArg,
  json,
  partitionArg,
  patternsOf,
  READ_ONLY,
  settled,
  startArg,
  tabArg,
  type AppState,
  type Resolvers,
  type ToolDefinition,
} from './toolTypes';

const MAX_ROWS = 200;
const MAX_FILES = 100;
/** 규칙의 문자열 하나에서 돌려주는 최대 위치 수 */
const MAX_PLACES = 20;
/** 에이전트가 준 규칙의 이름 (사용자가 불러온 규칙 파일과 함께 화면에 보임) */
const AGENT_RULES = 'agent.yar';
/** 북마크의 메모가 사람이 쓴 것으로 보이지 않게 */
const AGENT_NOTE = '[AI] ';

const stopArg = {
  type: 'boolean',
  description: 'Stop the running job instead',
};
const flags = ({ entry }: Pick<DiskQueryRow, 'entry'>) => ({
  ...(entry.deleted && { deleted: true }),
  ...(entry.overwritten && { overwritten: true }),
  ...(entry.doubt && { contentUncertain: true }),
});

const matchJson = (m: YaraMatch) => ({
  rule: m.rule,
  ruleFile: m.source,
  ...(m.tags.length && { tags: m.tags }),
  ...(m.meta.length && { meta: Object.fromEntries(m.meta) }),
  strings: m.strings.map(({ id, places, capped }) => ({
    id,
    offsets: places.slice(0, MAX_PLACES).map((p) => p.offset),
    ...((places.length > MAX_PLACES || capped) && {
      count: `${places.length}${capped ? ' or more' : ''}`,
    }),
  })),
});

const PROBLEMS = {
  tooLarge: 'too large to scan (over 256 MB)',
  timeout: 'the rules took too long on this file',
  unreadable: 'could not be read',
  failed: 'the scan failed',
} as const;

/** 디스크 전체를 읽는 일들과 북마크: 화면의 기능을 그대로 쓰므로 진행과 결과가 사용자에게도 보임 */
export function createScanTools(
  state: () => AppState,
  resolve: Resolvers
): ToolDefinition[] {
  const pending = createPending();

  /** 쓸 규칙을 준비 (에이전트가 준 것은 사용자의 규칙에 더함) */
  const prepareRules = async (text: unknown) => {
    const { yara } = state();
    const given = typeof text === 'string' && text.trim() ? text : undefined;
    const old = yara.rules.find((r) => r.name === AGENT_RULES);
    if (given && old?.text !== given) {
      if (
        [
          ...Object.values(yara.imageScans),
          ...Object.values(yara.tabScans),
        ].some((s) => s.status === 'running')
      )
        throw new Error(
          'A YARA scan is running; changing the rules would stop it. Wait for it, or call with stop=true first.'
        );
      await yara.addRules([new File([given], AGENT_RULES)]);
    }
    if (!(await settled(() => state().yara.preparing)))
      throw new Error('ICE is still preparing the rules. Try again shortly.');
    const now = state().yara;
    if (now.failed) throw new Error('The YARA engine could not be loaded.');
    const mine = now.rules.find((r) => r.name === AGENT_RULES);
    if (given && mine?.error)
      throw new Error(`The rules do not compile: ${mine.error}`);
    if (!now.ready)
      throw new Error(
        'No usable YARA rules. Pass "rules", or ask the user to load a rule file in ICE.'
      );
    return now.rules
      .filter((r) => !r.error)
      .map((r) => r.name)
      .join(', ');
  };

  /** 내용 검색을 시작할 때 이미지 안에서 볼 수 있던 것 */
  const seen = new Map<string, string>();
  const reach = (image: DiskImage) => diskReach(image, state().disk.losts);

  const yaraImage = async (args: Record<string, unknown>) => {
    const { image } = resolve.image(args.image);
    const { key } = image;
    const scan = () => state().yara.imageScans[key];
    if (args.stop === true) {
      state().yara.cancelImage(key);
      return 'Stopped.';
    }
    const target = typeof args.path === 'string' ? args.path : '';
    const running = scan()?.status === 'running';
    if (running && scan().target !== target)
      throw new Error(
        `Another YARA scan of this image is running (path "${scan().target}"). Wait for it, or call with stop=true first.`
      );
    const job = `yara|${key}|${target}`;
    const { status } = scan() ?? {};
    pending.check(
      job,
      status === 'running' || status === 'done',
      status === 'failed'
    );
    const rules = await prepareRules(args.rules);
    const ready =
      running ||
      (scan()?.status === 'done' &&
        scan().target === target &&
        scan().reach === reach(image));
    const done = await follow(
      scan,
      (now) => now.status === 'running',
      ready
        ? undefined
        : () =>
            state().yara.scanImage(key, target, () =>
              findAll(state().disk.query, image, {
                view: 'search',
                text: target,
                kind: 'file',
                sort: 'path',
                timeZone: 'utc',
              })
            )
    );
    const now = scan();
    if (!done) {
      pending.add(job);
      return json({
        status: 'running',
        filesDone: now?.done ?? 0,
        files: now?.total ?? 0,
        matchedSoFar: now?.hits.length ?? 0,
        next: AGAIN,
      });
    }
    if (!now || now.target !== target || now.status === 'cancelled')
      throw new Error('The scan was cancelled in ICE.');
    if (now.status === 'failed')
      throw new Error('ICE could not finish the scan of this image.');
    const start = num(args.start, 0, 0, Number.MAX_SAFE_INTEGER);
    const page = now.hits.slice(start, start + MAX_FILES);
    const latest = resolve.image(args.image).image;
    const changed = now.reach !== reach(latest);
    return json({
      status: 'done',
      image: image.file.name,
      rules,
      scanned: now.done - now.skipped.length,
      matchedFiles: now.hits.length,
      ...((now.incomplete || changed) && {
        warning: [
          now.incomplete &&
            'Some folders or partitions could not be read, so files may be missing from the scan.',
          changed &&
            'The visible files changed during the scan (a volume was unlocked or deleted folders were found); call again to scan them too.',
        ]
          .filter(Boolean)
          .join(' '),
      }),
      ...(now.skipped.length && {
        notScanned: {
          count: now.skipped.length,
          first: now.skipped.slice(0, MAX_PLACES).map(({ row, problem }) => ({
            partition: row.partition,
            path: row.entry.path,
            reason: PROBLEMS[problem],
          })),
        },
      }),
      ...(start + page.length < now.hits.length && {
        next: `Call again with start=${start + page.length} for more.`,
      }),
      files: page.map(({ row, matches }) => ({
        partition: row.partition,
        path: row.entry.path,
        size: row.entry.size,
        ...flags(row),
        matches: matches.map(matchJson),
      })),
    });
  };

  const yaraTab = async (args: Record<string, unknown>) => {
    const { key, data } = resolve.tab(args.tab);
    if (args.stop === true) {
      state().yara.cancelTab(key);
      return 'Stopped.';
    }
    const scan = (): TabScan | undefined => state().yara.tabScans[key];
    const job = `yara|${key}`;
    pending.check(job, !!scan(), false);
    const rules = await prepareRules(args.rules);
    const old = scan();
    const done = await follow(
      scan,
      (now) => now.status === 'running',
      !old || old.status === 'problem'
        ? () => state().yara.scanTab(key, data.file)
        : undefined
    );
    const now = scan();
    if (!done) {
      pending.add(job);
      return json({ status: 'running', next: AGAIN });
    }
    if (!now) throw new Error('The scan was cancelled in ICE.');
    if (now.status === 'problem')
      throw new Error(
        `${data.fileInfo.name} was not scanned: ${PROBLEMS[now.problem]}.`
      );
    return json({
      status: 'done',
      file: data.fileInfo.name,
      rules,
      matches: now.status === 'done' ? now.matches.map(matchJson) : [],
    });
  };

  return [
    {
      name: 'ice_disk_content',
      description: `Search the content of a whole disk image for text or hex: live files, deleted files, unallocated space, file slack and space outside partitions, including compressed and fragmented files. Use it for indicators such as IP addresses, domains, commands or file signatures. Reads the whole disk (minutes for large images), so it returns "running" with a percentage until it is done; call again with the same arguments. Encrypted content and content compressed by the file itself (ZIP, Office) is not found. ICE keeps one content search per image, so this replaces the results the user sees there. To see a match in context, use ice_read_hex with "image" and the disk offset, or ice_disk_open and the file offset. At most ${MAX_ROWS} rows per call. If "warning" is present, matches may be missing.`,
      inputSchema: {
        type: 'object',
        properties: {
          image: imageArg,
          pattern: {
            type: 'string',
            description:
              'Text such as "10.0.0.5" (found in UTF-8, UTF-16LE, CP949 and CP1252), or hex such as "4D 5A ?? 00" (? is a wildcard digit)',
          },
          encoding: {
            type: 'string',
            enum: ['text', 'hex'],
            description: 'Default text',
          },
          ignoreCase: {
            type: 'boolean',
            description: 'Case-insensitive text search',
          },
          start: startArg,
          stop: stopArg,
        },
        required: ['pattern'],
      },
      annotations: CHANGES_VIEW,
      async execute(args) {
        const { image, info } = resolve.image(args.image);
        const { key } = image;
        const content = () => state().disk.contents[key];
        const { query, patterns } = patternsOf(args);
        const hex = args.encoding === 'hex';
        // 화면의 검색 칸이 만드는 것과 같은 값 (같은 검색이면 결과를 함께 씀)
        const id = `${hex ? 'hex' : 'text'}:${!hex && !args.ignoreCase}:${query}`;
        const mine = () => content()?.id === id;
        const busy = () =>
          ['reading', 'locating'].includes(content()?.status ?? '');
        if (args.stop === true) {
          if (mine()) state().disk.cancelContent(key);
          return 'Stopped.';
        }
        if (busy() && !mine())
          throw new Error(
            `Another content search of this image is running ("${content().query}"). Wait for it, or stop it by calling with its pattern and stop=true.`
          );
        const start = num(args.start, 0, 0, Number.MAX_SAFE_INTEGER);
        const job = `content|${key}|${id}`;
        const status = mine() ? content().status : undefined;
        pending.check(job, busy() || status === 'done', status === 'failed');
        // 삭제된 폴더를 더 찾았으면, 앞의 결과에는 그 파일의 이름이 없음
        const fresh = (seen.get(job) ?? diskReach(image, {})) === reach(image);
        const old = mine() ? content() : undefined;
        const begin =
          old && busy()
            ? undefined
            : old?.status !== 'done' || !fresh
              ? () => state().disk.findContent(key, { query, id, patterns })
              : // 최대 개수에서 멈춘 검색을 이어서
                old.next && start >= old.rows.length
                ? () => state().disk.findContent(key, old, old)
                : undefined;
        if (begin) seen.set(job, reach(image));
        const done = await follow(
          () => (mine() ? content() : undefined),
          busy,
          begin
        );
        const now = content();
        if (!done) {
          pending.add(job);
          return json({
            status: 'running',
            percent: mine() ? now.percent : 0,
            foundSoFar: mine() ? now.rows.length : 0,
            next: AGAIN,
          });
        }
        if (!mine() || now.status === 'cancelled')
          throw new Error('The search was cancelled in ICE.');
        if (now.status === 'failed')
          throw new Error('ICE could not finish reading this image.');
        const names = (list: typeof info.partitions) =>
          list.map((p) => p.index).join(', ');
        const { partitions } = info;
        const unread = now.failed + now.unread;
        const rawOnly = unsearchedPartitions(info);
        const mixed = partitions.filter((p) => p.mixed);
        const missing = [
          now.damaged && `${now.damaged} bytes are damaged and were not read`,
          unread && `${unread} folders or files could not be read`,
          now.capped &&
            'compressed or fragmented files had too many matches, so only some are listed',
          rawOnly.length &&
            `partitions ${names(rawOnly)} have no readable filesystem, so only their raw bytes were searched`,
          mixed.length &&
            `partitions ${names(mixed)} are not fully encrypted, so matches in their unallocated space may be missing`,
        ].filter(Boolean);
        const page = now.rows.slice(start, start + MAX_ROWS);
        const area = ({ spot }: ContentRow) =>
          !spot
            ? 'unknown'
            : {
                free: 'unallocated space (may be deleted content)',
                used: unread
                  ? 'allocated, but the file could not be confirmed'
                  : 'allocated, not in a file (folder or system area)',
                unknown: 'unknown',
                outside: 'outside partitions',
              }[spot.use];
        const end = start + page.length;
        return json({
          status: 'done',
          image: image.file.name,
          total: now.rows.length,
          ...(missing.length && { warning: `${missing.join('; ')}.` }),
          ...((end < now.rows.length || now.next) && {
            next: `Call again with start=${end} for more${end < now.rows.length ? '' : ` (the search paused at ${MAX_MATCHES} matches and will continue)`}.`,
          }),
          rows: page.map((r) => {
            const { before, match, after } = matchText(r.match);
            const o = r.owner;
            const partition = o?.partition ?? r.spot?.partition;
            return {
              ...(r.disk !== undefined && { diskOffset: r.disk }),
              ...(partition !== undefined && partition >= 0 && { partition }),
              ...(o
                ? {
                    path: o.entry.path,
                    ...(o.inRecord
                      ? { place: 'MFT record of the file' }
                      : o.slack
                        ? { place: 'slack space after the end of the file' }
                        : o.packed
                          ? { place: 'compressed bytes of the file' }
                          : { fileOffset: o.offset }),
                    ...flags(o),
                  }
                : { area: area(r) }),
              encoding: r.match.encoding,
              text: `${before}[${match}]${after}`,
            };
          }),
        });
      },
    },
    {
      name: 'ice_yara',
      description: `Scan with YARA rules (the official YARA-X engine): every file inside a disk image, deleted ones included, when "image" is given; otherwise one open file. Rules in "rules" are added to the rules the user loaded in ICE, and all of them are used. New rules clear the YARA results shown in ICE. Scanning an image can take minutes, so it returns "running" until it is done; call again with the same arguments. A match is a lead, not proof. Unallocated space is not scanned (use ice_disk_content). At most ${MAX_FILES} files per call.`,
      inputSchema: {
        type: 'object',
        properties: {
          rules: {
            type: 'string',
            description:
              'YARA rule source. Omit to use the rules already loaded in ICE.',
          },
          image: {
            type: 'string',
            description:
              'Disk image key or file name from ice_disk_list, to scan the files inside it',
          },
          path: {
            type: 'string',
            description:
              'With "image" only: scan only files whose name contains this or matches this * ? pattern. With a "/", matches the path instead (for example /Users/).',
          },
          tab: {
            ...tabArg,
            description:
              'Tab key or file name from ice_list_files, to scan one open file. Omit both "image" and "tab" to use the file currently shown.',
          },
          start: startArg,
          stop: stopArg,
        },
      },
      annotations: CHANGES_VIEW,
      async execute(args) {
        if (args.image && args.tab)
          throw new Error('Pass either "image" or "tab", not both.');
        if (args.path && !args.image)
          throw new Error('"path" needs "image" (see ice_disk_list).');
        return args.image ? yaraImage(args) : yaraTab(args);
      },
    },
    {
      name: 'ice_disk_verify',
      description:
        'Check the integrity of an E01 image: hash the whole decompressed disk and compare it with the MD5/SHA1 recorded at acquisition. Reads the whole image (minutes for large ones), so it returns "running" with a percentage until it is done; call again with the same arguments. The recorded hash is inside the same E01, so also compare the result with the acquisition report. For a raw image, use ice_hash on its tab.',
      inputSchema: {
        type: 'object',
        properties: { image: imageArg, stop: stopArg },
      },
      annotations: READ_ONLY,
      async execute(args) {
        const { image, info } = resolve.image(args.image);
        const { key } = image;
        if (info.format !== 'ewf')
          throw new Error(
            `${image.file.name} is a raw image with no recorded hash. Use ice_hash on its tab and compare with the acquisition report.`
          );
        const check = () => state().disk.verifications[key];
        if (args.stop === true) {
          state().disk.cancelVerify(key);
          return 'Stopped.';
        }
        const job = `verify|${key}`;
        const old = check();
        pending.check(
          job,
          !!old && old.status !== 'failed',
          old?.status === 'failed'
        );
        const done = await follow(
          check,
          (now) => now.status === 'running',
          !old || old.status === 'failed'
            ? () => state().disk.verify(key)
            : undefined
        );
        const now = check();
        if (!done) {
          pending.add(job);
          return json({
            status: 'running',
            percent: now?.status === 'running' ? now.percent : 0,
            next: AGAIN,
          });
        }
        if (!now) throw new Error('The check was cancelled in ICE.');
        if (!('md5' in now))
          throw new Error(
            'The image could not be read to the end, so it was not verified. This is not a mismatch.'
          );
        return json({
          image: image.file.name,
          result: {
            match: 'match: the disk data is the same as when it was acquired',
            mismatch: 'MISMATCH: the disk data differs from the recorded hash',
            noHash:
              'no hash is recorded in this E01, so there is no comparison',
          }[now.status],
          ...(hasStoredHash(info.info) && {
            recorded: { md5: info.info?.MD5, sha1: info.info?.SHA1 },
          }),
          computed: { md5: now.md5, sha1: now.sha1 },
          ...(now.damaged && {
            warning:
              'Damaged parts of the E01 were read as zeros for this hash.',
          }),
        });
      },
    },
    {
      name: 'ice_disk_find_lost',
      description:
        'Find folders left in the unallocated space of a FAT or exFAT partition, for example files from before a quick format. Reads the whole partition, so it returns "running" until it is done; call again with the same arguments. What it finds is listed under /$OrphanFiles (use ice_disk_list and ice_disk_search). Content of these files is often uncertain; see "contentDoubt".',
      inputSchema: {
        type: 'object',
        properties: {
          image: imageArg,
          partition: partitionArg,
          stop: stopArg,
        },
      },
      annotations: CHANGES_VIEW,
      async execute(args) {
        const { image, info } = resolve.image(args.image);
        const part = resolve.partition(info, args.partition);
        if (!canFindLost(part.fs))
          throw new Error(
            `Partition ${part.index} is ${part.fs}; this search supports FAT and exFAT only.`
          );
        const lost = () => state().disk.losts[lostKey(image.key, part.index)];
        if (args.stop === true) {
          state().disk.cancelLost(image.key, part.index);
          return 'Stopped.';
        }
        const job = `lost|${image.key}|${part.index}`;
        const old = lost();
        pending.check(
          job,
          old?.status === 'running' || old?.status === 'done',
          old?.status === 'failed'
        );
        const done = await follow(
          lost,
          (now) => now.status === 'running',
          old && ['running', 'done'].includes(old.status)
            ? undefined
            : () => state().disk.findLost(image.key, part.index)
        );
        const now = lost();
        if (!done) {
          pending.add(job);
          return json({
            status: 'running',
            percent: now?.total ? Math.floor((now.read / now.total) * 100) : 0,
            next: AGAIN,
          });
        }
        if (now.status === 'cancelled')
          throw new Error('The search was cancelled in ICE.');
        if (now.status === 'failed')
          throw new Error('ICE could not finish reading this partition.');
        return json({
          status: 'done',
          partition: part.index,
          folders: now.folders,
          files: now.files,
          ...(now.partial && {
            warning: 'Some folders were read only in part.',
          }),
          ...(now.folders > 0 && {
            next: 'List them with ice_disk_list, path "/$OrphanFiles".',
          }),
        });
      },
    },
    {
      name: 'ice_bookmark_add',
      description: `Bookmark an open file, or a byte range in it, with a note. Bookmarks go into the user's report with the file's path, times and hashes (files over 256 MB are hashed only when the user asks for it in ICE). The note is marked "${AGENT_NOTE.trim()}" so the reader knows an AI wrote it. Write only what the evidence shows.`,
      inputSchema: {
        type: 'object',
        properties: {
          tab: tabArg,
          note: {
            type: 'string',
            description: 'Why this matters, in the language of the user',
          },
          offset: {
            type: 'integer',
            minimum: 0,
            description: 'Start of the range. Omit to bookmark the whole file.',
          },
          length: {
            type: 'integer',
            minimum: 1,
            description: 'Bytes in the range (default 1)',
          },
        },
        required: ['note'],
      },
      annotations: CHANGES_VIEW,
      async execute(args) {
        const { key, data } = resolve.tab(args.tab);
        const note = String(args.note ?? '').trim();
        if (!note) throw new Error('"note" is empty.');
        let range: { offset: number; length: number } | undefined;
        if (args.offset !== undefined && args.offset !== null) {
          const offset = num(args.offset, 0, 0, Number.MAX_SAFE_INTEGER);
          if (offset >= data.file.size)
            throw new Error(
              `Offset is beyond the file size (${data.file.size})`
            );
          const length = num(args.length, 1, 1, data.file.size - offset);
          range = { offset, length };
        }
        const result = await state().bookmarks.add(range, {
          tab: key,
          note: AGENT_NOTE + note,
        });
        if (result === 'exists')
          throw new Error('This file or range is already bookmarked.');
        if (result !== 'added')
          throw new Error(`${data.fileInfo.name} could not be read.`);
        return `Bookmarked ${data.fileInfo.name}${range ? ` at offset ${range.offset}, ${range.length} byte(s)` : ''}. The user can edit it and save the report in the Notes tab.`;
      },
    },
    {
      name: 'ice_bookmark_list',
      description:
        'List the bookmarks in ICE (by the user and by you): file, place in the disk image, range, note and hashes.',
      inputSchema: { type: 'object', properties: {} },
      annotations: READ_ONLY,
      async execute() {
        const { bookmarks } = state().bookmarks;
        return json(
          bookmarks.map((b) => ({
            file: b.file.name,
            size: b.file.size,
            ...(b.disk && {
              image: b.disk.image,
              partition: b.disk.partition.index,
              path: b.disk.path,
              ...(b.disk.within && {
                insideOf: b.disk.within.map((p) => ({
                  image: p.image,
                  partition: p.partition.index,
                  path: p.path,
                })),
              }),
              ...(b.disk.deleted && { deleted: true }),
            }),
            ...(b.range && {
              offset: b.range.offset,
              length: b.range.length,
            }),
            note: b.note,
            added: b.added,
            ...(b.hashes && { md5: b.hashes.md5, sha256: b.hashes.sha256 }),
            ...(b.changed && {
              warning: 'the content differs from when it was bookmarked',
            }),
          }))
        );
      },
    },
  ];
}
