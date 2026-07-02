'use client';

/**
 * ReviewerXPVisual — Reviewer Experience prototype
 *
 * Halo-spec rewrite. All UI built from Halo components + bare MUI primitives.
 * Data lives in ./data — this file is purely presentation + state.
 */

import {
  faArrowDownToLine,
  faArrowLeft,
  faArrowRight,
  faArrowUpFromBracket,
  faArrowUpRightFromSquare,
  faChartBar,
  faCheck,
  faChevronDown,
  faChevronRight,
  faChevronUp,
  faCircle,
  faCircleInfo,
  faEllipsisVertical,
  faCircleCheck,
  faComments,
  faFile,
  faFileLines,
  faFlag,
  faFolder,
  faFolderOpen,
  faHeart,
  faList,
  faPlus,
  faSparkles,
  faStar,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Card,
  Divider,
  GlobalStyles,
  Paper,
  Stack,
  Typography,
  alpha,
} from '@mui/material';
import { useEffect, useMemo, useRef, useState } from 'react';

import { DatasitePrototypeShell } from '~/shared';
import {
  HaloButton,
  HaloChip,
  HaloDialog,
  HaloEmptyState,
  HaloIconButton,
  HaloMenu,
  HaloMenuItem,
  HaloProgress,
  HaloSelect,
  HaloTextField,
  HaloTooltip,
} from '~/theme/halo/components';

import {
  BIG_DEAL_ACTIVE_IDS,
  BIG_DEAL_DOCS,
  BIG_DEAL_SEED_ANNOTATIONS,
  BIG_DEAL_TREE,
  FILE_COLOR_MAP,
  FILE_ICON_MAP,
  addedAtToSortKey,
  categoryMeta,
  getDocIndexMap,
  getRichTextParagraphs,
  type Annotation,
  type DashDoc,
  type DashFolderNode,
  type DashTreeNode,
  type Page,
  type SortBy,
  type ViewerDoc,
} from './data';

// ── Helpers ─────────────────────────────────────────────────────────────────

function docToViewer(d: DashDoc): ViewerDoc {
  return { id: d.id, name: d.name, fileType: d.fileType, pages: d.pages, size: `${d.sizeMb} MB` };
}

function sortDocs(docs: DashDoc[], sortBy: SortBy, indexMap: Map<string, string>, readSet: Set<string>): DashDoc[] {
  const copy = docs.slice();
  switch (sortBy) {
    case 'index':
      return copy.sort((a, b) => (indexMap.get(a.id) ?? '').localeCompare(indexMap.get(b.id) ?? '', undefined, { numeric: true }));
    case 'dateNewest':
      return copy.sort((a, b) => addedAtToSortKey(a.addedAt) - addedAtToSortKey(b.addedAt));
    case 'dateOldest':
      return copy.sort((a, b) => addedAtToSortKey(b.addedAt) - addedAtToSortKey(a.addedAt));
    case 'fileType':
      return copy.sort((a, b) => a.fileType.localeCompare(b.fileType));
    case 'unread':
      return copy.sort((a, b) => Number(readSet.has(a.id)) - Number(readSet.has(b.id)));
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return copy;
  }
}

// ── Constants ───────────────────────────────────────────────────────────────

const LEFT_RAIL_WIDTH = 360;

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: 'dateNewest', label: 'New to old' },
  { value: 'dateOldest', label: 'Old to new' },
  { value: 'name', label: 'Alphabetical' },
  { value: 'unread', label: 'Unread' },
];

const CATEGORY_FILTERS = Object.keys(categoryMeta);

// ── Subcomponents ───────────────────────────────────────────────────────────

interface IndexRailProps {
  docs: DashDoc[];
  tree: DashFolderNode[];
  selectedDocId: string | null;
  onSelectDoc: (doc: ViewerDoc) => void;
  readDocIds: Set<string>;
  favoriteDocIds: Set<string>;
  annotations: Annotation[];
  open: boolean;
  onToggle: () => void;
  onToggleRead: (docId: string) => void;
  onToggleFavorite: (docId: string) => void;
  onViewQuestions: () => void;
  onAskQuestion: () => void;
}

function IndexRail({ docs, tree, selectedDocId, onSelectDoc, readDocIds, favoriteDocIds, annotations, open, onToggle, onToggleRead, onToggleFavorite, onViewQuestions, onAskQuestion }: IndexRailProps) {
  const [view, setView] = useState<'categories' | 'index' | 'favourites'>('categories');
  const [sortBy, setSortBy] = useState<SortBy>('dateNewest');
  const [filterCats, setFilterCats] = useState<Set<string>>(new Set());
  const [viewMenuAnchor, setViewMenuAnchor] = useState<HTMLElement | null>(null);
  const [vizExpanded, setVizExpanded] = useState(false);
  const [showTopFade, setShowTopFade] = useState(false);
  const [showBottomFade, setShowBottomFade] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);

  const handleListScroll = () => {
    const el = listRef.current;
    if (!el) return;
    setShowTopFade(el.scrollTop > 4);
    setShowBottomFade(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };

  const indexMap = useMemo(() => getDocIndexMap(tree), [tree]);
  const docById = useMemo(() => new Map(docs.map((d) => [d.id, d])), [docs]);

  const visibleDocs = useMemo(() => {
    const filtered = view === 'favourites'
      ? docs.filter((d) => favoriteDocIds.has(d.id))
      : filterCats.size > 0 ? docs.filter((d) => filterCats.has(d.category)) : docs;
    return sortDocs(filtered, sortBy, indexMap, readDocIds);
  }, [docs, view, favoriteDocIds, filterCats, sortBy, indexMap, readDocIds]);

  const questionDocIds = useMemo(() => new Set(annotations.map((a) => a.docId)), [annotations]);

  const categoryStats = useMemo(() =>
    Array.from(
      docs.reduce((acc, d) => {
        if (!acc.has(d.category)) acc.set(d.category, { total: 0, read: 0 });
        const entry = acc.get(d.category)!;
        entry.total++;
        if (readDocIds.has(d.id)) entry.read++;
        return acc;
      }, new Map<string, { total: number; read: number }>())
    ),
    [docs, readDocIds]
  );

  const totalRead = useMemo(() => docs.filter((d) => readDocIds.has(d.id)).length, [docs, readDocIds]);

  if (!open) {
    return (
      <Box sx={{ width: 40, flexShrink: 0, borderRight: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'center', pt: 1, bgcolor: 'var(--proto-card-bg)' }}>
        <HaloTooltip title="Open index">
          <HaloIconButton size="small" onClick={onToggle}>
            <FontAwesomeIcon icon={faList} />
          </HaloIconButton>
        </HaloTooltip>
      </Box>
    );
  }

  return (
    <Card variant="outlined" sx={{ width: LEFT_RAIL_WIDTH, flexShrink: 0, borderRadius: 2, display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%', bgcolor: 'var(--proto-card-bg)' }}>
      {/* Top sections — 24px padding around edges, 12px bottom padding */}
      <Stack spacing={3} sx={{ pt: 3, px: 3, pb: 1.5 }}>

        {/* Header + visualization — kept in one Box so internal spacing isn't subject to Stack gap */}
        <Box>
        <Typography variant="h5">
          Project Lighthouse
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
          Documents
        </Typography>

        {/* Progress visualization */}
        <Box sx={{ mt: 0.75 }}>
          {/* Stacked bar — always visible */}
          <Stack direction="row" alignItems="center" sx={{ mb: vizExpanded ? 2 : 0 }}>
            <Box
              onClick={() => { if (filterCats.size > 0) setFilterCats(new Set()); }}
              sx={{ flex: 1, height: 8, display: 'flex', borderRadius: 1, overflow: 'hidden', cursor: filterCats.size > 0 ? 'pointer' : 'default' }}
            >
              {categoryStats.map(([cat, { total, read }]) => (
                <Box key={cat} sx={{ flex: total, display: 'flex', overflow: 'hidden' }}>
                  <Box sx={{ flex: read, bgcolor: categoryMeta[cat]?.color ?? 'text.secondary' }} />
                  <Box sx={{ flex: Math.max(total - read, 0), bgcolor: categoryMeta[cat]?.color ?? 'text.secondary', opacity: 0.18 }} />
                </Box>
              ))}
            </Box>
            <Typography variant="caption" sx={{ width: 40, textAlign: 'right', color: 'text.secondary', flexShrink: 0, fontVariantNumeric: 'tabular-nums', ml: '4px' }}>
              {totalRead}/{docs.length}
            </Typography>
            <Box sx={{ width: 28, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <HaloTooltip title={vizExpanded ? 'Collapse' : 'Expand'}>
                <HaloIconButton size="small" onClick={() => setVizExpanded(!vizExpanded)}>
                  <FontAwesomeIcon icon={vizExpanded ? faChevronUp : faChevronDown} style={{ fontSize: 10 }} />
                </HaloIconButton>
              </HaloTooltip>
            </Box>
          </Stack>

          {/* Per-category breakdown — shown when expanded */}
          {vizExpanded && categoryStats.map(([cat, { total, read }]) => {
            const isSelected = filterCats.has(cat);
            const catColor = categoryMeta[cat]?.color ?? 'text.secondary';
            return (
              <Box key={cat} sx={{ mb: 1, cursor: 'pointer' }} onClick={() => {
                setFilterCats((prev) => {
                  const next = new Set(prev);
                  if (next.has(cat)) next.delete(cat); else next.add(cat);
                  return next;
                });
              }}>
                <Stack direction="row" alignItems="center" sx={{ mb: 0.4 }}>
                  <Typography variant="caption" sx={{ flex: 1, color: isSelected ? catColor : 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cat}
                  </Typography>
                  <Typography variant="caption" sx={{ width: 40, textAlign: 'right', color: 'text.secondary', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
                    {read}/{total}
                  </Typography>
                  <Box sx={{ width: 28, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: isSelected ? 'text.primary' : 'text.disabled', fontSize: 10 }}>
                    <FontAwesomeIcon icon={isSelected ? faCheck : faCircle} />
                  </Box>
                </Stack>
                <Box sx={{ height: 3, bgcolor: 'action.hover', borderRadius: 2, overflow: 'hidden' }}>
                  <Box sx={{ height: '100%', width: `${(read / total) * 100}%`, bgcolor: catColor, borderRadius: 2, transition: 'width 0.3s ease' }} />
                </Box>
              </Box>
            );
          })}
        </Box>
        </Box>

        {/* View chip + menu */}
        <Box>
        <HaloChip
          label={view === 'categories' ? 'Categories' : view === 'index' ? 'Index' : 'Favourites'}
          onClick={(e) => setViewMenuAnchor(e.currentTarget)}
          onDelete={(e) => setViewMenuAnchor(e.currentTarget)}
          deleteIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
          size="small"
          variant="outlined"
        />
        <HaloMenu
          anchorEl={viewMenuAnchor}
          open={Boolean(viewMenuAnchor)}
          onClose={() => setViewMenuAnchor(null)}
        >
          <Box sx={{ px: 2, py: 0.75 }}>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>
              View
            </Typography>
          </Box>
          {(['categories', 'index', 'favourites'] as const).map((v) => (
            <HaloMenuItem key={v} onClick={() => { setView(v); setViewMenuAnchor(null); }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: '100%', minWidth: 180 }}>
                <span>{v === 'categories' ? 'Categories' : v === 'index' ? 'Index' : 'Favourites'}</span>
                {view === v && <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />}
              </Stack>
            </HaloMenuItem>
          ))}
          {view === 'categories' && (
            <>
              <Divider sx={{ my: 0.5 }} />
              <Box sx={{ px: 2, py: 0.75 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  Sort
                </Typography>
              </Box>
              {SORT_OPTIONS.map((o) => (
                <HaloMenuItem key={o.value} onClick={() => { setSortBy(o.value as SortBy); setViewMenuAnchor(null); }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: '100%', minWidth: 180 }}>
                    <span>{o.label}</span>
                    {sortBy === o.value && <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />}
                  </Stack>
                </HaloMenuItem>
              ))}
            </>
          )}
        </HaloMenu>
        </Box>

      </Stack>

      {/* Doc list */}
      <Box sx={{ flex: 1, position: 'relative', minHeight: 0 }}>
        {showTopFade && (
          <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 48, background: 'linear-gradient(to bottom, var(--proto-card-bg) 0%, transparent 100%)', zIndex: 1, pointerEvents: 'none' }} />
        )}
        {showBottomFade && (
          <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 64, background: 'linear-gradient(to top, var(--proto-card-bg) 0%, transparent 100%)', zIndex: 1, pointerEvents: 'none' }} />
        )}
        <Box ref={listRef} onScroll={handleListScroll} sx={{ height: '100%', overflowY: 'auto', pb: 2 }}>
        {view === 'index'
          ? tree.map((node) => (
              <TreeFolder
                key={node.id}
                node={node}
                depth={0}
                docById={docById}
                indexMap={indexMap}
                selectedDocId={selectedDocId}
                onSelectDoc={onSelectDoc}
                readDocIds={readDocIds}
                favoriteDocIds={favoriteDocIds}
                questionDocIds={questionDocIds}
                filterCats={filterCats}
                onToggleRead={onToggleRead}
                onToggleFavorite={onToggleFavorite}
                onViewQuestions={onViewQuestions}
                onAskQuestion={onAskQuestion}
              />
            ))
          : visibleDocs.map((doc) => (
              <DocRow
                key={doc.id}
                doc={doc}
                indexStr={indexMap.get(doc.id) ?? ''}
                selected={selectedDocId === doc.id}
                onSelect={() => onSelectDoc(docToViewer(doc))}
                unread={!readDocIds.has(doc.id)}
                hasQuestions={questionDocIds.has(doc.id)}
                favorite={favoriteDocIds.has(doc.id)}
                indent={0}
                onToggleRead={() => onToggleRead(doc.id)}
                onToggleFavorite={() => onToggleFavorite(doc.id)}
                onViewQuestions={onViewQuestions}
                onAskQuestion={onAskQuestion}
              />
            ))}
        </Box>
      </Box>
    </Card>
  );
}

interface DocRowProps {
  doc: DashDoc;
  indexStr: string;
  selected: boolean;
  unread: boolean;
  hasQuestions: boolean;
  favorite: boolean;
  indent: number;
  onSelect: () => void;
  onToggleRead: () => void;
  onToggleFavorite: () => void;
  onViewQuestions: () => void;
  onAskQuestion: () => void;
}

function DocRow({ doc, indexStr, selected, unread, hasQuestions, favorite, indent, onSelect, onToggleRead, onToggleFavorite, onViewQuestions, onAskQuestion }: DocRowProps) {
  const [hovered, setHovered] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const sectionLabel = (text: string) => (
    <Box sx={{ px: 2, pt: 1, pb: 0.5 }}>
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>
        {text}
      </Typography>
    </Box>
  );

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1}
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        pl: 3 + indent * 1.5,
        pr: 3,
        py: 0.75,
        cursor: 'pointer',
        bgcolor: selected ? 'action.selected' : 'transparent',
        '&:hover': { bgcolor: selected ? 'action.selected' : 'action.hover' },
      }}
    >
      <Box sx={{ width: 16, color: 'text.secondary', fontSize: 14, flexShrink: 0, textAlign: 'center' }}>
        <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} style={{ color: FILE_COLOR_MAP[doc.fileType] }} />
      </Box>
      <Typography
        variant="body2"
        sx={{ flex: 1, fontWeight: unread ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
      >
        {doc.name}
      </Typography>

      {/* Right slot — fixed 28px wide, vertically centred, matches category viz rows */}
      <Box sx={{ width: 28, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
        {!hovered && (
          <>
            {favorite && <FontAwesomeIcon icon={faStar} style={{ color: '#EF601A', fontSize: 11 }} />}
            {hasQuestions && <FontAwesomeIcon icon={faComments} style={{ color: '#5C6AA6', fontSize: 11 }} />}
          </>
        )}
        {hovered && (
          <HaloIconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }}
          >
            <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
          </HaloIconButton>
        )}
      </Box>

      <HaloMenu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Actions ── */}
        {sectionLabel('Make it happen')}
        <HaloMenuItem icon={<FontAwesomeIcon icon={faSparkles} />} onClick={() => setMenuAnchor(null)}>
          Summarise
        </HaloMenuItem>
        <HaloMenuItem icon={<FontAwesomeIcon icon={faArrowDownToLine} />} onClick={() => setMenuAnchor(null)}>
          Download
        </HaloMenuItem>
        <HaloMenuItem
          icon={<FontAwesomeIcon icon={unread ? faCircleCheck : faCircle} />}
          onClick={() => { onToggleRead(); setMenuAnchor(null); }}
        >
          {unread ? 'Mark as read' : 'Mark as unread'}
        </HaloMenuItem>
        <HaloMenuItem
          icon={<FontAwesomeIcon icon={faHeart} />}
          onClick={() => { onToggleFavorite(); setMenuAnchor(null); }}
        >
          {favorite ? 'Remove favourite' : 'Favourite'}
        </HaloMenuItem>
        <HaloMenuItem icon={<FontAwesomeIcon icon={faArrowUpFromBracket} />} onClick={() => setMenuAnchor(null)}>
          Share
        </HaloMenuItem>

        <Divider sx={{ my: 0.5 }} />

        {/* Q&A */}
        {sectionLabel('Q&A')}
        <HaloMenuItem icon={<FontAwesomeIcon icon={faComments} />} onClick={() => { onViewQuestions(); setMenuAnchor(null); }}>
          View questions
        </HaloMenuItem>
        <HaloMenuItem icon={<FontAwesomeIcon icon={faPlus} />} onClick={() => { onAskQuestion(); setMenuAnchor(null); }}>
          Ask a question
        </HaloMenuItem>

        <Divider sx={{ my: 0.5 }} />

        {/* ── Information ── */}
        {sectionLabel('Information')}
        <Box sx={{ px: 2, pt: 0.5, pb: 1.5, minWidth: 240 }}>
          <Stack spacing={0.75}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box sx={{ width: 20, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14 }}>
                <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} style={{ color: FILE_COLOR_MAP[doc.fileType] }} />
              </Box>
              <Typography sx={{ fontSize: '0.875rem', lineHeight: '24px', letterSpacing: '0.17px', color: 'text.primary', wordBreak: 'break-word' }}>
                {indexStr ? `${indexStr} · ` : ''}{doc.name}
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box sx={{ width: 20, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14, color: 'text.disabled' }}>
                <FontAwesomeIcon icon={faCircleInfo} />
              </Box>
              <Typography sx={{ fontSize: '0.875rem', lineHeight: '24px', letterSpacing: '0.17px', color: 'text.secondary' }}>
                {doc.sizeMb} MB · Added {doc.addedAt.toLowerCase()}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </HaloMenu>
    </Stack>
  );
}

interface TreeFolderProps {
  node: DashTreeNode;
  depth: number;
  docById: Map<string, DashDoc>;
  indexMap: Map<string, string>;
  selectedDocId: string | null;
  onSelectDoc: (doc: ViewerDoc) => void;
  readDocIds: Set<string>;
  favoriteDocIds: Set<string>;
  questionDocIds: Set<string>;
  filterCats: Set<string>;
  onToggleRead: (docId: string) => void;
  onToggleFavorite: (docId: string) => void;
  onViewQuestions: () => void;
  onAskQuestion: () => void;
}

function TreeFolder({ node, depth, docById, indexMap, selectedDocId, onSelectDoc, readDocIds, favoriteDocIds, questionDocIds, filterCats, onToggleRead, onToggleFavorite, onViewQuestions, onAskQuestion }: TreeFolderProps) {
  const [open, setOpen] = useState(depth < 1);

  if (node.kind === 'doc') {
    const doc = docById.get(node.docId);
    if (!doc) return null;
    if (filterCats.size > 0 && !filterCats.has(doc.category)) return null;
    return (
      <DocRow
        doc={doc}
        indexStr={node.index}
        selected={selectedDocId === doc.id}
        onSelect={() => onSelectDoc(docToViewer(doc))}
        unread={!readDocIds.has(doc.id)}
        hasQuestions={questionDocIds.has(doc.id)}
        favorite={favoriteDocIds.has(doc.id)}
        indent={depth}
        onToggleRead={() => onToggleRead(doc.id)}
        onToggleFavorite={() => onToggleFavorite(doc.id)}
        onViewQuestions={onViewQuestions}
        onAskQuestion={onAskQuestion}
      />
    );
  }

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        onClick={() => setOpen(!open)}
        sx={{
          pl: 3 + depth * 1.5,
          pr: 3,
          py: 0.75,
          cursor: 'pointer',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <Box sx={{ width: 12, color: 'text.secondary', fontSize: 10 }}>
          <FontAwesomeIcon icon={open ? faChevronDown : faChevronRight} />
        </Box>
        <Box sx={{ width: 14, color: 'text.secondary', fontSize: 14 }}>
          <FontAwesomeIcon icon={open ? faFolderOpen : faFolder} />
        </Box>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontVariantNumeric: 'tabular-nums', flexShrink: 0, minWidth: 30 }}>
          {node.index}
        </Typography>
        <Typography sx={{ fontSize: '0.8125rem', color: 'text.primary', fontWeight: 500, flex: 1 }}>
          {node.label}
        </Typography>
      </Stack>
      {open &&
        node.children.map((child) => (
          <TreeFolder
            key={child.kind === 'folder' ? child.id : child.docId}
            node={child}
            depth={depth + 1}
            docById={docById}
            indexMap={indexMap}
            selectedDocId={selectedDocId}
            onSelectDoc={onSelectDoc}
            readDocIds={readDocIds}
            favoriteDocIds={favoriteDocIds}
            questionDocIds={questionDocIds}
            filterCats={filterCats}
            onToggleRead={onToggleRead}
            onToggleFavorite={onToggleFavorite}
            onViewQuestions={onViewQuestions}
            onAskQuestion={onAskQuestion}
          />
        ))}
    </>
  );
}

// ── Dashboard ───────────────────────────────────────────────────────────────

interface DashboardProps {
  docs: DashDoc[];
  readDocIds: Set<string>;
  annotations: Annotation[];
  onSelectDoc: (doc: ViewerDoc) => void;
}

function Dashboard({ docs, readDocIds, annotations, onSelectDoc }: DashboardProps) {
  const reviewedPct = Math.round((readDocIds.size / docs.length) * 100);
  const questionsAsked = annotations.length;
  const questionsAnswered = annotations.filter((a) => a.answered).length;
  const newDocs = docs.filter((d) => d.isNew).slice(0, 6);

  return (
    <Box sx={{ p: 4, overflowY: 'auto', height: '100%', bgcolor: 'var(--proto-card-bg)' }}>
      <Typography variant="h5" sx={{ mb: 0.5 }}>
        Project Lighthouse
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
        Great to see you again, Irwin
      </Typography>

      {/* Stats */}
      <Stack direction="row" spacing={2} sx={{ mb: 4 }}>
        <StatCard label="Documents reviewed" value={`${reviewedPct}%`} sub={`${readDocIds.size} of ${docs.length}`} progress={reviewedPct} />
        <StatCard label="Questions asked" value={String(questionsAsked)} sub="across all workstreams" />
        <StatCard label="Questions answered" value={String(questionsAnswered)} sub={`${questionsAsked - questionsAnswered} pending`} />
        <StatCard label="New documents" value={String(newDocs.length)} sub="added this week" />
      </Stack>

      {/* New documents */}
      <Typography sx={{ fontSize: '1rem', fontWeight: 500, color: 'text.primary', mb: 2 }}>
        New documents
      </Typography>
      <Paper variant="outlined" sx={{ p: 0, mb: 4, borderRadius: 1, overflow: 'hidden' }}>
        {newDocs.map((doc, i) => (
          <Box
            key={doc.id}
            onClick={() => onSelectDoc(docToViewer(doc))}
            sx={{
              p: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              cursor: 'pointer',
              borderBottom: i < newDocs.length - 1 ? '1px solid' : 'none',
              borderColor: 'divider',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} style={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 20 }} />
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'text.primary' }}>{doc.name}</Typography>
              <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                {doc.category} · {doc.addedAt}
              </Typography>
            </Box>
            <HaloChip label={doc.subCategory.split(' ')[0]} size="small" />
          </Box>
        ))}
      </Paper>

      {/* Recent activity */}
      <Typography sx={{ fontSize: '1rem', fontWeight: 500, color: 'text.primary', mb: 2 }}>
        Recent activity
      </Typography>
      <Paper variant="outlined" sx={{ p: 0, borderRadius: 1, overflow: 'hidden' }}>
        {annotations.slice(0, 5).map((a, i) => (
          <Box
            key={a.id}
            sx={{
              p: 2,
              display: 'flex',
              gap: 2,
              borderBottom: i < 4 ? '1px solid' : 'none',
              borderColor: 'divider',
            }}
          >
            <FontAwesomeIcon icon={a.answered ? faCircleCheck : faComments} style={{ color: a.answered ? '#74905A' : '#5C6AA6', fontSize: 16, marginTop: 2 }} />
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: '0.8125rem', color: 'text.primary' }}>
                {a.answered ? 'Answered: ' : 'Asked: '}
                <Box component="span" sx={{ fontWeight: 500 }}>{a.note.slice(0, 110)}{a.note.length > 110 ? '...' : ''}</Box>
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 0.5 }}>
                {a.docName} {a.category ? `· ${a.category}` : ''}
              </Typography>
            </Box>
            {a.highPriority && <HaloChip label="High priority" size="small" color="warning" />}
          </Box>
        ))}
      </Paper>
    </Box>
  );
}

function StatCard({ label, value, sub, progress }: { label: string; value: string; sub: string; progress?: number }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, flex: 1, borderRadius: 1, bgcolor: 'var(--proto-card-bg)' }}>
      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 1, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 0.5 }}>
        {sub}
      </Typography>
      <Typography sx={{ fontSize: '2rem', fontWeight: 500, color: 'text.primary', lineHeight: 1.2 }}>
        {value}
      </Typography>
      {progress !== undefined && (
        <Box sx={{ mt: 1.5 }}>
          <HaloProgress variant="linear" value={progress} label="right" />
        </Box>
      )}
    </Paper>
  );
}

// ── Documents page ───────────────────────────────────────────────────────────

const QUOTES = [
  { text: "Twenty years from now you will be more disappointed by the things that you didn't do than by the ones you did do.", author: 'Mark Twain' },
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: "It always seems impossible until it's done.", author: 'Nelson Mandela' },
  { text: 'Progress is impossible without change, and those who cannot change their minds cannot change anything.', author: 'George Bernard Shaw' },
  { text: 'The difference between a successful person and others is not a lack of strength, not a lack of knowledge, but rather a lack of will.', author: 'Vince Lombardi' },
];

interface DocumentsViewProps {
  docs: DashDoc[];
  readDocIds: Set<string>;
  annotations: Annotation[];
  onSelectDoc: (doc: ViewerDoc) => void;
  onViewQA: () => void;
  onAskQuestion: () => void;
}

function DocumentsView({ docs, readDocIds, annotations, onSelectDoc, onViewQA, onAskQuestion }: DocumentsViewProps) {
  const quote = QUOTES[new Date().getDay() % QUOTES.length];
  const totalRead = docs.filter((d) => readDocIds.has(d.id)).length;
  const unreadDocs = docs.filter((d) => !readDocIds.has(d.id));
  const pendingQA = annotations.filter((a) => !a.answered).length;
  const newDocs = docs.filter((d) => ['2 hours ago', 'Yesterday', '2 days ago'].includes(d.addedAt));
  const pct = Math.round((totalRead / docs.length) * 100);
  const ragColor = pct <= 30 ? 'error.main' : pct <= 60 ? 'warning.main' : 'success.main';

  const quickActions = [
    {
      icon: faFileLines,
      label: 'Continue reviewing',
      sub: unreadDocs.length > 0 ? `${unreadDocs.length} documents remaining` : 'All documents read',
      onClick: unreadDocs.length > 0 ? () => onSelectDoc(docToViewer(unreadDocs[0])) : undefined,
      disabled: unreadDocs.length === 0,
    },
    {
      icon: faComments,
      label: 'Pending Q&A',
      sub: pendingQA > 0 ? `${pendingQA} questions awaiting answers` : 'No open questions',
      onClick: onViewQA,
    },
    {
      icon: faSparkles,
      label: 'New this week',
      sub: newDocs.length > 0 ? `${newDocs.length} documents added recently` : 'No new documents',
      onClick: newDocs.length > 0 ? () => onSelectDoc(docToViewer(newDocs[0])) : undefined,
      disabled: newDocs.length === 0,
    },
    {
      icon: faPlus,
      label: 'Ask a question',
      sub: 'Raise a question on any document',
      onClick: onAskQuestion,
    },
  ];

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 6, gap: 6, overflowY: 'auto' }}>

      {/* Quote */}
      <Box sx={{ maxWidth: 560, minHeight: 180, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Typography sx={{ fontFamily: '"Georgia", "Times New Roman", serif', fontSize: '1.375rem', fontStyle: 'italic', color: 'text.secondary', lineHeight: 1.6, mb: 2 }}>
          "{quote.text}"
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: 'text.disabled' }}>
          — {quote.author}
        </Typography>
      </Box>

      {/* Progress */}
      <Box sx={{ width: '100%', maxWidth: 480 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1 }}>
          <Typography variant="overline" sx={{ color: 'text.secondary' }}>
            Review progress
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontVariantNumeric: 'tabular-nums' }}>
            {totalRead} / {docs.length} documents
          </Typography>
        </Stack>
        <Box sx={{ height: 6, bgcolor: 'action.hover', borderRadius: 3, overflow: 'hidden' }}>
          <Box sx={{ height: '100%', width: `${pct}%`, bgcolor: ragColor, borderRadius: 3, transition: 'width 0.4s ease' }} />
        </Box>
      </Box>

      {/* Quick actions */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, width: '100%', maxWidth: 480 }}>
        {quickActions.map((a) => (
          <Paper
            key={a.label}
            variant="outlined"
            onClick={a.disabled ? undefined : a.onClick}
            sx={{
              p: 2.5,
              borderRadius: 2,
              cursor: a.disabled ? 'default' : 'pointer',
              opacity: a.disabled ? 0.45 : 1,
              transition: 'background-color 150ms ease-out',
              '&:hover': { bgcolor: a.disabled ? undefined : 'action.hover' },
            }}
          >
            <Box sx={{ fontSize: 18, color: 'text.secondary', mb: 1.5 }}>
              <FontAwesomeIcon icon={a.icon} />
            </Box>
            <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'text.primary', mb: 0.5 }}>
              {a.label}
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', lineHeight: 1.4 }}>
              {a.sub}
            </Typography>
          </Paper>
        ))}
      </Box>

    </Box>
  );
}

const QA_ANSWERED_COLOR = '#74905A';
const QA_HIGH_PRIO_COLOR = '#EF601A';
const QA_OPEN_COLOR = '#5C6AA6';

// ── QARow ────────────────────────────────────────────────────────────────────

interface QARowProps {
  annotation: Annotation;
  active: boolean;
  isRead: boolean;
  indexStr: string;
  onOpen: () => void;
  onToggleAnswered: (id: string) => void;
  onTogglePriority: (id: string) => void;
}

function QARow({ annotation: a, active, isRead, indexStr, onOpen, onToggleAnswered, onTogglePriority }: QARowProps) {
  const [hovered, setHovered] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const catColor = a.category ? categoryMeta[a.category]?.color : undefined;

  // Derive file icon from docName extension
  const ext = (a.docName.match(/\.([a-z0-9]+)$/i)?.[1] ?? '').toLowerCase();
  const fileIcon = FILE_ICON_MAP[ext] ?? faFile;
  const fileColor = FILE_COLOR_MAP[ext] ?? 'text.secondary';

  // Truncate docName to ~30 chars
  const shortDocName = a.docName.length > 30 ? a.docName.slice(0, 27) + '...' : a.docName;

  const sectionLabel = (text: string) => (
    <Box sx={{ px: 2, pt: 1, pb: 0.5 }}>
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>
        {text}
      </Typography>
    </Box>
  );

  return (
    <Box
      onClick={onOpen}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        px: 3, py: 1.5, cursor: 'pointer',
        bgcolor: active ? 'action.selected' : 'transparent',
        '&:hover': { bgcolor: active ? 'action.selected' : 'action.hover' },
        position: 'relative',
      }}
    >
      {/* 1. Question text — bold when unread */}
      <Typography variant="body2" sx={{ fontWeight: isRead ? 400 : 600, color: 'text.primary', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', pr: hovered ? 3 : 0 }}>
        {a.note}
      </Typography>

      {/* 2. Chips row — 8px top margin, icon chips outlined */}
      <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center" sx={{ mt: 1 }}>
        {a.answered && (
          <HaloTooltip title="Answered">
            <HaloChip size="small" label={<FontAwesomeIcon icon={faCheck} style={{ fontSize: 9 }} />}
              sx={{ color: QA_ANSWERED_COLOR, borderColor: QA_ANSWERED_COLOR, '& .MuiChip-label': { px: 0.75, display: 'flex' } }} variant="outlined" />
          </HaloTooltip>
        )}
        {a.highPriority && (
          <HaloTooltip title="High priority">
            <HaloChip size="small" label={<FontAwesomeIcon icon={faFlag} style={{ fontSize: 9 }} />}
              sx={{ color: 'text.primary', borderColor: 'text.primary', '& .MuiChip-label': { px: 0.75, display: 'flex' } }} variant="outlined" />
          </HaloTooltip>
        )}
        {a.category && (
          <HaloChip label={a.category} size="small" variant="outlined" sx={{ borderColor: catColor, color: catColor }} />
        )}
      </Stack>

      {hovered && (
        <Box sx={{ position: 'absolute', right: 8, top: 10 }}>
          <HaloIconButton size="small" onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }}>
            <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
          </HaloIconButton>
        </Box>
      )}

      <HaloMenu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)} onClick={(e) => e.stopPropagation()}>
        {sectionLabel('Make it happen')}
        <HaloMenuItem
          icon={<FontAwesomeIcon icon={a.answered ? faCircle : faCheck} />}
          onClick={() => { onToggleAnswered(a.id); setMenuAnchor(null); }}
        >
          {a.answered ? 'Mark as open' : 'Mark as answered'}
        </HaloMenuItem>
        <HaloMenuItem
          icon={<FontAwesomeIcon icon={faFlag} />}
          onClick={() => { onTogglePriority(a.id); setMenuAnchor(null); }}
        >
          {a.highPriority ? 'Remove priority' : 'Mark as high priority'}
        </HaloMenuItem>
        <HaloMenuItem icon={<FontAwesomeIcon icon={faArrowUpFromBracket} />} onClick={() => setMenuAnchor(null)}>
          Share
        </HaloMenuItem>
        <Divider sx={{ my: 0.5 }} />
        {sectionLabel('Information')}
        <Box sx={{ px: 2, pt: 0.5, pb: 1.5, width: 260 }}>
          <Stack spacing={0.75}>
            <Stack direction="row" alignItems="flex-start" spacing={1}>
              <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, color: 'text.disabled', mt: 0.25 }}>
                <FontAwesomeIcon icon={faComments} />
              </Box>
              <Typography sx={{ fontSize: '0.8125rem', color: 'text.primary', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                {a.note}
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, color: 'text.disabled' }}>
                <FontAwesomeIcon icon={faFile} />
              </Box>
              <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {a.docName} · p.{a.page}
              </Typography>
            </Stack>
            {a.selectedText && (
              <Stack direction="row" alignItems="flex-start" spacing={1}>
                <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, color: 'text.disabled', mt: 0.25 }}>
                  <FontAwesomeIcon icon={faCircleInfo} />
                </Box>
                <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', fontStyle: 'italic', lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  "{a.selectedText}"
                </Typography>
              </Stack>
            )}
          </Stack>
        </Box>
      </HaloMenu>
    </Box>
  );
}

// ── Q&A page ────────────────────────────────────────────────────────────────

interface QAViewProps {
  annotations: Annotation[];
  openQuestionIds: string[];
  activeQAId: string | null;
  onOpenQuestion: (id: string) => void;
  onCloseQuestion: (id: string) => void;
  onSelectTab: (id: string) => void;
  onToggleAnswered: (id: string) => void;
  onTogglePriority: (id: string) => void;
  indexMap: Map<string, string>;
  readQAIds: Set<string>;
}

function QAView({ annotations, openQuestionIds, activeQAId, onOpenQuestion, onCloseQuestion, onSelectTab, onToggleAnswered, onTogglePriority, indexMap, readQAIds }: QAViewProps) {
  const active = annotations.find((a) => a.id === activeQAId);
  const listRef = useRef<HTMLDivElement>(null);
  const [showTopFade, setShowTopFade] = useState(false);
  const [showBottomFade, setShowBottomFade] = useState(true);
  const [vizExpanded, setVizExpanded] = useState(false);
  const [toolbarMenuAnchor, setToolbarMenuAnchor] = useState<HTMLElement | null>(null);
  const [qaSort, setQASort] = useState<'newest' | 'unanswered' | 'highPriority' | 'alphabetical'>('newest');
  const [filterStatuses, setFilterStatuses] = useState<Set<string>>(new Set());
  const [sortMenuAnchor, setSortMenuAnchor] = useState<HTMLElement | null>(null);

  const handleListScroll = () => {
    const el = listRef.current;
    if (!el) return;
    setShowTopFade(el.scrollTop > 4);
    setShowBottomFade(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };

  const answeredCount = annotations.filter((a) => a.answered).length;
  const highPrioCount = annotations.filter((a) => !a.answered && a.highPriority).length;
  const openCount = annotations.filter((a) => !a.answered && !a.highPriority).length;
  const total = annotations.length;

  const vizRows = [
    { label: 'Answered', count: answeredCount, color: QA_ANSWERED_COLOR, status: 'answered' },
    { label: 'High priority', count: highPrioCount, color: QA_HIGH_PRIO_COLOR, status: 'highPriority' },
    { label: 'Open', count: openCount, color: QA_OPEN_COLOR, status: 'open' },
  ];

  const filteredAnnotations = annotations.filter((a) => {
    if (filterStatuses.size === 0) return true;
    if (filterStatuses.has('answered') && a.answered) return true;
    if (filterStatuses.has('highPriority') && a.highPriority) return true;
    if (filterStatuses.has('open') && !a.answered && !a.highPriority) return true;
    return false;
  });

  const sortedAnnotations = [...filteredAnnotations].sort((a, b) => {
    if (qaSort === 'unanswered') return Number(a.answered) - Number(b.answered);
    if (qaSort === 'highPriority') return Number(b.highPriority) - Number(a.highPriority);
    if (qaSort === 'alphabetical') return a.note.localeCompare(b.note);
    return 0; // 'newest' = preserve original array order
  });

  const qaSortLabels: Record<string, string> = {
    newest: 'Newest first',
    unanswered: 'Unanswered first',
    highPriority: 'High priority first',
    alphabetical: 'Alphabetical',
  };

  const toolbarSectionLabel = (text: string) => (
    <Box sx={{ px: 2, pt: 1, pb: 0.5 }}>
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>
        {text}
      </Typography>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden', gap: '20px', flex: 1 }}>
      {/* Question list */}
      <Card variant="outlined" sx={{ width: 360, flexShrink: 0, display: 'flex', flexDirection: 'column', borderRadius: 2, overflow: 'hidden', bgcolor: 'var(--proto-card-bg)' }}>

        {/* Header — mirrors IndexRail */}
        <Stack spacing={3} sx={{ pt: 3, px: 3, pb: 1.5 }}>
          <Box>
            <Typography variant="h5">Project Lighthouse</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Q&A
            </Typography>

            <Box sx={{ mt: 0.75 }}>
              {/* Stacked bar row — 3-column layout matching IndexRail */}
              <Stack direction="row" alignItems="center" sx={{ mb: vizExpanded ? 2 : 0 }}>
                <Box
                  onClick={() => { if (filterStatuses.size > 0) setFilterStatuses(new Set()); }}
                  sx={{ flex: 1, height: 8, display: 'flex', borderRadius: 1, overflow: 'hidden', cursor: filterStatuses.size > 0 ? 'pointer' : 'default' }}
                >
                  {answeredCount > 0 && <Box sx={{ flex: answeredCount, bgcolor: QA_ANSWERED_COLOR }} />}
                  {highPrioCount > 0 && <Box sx={{ flex: highPrioCount, bgcolor: QA_HIGH_PRIO_COLOR }} />}
                  {openCount > 0 && <Box sx={{ flex: openCount, bgcolor: QA_OPEN_COLOR, opacity: 0.35 }} />}
                </Box>
                <Typography variant="caption" sx={{ width: 40, textAlign: 'right', color: 'text.secondary', flexShrink: 0, fontVariantNumeric: 'tabular-nums', ml: '4px' }}>
                  {answeredCount}/{total}
                </Typography>
                <Box sx={{ width: 28, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <HaloTooltip title={vizExpanded ? 'Collapse' : 'Expand'}>
                    <HaloIconButton size="small" onClick={() => setVizExpanded(!vizExpanded)}>
                      <FontAwesomeIcon icon={vizExpanded ? faChevronUp : faChevronDown} style={{ fontSize: 10 }} />
                    </HaloIconButton>
                  </HaloTooltip>
                </Box>
              </Stack>

              {/* Per-status breakdown — click to filter */}
              {vizExpanded && vizRows.map(({ label, count, color, status }) => {
                const isSelected = filterStatuses.has(status);
                return (
                  <Box key={label} sx={{ mb: 1, cursor: 'pointer' }} onClick={() => {
                    setFilterStatuses((prev) => {
                      const next = new Set(prev);
                      if (next.has(status)) next.delete(status); else next.add(status);
                      return next;
                    });
                  }}>
                    <Stack direction="row" alignItems="center" sx={{ mb: 0.4 }}>
                      <Typography variant="caption" sx={{ flex: 1, color: isSelected ? color : 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {label}
                      </Typography>
                      <Typography variant="caption" sx={{ width: 40, textAlign: 'right', color: 'text.secondary', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
                        {count}/{total}
                      </Typography>
                      <Box sx={{ width: 28, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: isSelected ? 'text.primary' : 'text.disabled', fontSize: 10 }}>
                        <FontAwesomeIcon icon={isSelected ? faCheck : faCircle} />
                      </Box>
                    </Stack>
                    <Box sx={{ height: 3, bgcolor: 'action.hover', borderRadius: 2, overflow: 'hidden' }}>
                      <Box sx={{ height: '100%', width: `${total > 0 ? (count / total) * 100 : 0}%`, bgcolor: color, borderRadius: 2, transition: 'width 0.3s ease' }} />
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* Sort chip */}
          <Box>
            <HaloChip
              label={qaSortLabels[qaSort]}
              onClick={(e) => setSortMenuAnchor(e.currentTarget)}
              onDelete={(e) => setSortMenuAnchor(e.currentTarget)}
              deleteIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
              size="small"
              variant="outlined"
            />
            <HaloMenu anchorEl={sortMenuAnchor} open={Boolean(sortMenuAnchor)} onClose={() => setSortMenuAnchor(null)}>
              <Box sx={{ px: 2, py: 0.75 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>Sort</Typography>
              </Box>
              {[
                { value: 'newest', label: 'Newest first' },
                { value: 'unanswered', label: 'Unanswered first' },
                { value: 'highPriority', label: 'High priority first' },
                { value: 'alphabetical', label: 'Alphabetical' },
              ].map((o) => (
                <HaloMenuItem key={o.value} onClick={() => { setQASort(o.value as 'newest' | 'unanswered' | 'highPriority' | 'alphabetical'); setSortMenuAnchor(null); }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: '100%', minWidth: 180 }}>
                    <span>{o.label}</span>
                    {qaSort === o.value && <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />}
                  </Stack>
                </HaloMenuItem>
              ))}
            </HaloMenu>
          </Box>
        </Stack>

        {/* List */}
        <Box sx={{ flex: 1, position: 'relative', minHeight: 0 }}>
          {showTopFade && (
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 48, background: 'linear-gradient(to bottom, var(--proto-card-bg) 0%, transparent 100%)', zIndex: 1, pointerEvents: 'none' }} />
          )}
          {showBottomFade && (
            <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 64, background: 'linear-gradient(to top, var(--proto-card-bg) 0%, transparent 100%)', zIndex: 1, pointerEvents: 'none' }} />
          )}
          <Box ref={listRef} onScroll={handleListScroll} sx={{ height: '100%', overflowY: 'auto' }}>
            {sortedAnnotations.map((a) => (
              <QARow
                key={a.id}
                annotation={a}
                active={a.id === activeQAId}
                isRead={readQAIds.has(a.id)}
                indexStr={indexMap.get(a.docId) ?? ''}
                onOpen={() => onOpenQuestion(a.id)}
                onToggleAnswered={onToggleAnswered}
                onTogglePriority={onTogglePriority}
              />
            ))}
          </Box>
        </Box>
      </Card>

      {/* Thread panel */}
      {openQuestionIds.length > 0 && active ? (
        <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', borderRadius: 2, overflow: 'hidden', bgcolor: 'var(--proto-card-bg)' }}>
          {/* Tab strip */}
          <Stack direction="row" sx={{ bgcolor: 'var(--proto-bg-start)', overflowX: 'auto' }}>
            {openQuestionIds.map((id) => {
              const ann = annotations.find((a) => a.id === id);
              if (!ann) return null;
              return (
                <Stack
                  key={id}
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  onClick={() => onSelectTab(id)}
                  sx={{
                    px: 2, py: 1.25, cursor: 'pointer',
                    bgcolor: id === activeQAId ? 'var(--proto-card-bg)' : 'transparent',
                    borderBottom: '2px solid',
                    borderBottomColor: id === activeQAId ? 'var(--proto-card-bg)' : 'transparent',
                    borderTopLeftRadius: '6px', borderTopRightRadius: '6px',
                    minWidth: 0, maxWidth: 220,
                  }}
                >
                  <FontAwesomeIcon icon={faComments} style={{ color: QA_OPEN_COLOR, fontSize: 13, flexShrink: 0 }} />
                  <Typography sx={{ fontSize: '0.8125rem', color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                    {ann.docName.replace(/\.(xlsx|pdf|pptx|docx|zip)$/i, '')}
                  </Typography>
                  <HaloIconButton size="small" onClick={(e) => { e.stopPropagation(); onCloseQuestion(id); }}>
                    <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
                  </HaloIconButton>
                </Stack>
              );
            })}
          </Stack>

          {/* Toolbar */}
          <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2, py: 1, bgcolor: 'var(--proto-card-bg)' }}>
            <Box sx={{ flex: 1 }} />
            <HaloTooltip title={active.answered ? 'Mark as open' : 'Mark as answered'}>
              <HaloIconButton size="small" onClick={() => onToggleAnswered(active.id)}
                sx={{ color: active.answered ? QA_ANSWERED_COLOR : 'text.secondary' }}>
                <FontAwesomeIcon icon={faCheck} />
              </HaloIconButton>
            </HaloTooltip>
            <HaloTooltip title={active.highPriority ? 'Remove priority' : 'High priority'}>
              <HaloIconButton size="small" onClick={() => onTogglePriority(active.id)}
                sx={{ color: active.highPriority ? QA_HIGH_PRIO_COLOR : 'text.secondary' }}>
                <FontAwesomeIcon icon={faFlag} />
              </HaloIconButton>
            </HaloTooltip>
            <HaloTooltip title="Share">
              <HaloIconButton size="small">
                <FontAwesomeIcon icon={faArrowUpFromBracket} />
              </HaloIconButton>
            </HaloTooltip>
            <HaloTooltip title="More actions">
              <HaloIconButton size="small" onClick={(e) => setToolbarMenuAnchor(e.currentTarget)}>
                <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
              </HaloIconButton>
            </HaloTooltip>
            <HaloMenu anchorEl={toolbarMenuAnchor} open={Boolean(toolbarMenuAnchor)} onClose={() => setToolbarMenuAnchor(null)}>
              {toolbarSectionLabel('Make it happen')}
              <HaloMenuItem
                icon={<FontAwesomeIcon icon={active.answered ? faCircle : faCheck} />}
                onClick={() => { onToggleAnswered(active.id); setToolbarMenuAnchor(null); }}
              >
                {active.answered ? 'Mark as open' : 'Mark as answered'}
              </HaloMenuItem>
              <HaloMenuItem
                icon={<FontAwesomeIcon icon={faFlag} />}
                onClick={() => { onTogglePriority(active.id); setToolbarMenuAnchor(null); }}
              >
                {active.highPriority ? 'Remove priority' : 'Mark as high priority'}
              </HaloMenuItem>
              <HaloMenuItem icon={<FontAwesomeIcon icon={faArrowUpFromBracket} />} onClick={() => setToolbarMenuAnchor(null)}>
                Share
              </HaloMenuItem>
              <Divider sx={{ my: 0.5 }} />
              {toolbarSectionLabel('Information')}
              <Box sx={{ px: 2, pt: 0.5, pb: 1.5, width: 260 }}>
                <Stack spacing={0.75}>
                  <Stack direction="row" alignItems="flex-start" spacing={1}>
                    <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, color: 'text.disabled', mt: 0.25 }}>
                      <FontAwesomeIcon icon={faComments} />
                    </Box>
                    <Typography sx={{ fontSize: '0.8125rem', color: 'text.primary', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {active.note}
                    </Typography>
                  </Stack>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, color: 'text.disabled' }}>
                      <FontAwesomeIcon icon={faFile} />
                    </Box>
                    <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {active.docName} · p.{active.page}
                    </Typography>
                  </Stack>
                  {active.selectedText && (
                    <Stack direction="row" alignItems="flex-start" spacing={1}>
                      <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, color: 'text.disabled', mt: 0.25 }}>
                        <FontAwesomeIcon icon={faCircleInfo} />
                      </Box>
                      <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', fontStyle: 'italic', lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        "{active.selectedText}"
                      </Typography>
                    </Stack>
                  )}
                </Stack>
              </Box>
            </HaloMenu>
          </Stack>

          {/* Thread content */}
          <Box sx={{ flex: 1, overflowY: 'auto', p: 4 }}>
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              {active.answered && (
                <HaloTooltip title="Answered">
                  <HaloChip size="small" label={<FontAwesomeIcon icon={faCheck} style={{ fontSize: 9 }} />}
                    sx={{ bgcolor: alpha(QA_ANSWERED_COLOR, 0.12), color: QA_ANSWERED_COLOR, border: 'none', '& .MuiChip-label': { px: 0.75, display: 'flex' } }} />
                </HaloTooltip>
              )}
              {active.highPriority && (
                <HaloTooltip title="High priority">
                  <HaloChip size="small" label={<FontAwesomeIcon icon={faFlag} style={{ fontSize: 9 }} />}
                    sx={{ bgcolor: alpha(QA_HIGH_PRIO_COLOR, 0.12), color: QA_HIGH_PRIO_COLOR, border: 'none', '& .MuiChip-label': { px: 0.75, display: 'flex' } }} />
                </HaloTooltip>
              )}
              {active.category && (
                <HaloChip label={active.category} size="small" variant="outlined"
                  sx={{ borderColor: categoryMeta[active.category]?.color, color: categoryMeta[active.category]?.color }} />
              )}
            </Stack>
            <Typography sx={{ fontSize: '1.25rem', fontWeight: 500, color: 'text.primary', mb: 1 }}>
              {active.docName}
            </Typography>
            <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mb: 3 }}>
              Page {active.page}{active.selectedText ? ` · Selected: "${active.selectedText}"` : ''}
            </Typography>

            {active.thread && active.thread.length > 0 ? (
              <Stack spacing={2}>
                {active.thread.map((t, i) => (
                  <Paper key={i} variant="outlined" sx={{ p: 2.5, borderRadius: 1, bgcolor: t.role === 'reviewer' ? 'var(--proto-card-bg)' : alpha(QA_OPEN_COLOR, 0.08) }}>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                      <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, color: 'text.primary' }}>
                        {t.author} · {t.role === 'reviewer' ? 'Reviewer' : 'Deal team'}
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{t.date}</Typography>
                    </Stack>
                    <Typography sx={{ fontSize: '0.875rem', color: 'text.primary', lineHeight: 1.6 }}>{t.text}</Typography>
                  </Paper>
                ))}
              </Stack>
            ) : (
              <>
                <Paper variant="outlined" sx={{ p: 2.5, mb: 2, borderRadius: 1, bgcolor: 'var(--proto-card-bg)' }}>
                  <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, mb: 1 }}>Irwin Fletcher · Reviewer</Typography>
                  <Typography sx={{ fontSize: '0.875rem', color: 'text.primary', lineHeight: 1.6 }}>{active.note}</Typography>
                </Paper>
                {active.answer && (
                  <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 1, bgcolor: alpha(QA_OPEN_COLOR, 0.08) }}>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, mb: 1 }}>Sarah Chen · Deal team</Typography>
                    <Typography sx={{ fontSize: '0.875rem', color: 'text.primary', lineHeight: 1.6 }}>{active.answer}</Typography>
                  </Paper>
                )}
              </>
            )}
          </Box>
        </Card>
      ) : (
        <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 6, gap: 6, overflowY: 'auto', borderRadius: 2, bgcolor: 'var(--proto-card-bg)' }}>

          {/* Quote */}
          <Box sx={{ maxWidth: 560, minHeight: 180, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography sx={{ fontFamily: '"Georgia", "Times New Roman", serif', fontSize: '1.375rem', fontStyle: 'italic', color: 'text.secondary', lineHeight: 1.6, mb: 2 }}>
              "The art and science of asking questions is the source of all knowledge."
            </Typography>
            <Typography sx={{ fontSize: '0.875rem', color: 'text.disabled' }}>
              — Thomas Berger
            </Typography>
          </Box>

          {/* Q&A progress */}
          <Box sx={{ width: '100%', maxWidth: 480 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1 }}>
              <Typography variant="overline" sx={{ color: 'text.secondary' }}>Q&A progress</Typography>
              <Typography variant="caption" sx={{ color: 'text.disabled', fontVariantNumeric: 'tabular-nums' }}>
                {answeredCount} / {total} answered
              </Typography>
            </Stack>
            <Box sx={{ height: 6, bgcolor: 'action.hover', borderRadius: 3, overflow: 'hidden' }}>
              {(() => { const qaPct = total > 0 ? Math.round((answeredCount / total) * 100) : 0; const qaRag = qaPct <= 30 ? 'error.main' : qaPct <= 60 ? 'warning.main' : 'success.main'; return <Box sx={{ height: '100%', width: `${qaPct}%`, bgcolor: qaRag, borderRadius: 3, transition: 'width 0.4s ease' }} />; })()}
            </Box>
          </Box>

          {/* Quick actions */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, width: '100%', maxWidth: 480 }}>
            {[
              { icon: faPlus, label: 'Ask a question', sub: 'Raise a question on any document' },
              { icon: faFlag, label: 'High priority', sub: highPrioCount > 0 ? `${highPrioCount} questions need attention` : 'No high-priority questions' },
              { icon: faCheck, label: 'Answered', sub: `${answeredCount} of ${total} answered` },
              { icon: faComments, label: 'All questions', sub: `${total} questions in this room` },
            ].map((a) => (
              <Paper
                key={a.label}
                variant="outlined"
                sx={{
                  p: 2.5, borderRadius: 2, cursor: 'pointer',
                  transition: 'background-color 150ms ease-out',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Box sx={{ fontSize: 18, color: 'text.secondary', mb: 1.5 }}>
                  <FontAwesomeIcon icon={a.icon} />
                </Box>
                <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'text.primary', mb: 0.5 }}>
                  {a.label}
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', lineHeight: 1.4 }}>
                  {a.sub}
                </Typography>
              </Paper>
            ))}
          </Box>

        </Card>
      )}
    </Box>
  );
}

// ── Document viewer ─────────────────────────────────────────────────────────

interface ViewerProps {
  openDocs: ViewerDoc[];
  activeDocId: string | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  pageMap: Record<string, number>;
  setPage: (docId: string, page: number) => void;
  readDocIds: Set<string>;
  favoriteDocIds: Set<string>;
  onToggleRead: (docId: string) => void;
  onToggleFavorite: (docId: string) => void;
  onViewQuestions: () => void;
  onAskQuestion: () => void;
}

function DocumentViewer({ openDocs, activeDocId, onSelectTab, onCloseTab, pageMap, setPage, readDocIds, favoriteDocIds, onToggleRead, onToggleFavorite, onViewQuestions, onAskQuestion }: ViewerProps) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const active = openDocs.find((d) => d.id === activeDocId);

  const sectionLabel = (text: string) => (
    <Box sx={{ px: 2, pt: 1, pb: 0.5 }}>
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>
        {text}
      </Typography>
    </Box>
  );

  if (!active) {
    return (
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'var(--proto-card-bg)' }}>
        <HaloEmptyState
          icon={<FontAwesomeIcon icon={faFile} />}
          title="No document selected"
          body="Choose a file from the index on the left to open it here."
        />
      </Box>
    );
  }

  const page = pageMap[active.id] ?? 1;
  const paragraphs = getRichTextParagraphs(active.name, page);
  const docDisplayName = active.name.replace(/\.(xlsx|pdf|pptx|docx|zip)$/i, '');

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: 'var(--proto-card-bg)' }}>
      {/* Tab strip */}
      <Stack direction="row" sx={{ bgcolor: 'var(--proto-bg-start)', overflowX: 'auto' }}>
        {openDocs.map((doc) => (
          <Stack
            key={doc.id}
            direction="row"
            alignItems="center"
            spacing={1}
            onClick={() => onSelectTab(doc.id)}
            sx={{
              px: 2,
              py: 1.25,
              cursor: 'pointer',
              bgcolor: doc.id === activeDocId ? 'var(--proto-card-bg)' : 'transparent',
              borderBottom: '2px solid',
              borderBottomColor: doc.id === activeDocId ? 'var(--proto-card-bg)' : 'transparent',
              borderTopLeftRadius: '6px',
              borderTopRightRadius: '6px',
              minWidth: 0,
              maxWidth: 240,
            }}
          >
            <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} style={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 13, flexShrink: 0 }} />
            <Typography sx={{ fontSize: '0.8125rem', color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {doc.name}
            </Typography>
            <HaloIconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(doc.id);
              }}
            >
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
            </HaloIconButton>
          </Stack>
        ))}
      </Stack>

      {/* Page nav toolbar */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2, py: 1, bgcolor: 'var(--proto-card-bg)' }}>
        <HaloTooltip title="Previous page">
          <span>
            <HaloIconButton size="small" disabled={page <= 1} onClick={() => setPage(active.id, Math.max(1, page - 1))}>
              <FontAwesomeIcon icon={faArrowLeft} />
            </HaloIconButton>
          </span>
        </HaloTooltip>
        <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
          Page {page} of {active.pages}
        </Typography>
        <HaloTooltip title="Next page">
          <span>
            <HaloIconButton size="small" disabled={page >= active.pages} onClick={() => setPage(active.id, Math.min(active.pages, page + 1))}>
              <FontAwesomeIcon icon={faArrowRight} />
            </HaloIconButton>
          </span>
        </HaloTooltip>
        <Box sx={{ flex: 1 }} />
        <HaloTooltip title="Favourite">
          <HaloIconButton size="small">
            <FontAwesomeIcon icon={faStar} />
          </HaloIconButton>
        </HaloTooltip>
        <HaloTooltip title="Summarise">
          <HaloIconButton size="small">
            <FontAwesomeIcon icon={faSparkles} />
          </HaloIconButton>
        </HaloTooltip>
        <HaloTooltip title="Ask question">
          <HaloIconButton size="small">
            <FontAwesomeIcon icon={faComments} />
          </HaloIconButton>
        </HaloTooltip>
        <HaloTooltip title="More actions">
          <HaloIconButton size="small" onClick={(e) => setMenuAnchor(e.currentTarget)}>
            <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
          </HaloIconButton>
        </HaloTooltip>
        <HaloMenu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
          {sectionLabel('Make it happen')}
          <HaloMenuItem icon={<FontAwesomeIcon icon={faSparkles} />} onClick={() => setMenuAnchor(null)}>
            Summarise
          </HaloMenuItem>
          <HaloMenuItem icon={<FontAwesomeIcon icon={faArrowDownToLine} />} onClick={() => setMenuAnchor(null)}>
            Download
          </HaloMenuItem>
          <HaloMenuItem
            icon={<FontAwesomeIcon icon={active && readDocIds.has(active.id) ? faCircleCheck : faCircle} />}
            onClick={() => { if (active) onToggleRead(active.id); setMenuAnchor(null); }}
          >
            {active && readDocIds.has(active.id) ? 'Mark as unread' : 'Mark as read'}
          </HaloMenuItem>
          <HaloMenuItem
            icon={<FontAwesomeIcon icon={faHeart} />}
            onClick={() => { if (active) onToggleFavorite(active.id); setMenuAnchor(null); }}
          >
            {active && favoriteDocIds.has(active.id) ? 'Remove favourite' : 'Favourite'}
          </HaloMenuItem>
          <HaloMenuItem icon={<FontAwesomeIcon icon={faArrowUpFromBracket} />} onClick={() => setMenuAnchor(null)}>
            Share
          </HaloMenuItem>
          <Divider sx={{ my: 0.5 }} />
          {sectionLabel('Q&A')}
          <HaloMenuItem icon={<FontAwesomeIcon icon={faComments} />} onClick={() => { onViewQuestions(); setMenuAnchor(null); }}>
            View questions
          </HaloMenuItem>
          <HaloMenuItem icon={<FontAwesomeIcon icon={faPlus} />} onClick={() => { onAskQuestion(); setMenuAnchor(null); }}>
            Ask a question
          </HaloMenuItem>
          <Divider sx={{ my: 0.5 }} />
          {sectionLabel('Information')}
          <Box sx={{ px: 2, pt: 0.5, pb: 1.5, minWidth: 240 }}>
            <Stack spacing={0.75}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box sx={{ width: 20, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14 }}>
                  {active && <FontAwesomeIcon icon={FILE_ICON_MAP[active.fileType]} style={{ color: FILE_COLOR_MAP[active.fileType] }} />}
                </Box>
                <Typography sx={{ fontSize: '0.875rem', lineHeight: '24px', letterSpacing: '0.17px', color: 'text.primary', wordBreak: 'break-word' }}>
                  {active?.name}
                </Typography>
              </Stack>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box sx={{ width: 20, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14, color: 'text.disabled' }}>
                  <FontAwesomeIcon icon={faCircleInfo} />
                </Box>
                <Typography sx={{ fontSize: '0.875rem', lineHeight: '24px', letterSpacing: '0.17px', color: 'text.secondary' }}>
                  {active?.size}
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </HaloMenu>
      </Stack>

      {/* Page content */}
      <Box sx={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 40, background: 'linear-gradient(to bottom, var(--proto-card-bg) 0%, transparent 100%)', pointerEvents: 'none', zIndex: 1 }} />
      <Box sx={{ height: '100%', overflowY: 'auto', display: 'flex', justifyContent: 'center', py: 4 }}>
        <Paper variant="outlined" sx={{ maxWidth: 720, width: '100%', mx: 3, p: 6, borderRadius: 0, bgcolor: 'background.paper' }}>
          <Typography variant="overline" sx={{ color: 'text.secondary', mb: 1 }}>
            {active.fileType.toUpperCase()} · Page {page}
          </Typography>
          <Typography sx={{ fontSize: '1.5rem', fontWeight: 500, color: 'text.primary', mb: 3 }}>
            {docDisplayName}
          </Typography>
          <Stack spacing={2}>
            {paragraphs.map((p, i) => (
              <Typography key={i} sx={{ fontSize: '0.9375rem', color: 'text.primary', lineHeight: 1.7 }}>
                {p}
              </Typography>
            ))}
          </Stack>
        </Paper>
      </Box>
      </Box>
    </Box>
  );
}

// ── Main component ──────────────────────────────────────────────────────────

export default function ReviewerXPVisual() {
  const docs = BIG_DEAL_DOCS;
  const tree = BIG_DEAL_TREE;

  const [page, setPage] = useState<Page>('dashboard');
  const [openDocs, setOpenDocs] = useState<ViewerDoc[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [pageMap, setPageMap] = useState<Record<string, number>>({});
  const [readDocIds, setReadDocIds] = useState<Set<string>>(new Set(Array.from(BIG_DEAL_ACTIVE_IDS)));
  const [favoriteDocIds, setFavoriteDocIds] = useState<Set<string>>(new Set());
  const [annotations, setAnnotations] = useState<Annotation[]>(BIG_DEAL_SEED_ANNOTATIONS);
  const [leftRailOpen, setLeftRailOpen] = useState(true);
  const [openQuestionIds, setOpenQuestionIds] = useState<string[]>([]);
  const [activeQAId, setActiveQAId] = useState<string | null>(null);
  const [newQADialogOpen, setNewQADialogOpen] = useState(false);
  const [newQAText, setNewQAText] = useState('');
  const [newQACategory, setNewQACategory] = useState('Finance');
  const [readQAIds, setReadQAIds] = useState<Set<string>>(new Set());

  const indexMap = useMemo(() => getDocIndexMap(tree), [tree]);

  const toggleDocRead = (docId: string) => setReadDocIds((s) => { const n = new Set(s); n.has(docId) ? n.delete(docId) : n.add(docId); return n; });
  const toggleDocFavorite = (docId: string) => setFavoriteDocIds((s) => { const n = new Set(s); n.has(docId) ? n.delete(docId) : n.add(docId); return n; });
  const toggleAnnotationAnswered = (id: string) => setAnnotations((a) => a.map((ann) => ann.id === id ? { ...ann, answered: !ann.answered } : ann));
  const toggleAnnotationPriority = (id: string) => setAnnotations((a) => a.map((ann) => ann.id === id ? { ...ann, highPriority: !ann.highPriority } : ann));

  const openQuestion = (id: string) => {
    setOpenQuestionIds((curr) => (curr.includes(id) ? curr : [...curr, id]));
    setActiveQAId(id);
    setReadQAIds((s) => new Set(s).add(id));
    if (page !== 'qa') setPage('qa');
  };
  const closeQuestion = (id: string) => {
    setOpenQuestionIds((curr) => {
      const next = curr.filter((q) => q !== id);
      if (id === activeQAId) setActiveQAId(next.length > 0 ? next[next.length - 1] : null);
      return next;
    });
  };

  const prevActiveDocIdRef = useRef<string | null>(null);

  useEffect(() => {
    const prev = prevActiveDocIdRef.current;
    if (prev && prev !== activeDocId) {
      setReadDocIds((s) => new Set(s).add(prev));
    }
    prevActiveDocIdRef.current = activeDocId;
  }, [activeDocId]);

  const openDoc = (doc: ViewerDoc) => {
    setOpenDocs((curr) => (curr.find((d) => d.id === doc.id) ? curr : [...curr, doc]));
    setActiveDocId(doc.id);
    if (page === 'dashboard') setPage('documents');
  };

  const closeDoc = (id: string) => {
    setOpenDocs((curr) => {
      const next = curr.filter((d) => d.id !== id);
      if (id === activeDocId) {
        setActiveDocId(next.length > 0 ? next[next.length - 1].id : null);
      }
      return next;
    });
  };

  const handleNewQASubmit = () => {
    if (!newQAText.trim()) return;
    const newQ: Annotation = {
      id: `new-${Date.now()}`,
      type: 'question',
      selectedText: '',
      note: newQAText,
      page: 1,
      docId: activeDocId ?? 'd1',
      docName: openDocs.find((d) => d.id === activeDocId)?.name ?? 'Q1 2026 Financial Model — Final.xlsx',
      category: newQACategory,
      highPriority: false,
    };
    setAnnotations((a) => [newQ, ...a]);
    setNewQAText('');
    setNewQADialogOpen(false);
  };

  return (
    <>
    <GlobalStyles styles={{
      ':root': {
        '--proto-bg-start': '#F7F6F2',
        '--proto-bg-end':   '#DBDAD7',
        '--proto-card-bg':  '#FAFAF7',
      },
      '[data-theme="dark"]': {
        '--proto-bg-start': '#191919',
        '--proto-bg-end':   '#323232',
        '--proto-card-bg':  '#323232',
      },
      /* Push nav items down so first highlight top aligns with content card tops */
      'nav[aria-label="Primary navigation"] > div:nth-child(2)': {
        paddingTop: '20px',
      },
    }} />
    <DatasitePrototypeShell
      productMode="diligence"
      defaultExpanded
      projectName="Project Lighthouse"
      navItems={[
        { label: 'Dashboard', icon: <FontAwesomeIcon icon={faChartBar} />, active: page === 'dashboard', onClick: () => setPage('dashboard') },
        { label: 'Documents', icon: <FontAwesomeIcon icon={faFileLines} />, active: page === 'documents', onClick: () => setPage('documents') },
        { label: 'Q&A', icon: <FontAwesomeIcon icon={faComments} />, active: page === 'qa', onClick: () => setPage('qa') },
      ]}
      chromeBg="var(--proto-bg-start)"
      sidecarBg="var(--proto-card-bg)"
      sidecarWidth={420}
      sidecarExpandIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 12 }} />}
      appMenuVariant="halo"
      contentRowBg="linear-gradient(to bottom right, var(--proto-bg-start) 0%, var(--proto-bg-end) 100%)"
      mainBg="transparent"
      sidecarMt={3}
      sx={{ minWidth: 1280 }}
    >
      <Box sx={{ height: '100%', display: 'flex', overflow: 'hidden', pt: 3, pb: 3, px: 3, gap: '20px', boxSizing: 'border-box' }}>
        {/* Left index rail — shown on Documents page only */}
        {page === 'documents' && (
          <IndexRail
            docs={docs}
            tree={tree}
            selectedDocId={activeDocId}
            onSelectDoc={openDoc}
            readDocIds={readDocIds}
            favoriteDocIds={favoriteDocIds}
            annotations={annotations}
            open={leftRailOpen}
            onToggle={() => setLeftRailOpen((o) => !o)}
            onToggleRead={toggleDocRead}
            onToggleFavorite={toggleDocFavorite}
            onViewQuestions={() => setPage('qa')}
            onAskQuestion={() => setNewQADialogOpen(true)}
          />
        )}

        {/* Main content */}
        {page === 'qa' ? (
          <QAView
            annotations={annotations}
            openQuestionIds={openQuestionIds}
            activeQAId={activeQAId}
            onOpenQuestion={openQuestion}
            onCloseQuestion={closeQuestion}
            onSelectTab={setActiveQAId}
            onToggleAnswered={toggleAnnotationAnswered}
            onTogglePriority={toggleAnnotationPriority}
            indexMap={indexMap}
            readQAIds={readQAIds}
          />
        ) : (
          <Card variant="outlined" sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', borderRadius: 2, height: '100%', bgcolor: 'var(--proto-card-bg)' }}>
            {page === 'dashboard' && (
              <Dashboard
                docs={docs}
                readDocIds={readDocIds}
                annotations={annotations}
                onSelectDoc={openDoc}
              />
            )}
            {page === 'documents' && (
              openDocs.length > 0 ? (
                <DocumentViewer
                  openDocs={openDocs}
                  activeDocId={activeDocId}
                  onSelectTab={setActiveDocId}
                  onCloseTab={closeDoc}
                  pageMap={pageMap}
                  setPage={(docId, p) => setPageMap((m) => ({ ...m, [docId]: p }))}
                  readDocIds={readDocIds}
                  favoriteDocIds={favoriteDocIds}
                  onToggleRead={toggleDocRead}
                  onToggleFavorite={toggleDocFavorite}
                  onViewQuestions={() => setPage('qa')}
                  onAskQuestion={() => setNewQADialogOpen(true)}
                />
              ) : (
                <DocumentsView
                  docs={docs}
                  readDocIds={readDocIds}
                  annotations={annotations}
                  onSelectDoc={openDoc}
                  onViewQA={() => setPage('qa')}
                  onAskQuestion={() => setNewQADialogOpen(true)}
                />
              )
            )}
          </Card>
        )}

      </Box>

      {/* New question dialog */}
      <HaloDialog
        open={newQADialogOpen}
        onClose={() => setNewQADialogOpen(false)}
        title="New question"
        actions={
          <>
            <HaloButton variant="outlined" onClick={() => setNewQADialogOpen(false)}>Cancel</HaloButton>
            <HaloButton variant="contained" onClick={handleNewQASubmit}>Submit</HaloButton>
          </>
        }
      >
        <Stack spacing={2} sx={{ pt: 1 }}>
          <HaloTextField
            label="Your question"
            multiline
            minRows={4}
            fullWidth
            value={newQAText}
            onChange={(v) => setNewQAText(v)}
          />
          <HaloSelect
            label="Category"
            value={newQACategory}
            onChange={(v) => setNewQACategory(String(v))}
            options={CATEGORY_FILTERS.map((c) => ({ value: c, label: c }))}
            fullWidth
          />
        </Stack>
      </HaloDialog>
    </DatasitePrototypeShell>
    </>
  );
}
