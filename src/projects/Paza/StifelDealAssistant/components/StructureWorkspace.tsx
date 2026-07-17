// Layout A — the operator stage (prototype v2, per 13-prototype-v2-paradigm-plan.md).
// The room index is the permanent main surface ("Excel-like": bankers live in folder
// structure); the agent is a docked right companion that can collapse or expand to full
// screen. Structural flows (filing) re-anchor from the tree and pay off on the tree as
// approval-gated diffs; conversational flows stay chat-anchored in the dock.
// This inverts today's chat-first composition using the same tab machinery: the right-canvas
// tab state drives the MAIN pane here, and the chat column becomes the rail.
import { useEffect, useMemo, useState } from 'react';
import {
  faArrowDownLeftAndArrowUpRightToCenter,
  faArrowUpRightAndArrowDownLeftFromCenter,
  faBroom,
  faClipboardCheck,
  faFileImport,
  faFolderTree,
  faInboxIn,
  faListCheck,
  faPlus,
  faSidebarFlip,
} from '@fortawesome/pro-light-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { HaloButton } from '~/theme/halo/components';
import AiSparkleBadge from './AiSparkleBadge';
import ChatComposer from './ChatComposer';
import ChatMessageList from './ChatMessageList';
import { getEmptyStateCopy, type EmptyStatePrompt } from './FullChatEmptyState';
import RightContextCanvasFilesView from './RightContextCanvasFilesView';
import {
  ContextTabPill,
  RightCanvasTabContent,
  getComposerPlaceholderForRightTab,
  type RightCanvasTab,
} from './RightContextCanvas';
import type { QaFocusTarget } from './RightContextCanvasQaView';
import { createAppliedFilesSource } from './appliedFilesSource';
import { BRIEF_SOURCE_FILES } from '../state/briefScenario';
import { STIFEL_SOURCE_FILES } from './qaTriageData';
import { registerRuntimeSellerFiles } from './rightCanvasFileData';
import { GAP_FINDER_PROMPT } from '../state/copy';
import { selectCompositedTree } from '../state/reducer';
import type { SeatId } from '../state/persona';
import type { WorkspaceAction, WorkspaceState } from '../state/types';

export type AgentDockMode = 'collapsed' | 'docked' | 'expanded';

const AGENT_DOCK_BASIS = 'clamp(380px, 32vw, 460px)';

interface Props {
  state: WorkspaceState;
  dispatch: (action: WorkspaceAction) => void;
  seat: SeatId;
  openTabs: RightCanvasTab[];
  activeTab: RightCanvasTab | null;
  dockMode: AgentDockMode;
  onDockModeChange: (mode: AgentDockMode) => void;
  onNewChat: () => void;
  onOpenSkillsPage: () => void;
  onViewPlan: () => void;
  onApprovePlan: () => void;
  onOpenSavedFiles: () => void;
  onOpenQaItem: (itemId: string) => void;
  onOpenFilingReview: () => void;
  onOpenCitation: (fileId: string) => void;
  onAddTab: (tab: RightCanvasTab) => void;
  onSelectTab: (tab: RightCanvasTab) => void;
  onCloseTab: (tab: RightCanvasTab) => void;
  onShowIndex: () => void;
  notesByRowId: Record<string, string>;
  onNoteChange: (rowId: string, value: string) => void;
  selectedQaItemId: string | null;
}

export default function StructureWorkspace({
  state,
  dispatch,
  seat,
  openTabs,
  activeTab,
  dockMode,
  onDockModeChange,
  onNewChat,
  onOpenSkillsPage,
  onViewPlan,
  onApprovePlan,
  onOpenSavedFiles,
  onOpenQaItem,
  onOpenFilingReview,
  onOpenCitation,
  onAddTab,
  onSelectTab,
  onCloseTab,
  onShowIndex,
  notesByRowId,
  onNoteChange,
  selectedQaItemId,
}: Props) {
  const [qaFocusTarget, setQaFocusTarget] = useState<QaFocusTarget | null>(null);

  const appliedFilesSource = useMemo(
    () => (state.structureApplied ? createAppliedFilesSource(selectCompositedTree(state)) : null),
    [
      state.structureApplied,
      state.tree,
      state.proposals,
      state.localProposals,
      state.overrides,
      state.pendingNewFolder,
    ]
  );

  useEffect(() => {
    registerRuntimeSellerFiles([...(appliedFilesSource?.files ?? []), ...STIFEL_SOURCE_FILES, ...BRIEF_SOURCE_FILES]);
  }, [appliedFilesSource]);

  // Structural payloads bring the structure back: if a tab opens while the agent is
  // full-screen, dock the agent so the tree takes the stage (M3 transition grammar).
  useEffect(() => {
    if (activeTab && dockMode === 'expanded') onDockModeChange('docked');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const openFilePreview = (fileId: string) => onAddTab(`file:${fileId}` as RightCanvasTab);
  const openFocusedQa = (target: QaFocusTarget) => {
    setQaFocusTarget(target);
    onAddTab('qa');
  };

  const agentExpanded = dockMode === 'expanded';
  const showFilingAnnouncement = activeTab === 'filing-review' && !state.structureApplied;

  return (
    <Box sx={{ height: '100%', minHeight: 0, display: 'flex', overflow: 'hidden', bgcolor: 'background.paper', position: 'relative' }}>
      {!agentExpanded ? (
        <Box sx={{ flex: 1, minWidth: 0, height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{
              minHeight: 67,
              px: 2.5,
              pt: 3.5,
              pb: 1,
              boxSizing: 'border-box',
              flexShrink: 0,
              overflowX: 'auto',
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
            }}
          >
            <IndexTabPill selected={activeTab === null} onSelect={onShowIndex} />
            {openTabs.map((tab) => (
              <ContextTabPill
                key={tab}
                tab={tab}
                selected={activeTab === tab}
                onSelect={onSelectTab}
                onClose={onCloseTab}
              />
            ))}
            <Box sx={{ flex: 1 }} />
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 600,
                color: 'text.secondary',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '999px',
                px: 1,
                py: 0.25,
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              Sandbox · unpublished
            </Typography>
          </Stack>

          {showFilingAnnouncement ? (
            <Box
              sx={{
                mx: 2.5,
                mb: 1,
                px: 1.5,
                py: 0.75,
                borderRadius: 2,
                bgcolor: 'action.hover',
                flexShrink: 0,
              }}
            >
              <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                Structure mode — the agent&apos;s proposal is staged on the room tree. Nothing moves
                until you approve. Chat stays docked on the right; the Index pill takes you back.
              </Typography>
            </Box>
          ) : null}

          <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
            {activeTab ? (
              <RightCanvasTabContent
                activeTab={activeTab}
                state={state}
                dispatch={dispatch}
                notesByRowId={notesByRowId}
                onNoteChange={onNoteChange}
                bottomInset={0}
                filesSource={appliedFilesSource}
                onAddTab={onAddTab}
                onOpenFilePreview={openFilePreview}
                onOpenQa={openFocusedQa}
                qaFocusTarget={qaFocusTarget}
                selectedQaItemId={selectedQaItemId}
              />
            ) : (
              <IndexRestingView
                state={state}
                dispatch={dispatch}
                seat={seat}
                filesSource={appliedFilesSource}
                onOpenFile={openFilePreview}
                onOpenQa={openFocusedQa}
                onDockModeChange={onDockModeChange}
              />
            )}
          </Box>
        </Box>
      ) : null}

      <AgentDock
        state={state}
        dispatch={dispatch}
        seat={seat}
        dockMode={dockMode}
        onDockModeChange={onDockModeChange}
        onNewChat={onNewChat}
        onOpenSkillsPage={onOpenSkillsPage}
        onViewPlan={onViewPlan}
        onApprovePlan={onApprovePlan}
        onOpenSavedFiles={onOpenSavedFiles}
        onOpenQaItem={onOpenQaItem}
        onOpenFilingReview={onOpenFilingReview}
        onOpenCitation={onOpenCitation}
        composerPlaceholder={getComposerPlaceholderForRightTab(activeTab)}
      />
    </Box>
  );
}

function IndexTabPill({ selected, onSelect }: { selected: boolean; onSelect: () => void }) {
  return (
    <Box
      role="tab"
      aria-selected={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        onSelect();
      }}
      sx={{
        minHeight: 30,
        borderRadius: '999px',
        border: '1px solid',
        borderColor: selected ? 'text.primary' : 'divider',
        px: 1.25,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        fontSize: 13,
        fontWeight: selected ? 500 : 400,
        color: 'text.primary',
        bgcolor: selected ? 'action.hover' : 'background.paper',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        outline: 'none',
        flexShrink: 0,
        '&:focus-visible': {
          boxShadow: (theme) => `0 0 0 2px ${theme.palette.action.focus}`,
        },
      }}
    >
      <FontAwesomeIcon icon={faFolderTree} style={{ fontSize: 12, flexShrink: 0 }} />
      Index
    </Box>
  );
}

function IndexRestingView({
  state,
  dispatch,
  seat,
  filesSource,
  onOpenFile,
  onOpenQa,
  onDockModeChange,
}: {
  state: WorkspaceState;
  dispatch: (action: WorkspaceAction) => void;
  seat: SeatId;
  filesSource: ReturnType<typeof createAppliedFilesSource> | null;
  onOpenFile: (fileId: string) => void;
  onOpenQa: (target: QaFocusTarget) => void;
  onDockModeChange: (mode: AgentDockMode) => void;
}) {
  const startFlow = (action: WorkspaceAction) => {
    onDockModeChange('docked');
    dispatch(action);
  };

  const filed = state.structureApplied && state.filingVariant === 'uploads';
  const clientDropApproved = state.structureApplied && state.filingVariant === 'client-drop';
  const tidied = state.structureApplied && state.filingVariant === 'retro';

  // The review queue (P0.1): every "agent proposes, banker approves" job lands here, on
  // the structure — new uploads, the client's overnight drop, and the retro sweep of
  // files already in the room. The gap check rides along as the airtight-before-the-
  // senior-looks job.
  const queueRows: Array<{
    key: string;
    icon: IconDefinition;
    title: string;
    detail: string;
    cta: string | null;
    onClick: () => void;
  }> = [
    {
      key: 'uploads',
      icon: faInboxIn,
      title: filed
        ? 'Uploads filed — 4 held files remain in staging with notes'
        : '07 New uploads · 18 files waiting to be filed',
      detail: 'Your batch from tonight, matched against the sandbox structure.',
      cta: filed ? null : 'File with Datasite AI',
      onClick: () => startFlow({ type: 'SELECT_FILING_PROMPT' }),
    },
    {
      key: 'client-drop',
      icon: faFileImport,
      title: clientDropApproved
        ? 'Client drop approved — 2 held files carry chase notes'
        : 'Client drop · 6 files added overnight (client workspace)',
      detail: 'The client acted in the sandbox; nothing is bidder-visible until you approve.',
      cta: clientDropApproved ? null : 'Review client drop',
      onClick: () => startFlow({ type: 'SELECT_CLIENT_DROP_PROMPT' }),
    },
    ...(seat === 'tom'
      ? [
          {
            key: 'retro',
            icon: faBroom,
            title: tidied
              ? 'Existing files tidied — renames and moves applied in the sandbox'
              : 'Existing files · last sweep found 8 issues in what’s already filed',
            detail: 'Misfiles, naming breaks, and version pairs — not just new uploads.',
            cta: tidied ? null : 'Tidy the room',
            onClick: () => startFlow({ type: 'SELECT_RETRO_FILING_PROMPT' }),
          },
          {
            key: 'gaps',
            icon: faListCheck,
            title: 'Gap check before the senior pass',
            detail: 'Compare the room against your request list and comparable deals.',
            cta: 'Find the gaps',
            onClick: () => startFlow({ type: 'CHAT_PROMPT_SUBMITTED', prompt: GAP_FINDER_PROMPT }),
          },
        ]
      : []),
  ];

  return (
    <Stack sx={{ height: '100%', minHeight: 0 }}>
      <Stack
        spacing={0}
        sx={{
          mx: 2.5,
          mb: 1.5,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          bgcolor: 'background.default',
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2, pt: 1.25, pb: 0.75 }}>
          <Typography sx={{ fontSize: 12.5, fontWeight: 650, color: 'text.primary' }}>
            Your review queue
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
            Sandbox — bidders see nothing until you approve and publish
          </Typography>
        </Stack>
        {queueRows.map((row) => (
          <Stack
            key={row.key}
            direction="row"
            alignItems="center"
            spacing={1.25}
            sx={{
              px: 2,
              py: 1,
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box sx={{ color: 'text.secondary', flexShrink: 0, width: 18 }}>
              <FontAwesomeIcon icon={row.icon} style={{ fontSize: 14 }} />
            </Box>
            <Stack spacing={0} sx={{ minWidth: 0, flex: 1 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {row.title}
              </Typography>
              <Typography sx={{ fontSize: 11.5, color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {row.detail}
              </Typography>
            </Stack>
            {row.cta ? (
              <HaloButton size="small" variant="outlined" onClick={row.onClick} sx={{ textTransform: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
                {row.cta}
              </HaloButton>
            ) : null}
          </Stack>
        ))}
      </Stack>

      <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <RightContextCanvasFilesView
          mode="index"
          source={filesSource ?? undefined}
          attachedFileIds={state.attachedFileIds}
          attachedFolderIds={state.attachedFolderIds}
          onToggleFileAttachment={(fileId) => dispatch({ type: 'TOGGLE_ATTACHMENT', fileId })}
          onToggleFolderAttachment={(folderId) => {
            const nextFolderIds = state.attachedFolderIds.includes(folderId)
              ? state.attachedFolderIds.filter((id) => id !== folderId)
              : [...state.attachedFolderIds, folderId];
            dispatch({ type: 'SET_CONTEXT_REFERENCES', fileIds: state.attachedFileIds, folderIds: nextFolderIds });
          }}
          onOpenQa={onOpenQa}
          onOpenFile={onOpenFile}
        />
      </Box>
    </Stack>
  );
}

function AgentDock({
  state,
  dispatch,
  seat,
  dockMode,
  onDockModeChange,
  onNewChat,
  onOpenSkillsPage,
  onViewPlan,
  onApprovePlan,
  onOpenSavedFiles,
  onOpenQaItem,
  onOpenFilingReview,
  onOpenCitation,
  composerPlaceholder,
}: {
  state: WorkspaceState;
  dispatch: (action: WorkspaceAction) => void;
  seat: SeatId;
  dockMode: AgentDockMode;
  onDockModeChange: (mode: AgentDockMode) => void;
  onNewChat: () => void;
  onOpenSkillsPage: () => void;
  onViewPlan: () => void;
  onApprovePlan: () => void;
  onOpenSavedFiles: () => void;
  onOpenQaItem: (itemId: string) => void;
  onOpenFilingReview: () => void;
  onOpenCitation: (fileId: string) => void;
  composerPlaceholder?: string;
}) {
  // Collapsed: no side strip — the agent waits as a floating button bottom-right and
  // expands back to the docked rail on click.
  if (dockMode === 'collapsed') {
    return (
      <Tooltip title="Open Datasite AI">
        <IconButton
          aria-label="Open Datasite AI"
          onClick={() => onDockModeChange('docked')}
          sx={{
            position: 'absolute',
            right: 24,
            bottom: 24,
            zIndex: 6,
            width: 52,
            height: 52,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.16)',
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          <AiSparkleBadge size={30} iconSize={20} />
        </IconButton>
      </Tooltip>
    );
  }

  const expanded = dockMode === 'expanded';
  const showEmpty = state.stage === 'chat-empty';
  const composerLoading = state.stage === 'chat-processing-recommendation' || state.stage === 'save-processing';

  return (
    <Box
      sx={{
        flex: expanded ? '1 1 0' : `0 0 ${AGENT_DOCK_BASIS}`,
        width: expanded ? 'auto' : AGENT_DOCK_BASIS,
        minWidth: 0,
        height: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        borderLeft: expanded ? 0 : '1px solid',
        borderColor: 'divider',
        transition: 'flex-basis 280ms cubic-bezier(0.2, 0, 0, 1)',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.75}
        sx={{ minHeight: 67, px: 2, pt: 3.5, pb: 1, boxSizing: 'border-box', flexShrink: 0 }}
      >
        <AiSparkleBadge size={20} iconSize={13} />
        <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: 'text.primary' }}>
          Datasite AI
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Tooltip title="New chat">
          <IconButton size="small" aria-label="New chat" onClick={onNewChat} sx={{ width: 30, height: 30 }}>
            <FontAwesomeIcon icon={faPlus} style={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Skills">
          <IconButton size="small" aria-label="Open skills" onClick={onOpenSkillsPage} sx={{ width: 30, height: 30 }}>
            <FontAwesomeIcon icon={faClipboardCheck} style={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title={expanded ? 'Dock beside the room' : 'Expand chat to full screen'}>
          <IconButton
            size="small"
            aria-label={expanded ? 'Dock Datasite AI beside the room' : 'Expand Datasite AI to full screen'}
            onClick={() => onDockModeChange(expanded ? 'docked' : 'expanded')}
            sx={{ width: 30, height: 30 }}
          >
            <FontAwesomeIcon
              icon={expanded ? faArrowDownLeftAndArrowUpRightToCenter : faArrowUpRightAndArrowDownLeftFromCenter}
              style={{ fontSize: 13 }}
            />
          </IconButton>
        </Tooltip>
        {!expanded ? (
          <Tooltip title="Hide Datasite AI">
            <IconButton size="small" aria-label="Hide Datasite AI" onClick={() => onDockModeChange('collapsed')} sx={{ width: 30, height: 30 }}>
              <FontAwesomeIcon icon={faSidebarFlip} style={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
        ) : null}
      </Stack>

      <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', overscrollBehavior: 'contain', px: 2, py: 1.5 }}>
        <Box sx={{ width: expanded ? 'min(760px, 100%)' : '100%', mx: 'auto' }}>
          {showEmpty ? (
            <DockEmptyState seat={seat} dispatch={dispatch} />
          ) : (
            <ChatMessageList
              state={state}
              onViewPlan={onViewPlan}
              onApprovePlan={onApprovePlan}
              onOpenSavedFiles={onOpenSavedFiles}
              onOpenQaItem={onOpenQaItem}
              onOpenFilingReview={onOpenFilingReview}
              onToggleRationale={() => dispatch({ type: 'SHOW_RATIONALE' })}
              onOpenCitation={onOpenCitation}
            />
          )}
        </Box>
      </Box>

      <Box sx={{ px: 2, pb: 2, flexShrink: 0 }}>
        <Box sx={{ width: expanded ? 'min(600px, 100%)' : '100%', mx: 'auto' }}>
          <ChatComposer
            compact={!expanded}
            large={expanded}
            showPoweredLine={false}
            loading={composerLoading}
            value={state.composerValue}
            placeholder={composerPlaceholder}
            attachedFileIds={state.attachedFileIds}
            attachedFolderIds={state.attachedFolderIds}
            onChange={(value) => dispatch({ type: 'CHAT_PROMPT_CHANGED', value })}
            onSubmit={(prompt) => dispatch({ type: 'CHAT_PROMPT_SUBMITTED', prompt })}
            onContextChange={({ fileIds, folderIds }) => dispatch({ type: 'SET_CONTEXT_REFERENCES', fileIds, folderIds })}
          />
        </Box>
      </Box>
    </Box>
  );
}

function DockEmptyState({ seat, dispatch }: { seat: SeatId; dispatch: (action: WorkspaceAction) => void }) {
  const copy = getEmptyStateCopy('chat', seat);

  const handlePromptClick = (prompt: EmptyStatePrompt) => {
    if (prompt.action === 'select-folder') {
      dispatch({ type: 'SELECT_FOLDER_PROMPT' });
      return;
    }
    if (prompt.action === 'select-filing') {
      dispatch({ type: 'SELECT_FILING_PROMPT' });
      return;
    }
    if (prompt.action === 'select-retro') {
      dispatch({ type: 'SELECT_RETRO_FILING_PROMPT' });
      return;
    }
    if (prompt.action === 'select-client-drop') {
      dispatch({ type: 'SELECT_CLIENT_DROP_PROMPT' });
      return;
    }
    if (prompt.action === 'select-brief') {
      dispatch({ type: 'SELECT_BRIEF_PROMPT' });
      return;
    }
    dispatch({ type: 'CHAT_PROMPT_SUBMITTED', prompt: prompt.prompt });
  };

  return (
    <Stack spacing={1.5} sx={{ pt: 1 }}>
      <Typography sx={{ fontSize: 15, fontWeight: 500, color: 'text.primary' }}>
        {copy.title}
      </Typography>
      <Stack spacing={0.75} alignItems="stretch">
        {copy.prompts.map((prompt) => (
          <HaloButton
            key={prompt.label}
            size="small"
            variant="outlined"
            startIcon={<FontAwesomeIcon icon={prompt.icon} />}
            onClick={() => handlePromptClick(prompt)}
            sx={{ textTransform: 'none', justifyContent: 'flex-start' }}
          >
            {prompt.label}
          </HaloButton>
        ))}
      </Stack>
      <Typography variant="caption" sx={{ color: 'text.disabled' }}>
        {copy.footnote}
      </Typography>
    </Stack>
  );
}
