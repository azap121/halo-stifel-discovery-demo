/**
 * BuyerPanel — slide-in detail panel for a single buyer.
 *
 * Five tabs: Summary (default) / History / Contacts / Notes / News.
 * Header has fullscreen toggle, watch toggle, close. Footer surfaces
 * the contextual next-action for the buyer's stage.
 *
 * Add-contact and add-note flows expand the panel and use the new
 * real-estate on the RHS for the form.
 */
import {
  faAnchor,
  faArrowUpRightFromSquare,
  faCheck,
  faChevronDown,
  faChevronUp,
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faCircleQuestion,
  faClipboard,
  faCompress,
  faEnvelope,
  faExpand,
  faExternalLink,
  faFileLines,
  faFlag,
  faGlobe,
  faMagnifyingGlass,
  faMessage,
  faPencil,
  faPenToSquare,
  faPlus,
  faStickyNote,
  faTrashCan,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  IconButton,
  LinearProgress,
  Link,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { moondust, amethyst, tanzanite } from '~/theme/halo/theme';
import { useEffect, useMemo, useState } from 'react';
import {
  HaloChip,
  HaloIconButton,
  HaloMenu,
  HaloSelect,
  HaloSwitch,
} from '~/theme/halo/components';
import { amber } from '~/theme/halo/theme';
import {
  PRIORITIES,
  PROJECT_USERS,
  STAGES,
  TYPES,
  fmtAbsolute,
  fmtRelative,
  hqLabel,
  nextActionFor,
  userById,
  type Buyer,
  type BuyerType,
  type Contact,
  type HistoryEvent,
  type Note,
  type Priority,
  type Stage,
} from '../../../Joe/BuyerTrackerOutreach/data';
import {
  AnchorIcon,
  OwnerAvatar,
  PriorityPill,
  SourcePill,
  StagePill,
  TypePill,
  WarningIcon,
} from './BuyerPills';

export type PanelTab = 'summary' | 'company' | 'history' | 'contacts' | 'notes' | 'news';

interface Props {
  buyer: Buyer;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onClose: () => void;
  onUpdate: (patch: Partial<Buyer>) => void;
  onAddContact: (c: Contact) => void;
  onRemoveContact: (id: string) => void;
  onAddNote: (n: Note) => void;
  onUpdateNote: (id: string, patch: Partial<Note>) => void;
  onMarkTaskDone: (id: string) => void;
  onMarkNewsSeen: (id: string) => void;
  onPanelAction: (action: string) => void;
  initialTab?: PanelTab;
}

export default function BuyerPanel({
  buyer,
  fullscreen,
  onToggleFullscreen,
  onClose,
  onUpdate,
  onAddContact,
  onRemoveContact,
  onAddNote,
  onUpdateNote,
  onMarkTaskDone,
  onMarkNewsSeen,
  onPanelAction,
  initialTab,
}: Props) {
  const [tab, setTab] = useState<PanelTab>(initialTab ?? 'summary');
  const [addContactOpen, setAddContactOpen] = useState(false);
  // Note compose / edit state. `noteFormState` is either:
  //   - 'closed'
  //   - 'adding'
  //   - { editing: <noteId> }
  // Both compose flows share the same left rail and auto-fullscreen.
  const [noteFormState, setNoteFormState] = useState<
    'closed' | 'adding' | { editing: string }
  >('closed');
  const noteFormOpen = noteFormState !== 'closed';
  const editingNoteId =
    typeof noteFormState === 'object' ? noteFormState.editing : null;

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab, buyer.id]);

  // Counts that drive tab labels.
  const unseenNews = buyer.news.filter((n) => !n.seen).length;

  const action = nextActionFor(buyer.stage);

  // Force panel into "expanded" layout when one of the add/edit forms is open.
  const showAddForm = (addContactOpen && tab === 'contacts') || (noteFormOpen && tab === 'notes');
  const expanded = fullscreen || showAddForm;

  // Adding a contact, or adding / editing a note, should keep the drawer
  // fullscreen so the form has room to breathe to the left of the tab
  // content. We flip TO fullscreen both when the form first opens AND if
  // anything else (e.g. an external state change) ever drops fullscreen
  // back to false while the form is still open — i.e. the form being open
  // is an invariant guarantee of fullscreen. Closing the form leaves the
  // drawer where the user had it.
  const formOpen = addContactOpen || noteFormOpen;
  useEffect(() => {
    if (formOpen && !fullscreen) {
      onToggleFullscreen();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formOpen, fullscreen]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      <Box sx={{ flexShrink: 0, px: 3, pt: 2.25, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
          {/* Title row: anchor chip + name + passed-reason / NDA-state hints */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1.25} sx={{ flexWrap: 'wrap' }}>
              {buyer.anchor && <AnchorIcon size={12} />}
              <Typography variant="h6" sx={{ fontWeight: 600 }}>{buyer.name}</Typography>
              {buyer.passedReason && (
                <Tooltip title={`Passed reason: ${buyer.passedReason}`}>
                  <Box component="span" sx={{ color: 'text.secondary', cursor: 'help', display: 'inline-flex' }}>
                    <FontAwesomeIcon icon={faCircleInfo} />
                  </Box>
                </Tooltip>
              )}
              {buyer.ndaInNegotiation && (
                <HaloChip size="small" color="warning" variant="outlined" label="In negotiation" />
              )}
            </Stack>
          </Box>
          {/* Action cluster — Watch lives in the footer now alongside Pass
              and the primary next-action, so the header only carries the
              window controls (fullscreen + close). When a form is open
              the contract action additionally closes the form, since the
              two-column form layout requires fullscreen — collapsing the
              panel and the form together preserves the invariant that
              "form open ⇒ panel expanded". */}
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Tooltip
              title={
                formOpen
                  ? 'Close form and collapse panel'
                  : fullscreen
                    ? 'Collapse panel'
                    : 'Expand panel'
              }
            >
              <HaloIconButton
                size="small"
                aria-label={fullscreen ? 'Collapse panel' : 'Expand panel'}
                onClick={() => {
                  if (formOpen) {
                    setAddContactOpen(false);
                    setNoteFormState('closed');
                  }
                  onToggleFullscreen();
                }}
              >
                <FontAwesomeIcon icon={fullscreen ? faCompress : faExpand} />
              </HaloIconButton>
            </Tooltip>
            <HaloIconButton size="small" onClick={onClose} aria-label="Close">
              <FontAwesomeIcon icon={faXmark} />
            </HaloIconButton>
          </Stack>
        </Stack>

        {/* Metadata panel — Stage / Type / Priority / Assignee / Last activity
            and (when applicable) a Requires-attention badge. Reads as a row
            of small label-above-value cells. */}
        <MetadataPanel buyer={buyer} />
      </Box>

      {/* ── TABS ───────────────────────────────────────────────────────── */}
      <Box sx={{ flexShrink: 0, px: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tab}
          onChange={(_, v: PanelTab) => setTab(v)}
          variant="scrollable"
          scrollButtons={false}
          sx={{ '& .MuiTab-root': { textTransform: 'none', minHeight: 44 } }}
        >
          <Tab value="summary" label="Summary" />
          <Tab value="company" label="Company info" />
          <Tab value="history" label="History" />
          <Tab value="contacts" label="Contacts" />
          <Tab value="notes" label="Notes" />
          <Tab
            value="news"
            label={
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <span>Company news</span>
                {unseenNews > 0 && <HaloChip size="small" color="primary" label="New" sx={{ height: 18, fontSize: 10 }} />}
              </Stack>
            }
          />
        </Tabs>
      </Box>

      {/* ── BODY ───────────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflowY: 'auto', display: 'flex' }}>
        {/* Left rail — Add contact form. Opens on the LEFT so the contact
            grid stays on the RHS and reads first. The drawer auto-fullscreens
            when this opens (see the useEffect above). */}
        {addContactOpen && tab === 'contacts' && (
          <Box
            sx={{
              width: 400,
              flexShrink: 0,
              borderRight: 1,
              borderColor: 'divider',
              bgcolor: 'background.paperAlt',
            }}
          >
            <AddContactForm
              onCancel={() => setAddContactOpen(false)}
              onAdd={(c) => {
                onAddContact(c);
                setAddContactOpen(false);
              }}
            />
          </Box>
        )}

        {/* Left rail — Add / edit note form. Same left-rail + auto-fullscreen
            pattern as Add contact, so both flows feel consistent. */}
        {noteFormOpen && tab === 'notes' && (
          <Box
            sx={{
              width: 400,
              flexShrink: 0,
              borderRight: 1,
              borderColor: 'divider',
              bgcolor: 'background.paperAlt',
            }}
          >
            <NoteForm
              initialNote={
                editingNoteId
                  ? buyer.notes.find((n) => n.id === editingNoteId) ?? null
                  : null
              }
              onCancel={() => setNoteFormState('closed')}
              onSave={(n, isEdit) => {
                if (isEdit) {
                  onUpdateNote(n.id, n);
                } else {
                  onAddNote(n);
                }
                setNoteFormState('closed');
              }}
            />
          </Box>
        )}

        <Box sx={{ flex: expanded ? 1 : 'unset', width: expanded ? 'auto' : '100%', p: 3, minWidth: 0 }}>
          {tab === 'summary' && (
            <SummaryTab
              buyer={buyer}
              onMarkTaskDone={onMarkTaskDone}
            />
          )}
          {tab === 'history' && <HistoryTab buyer={buyer} />}
          {tab === 'contacts' && (
            <ContactsTab
              buyer={buyer}
              onRemove={onRemoveContact}
              onAddOpen={() => setAddContactOpen(true)}
              addOpen={addContactOpen}
              fullscreen={fullscreen}
            />
          )}
          {tab === 'notes' && (
            <NotesTab
              buyer={buyer}
              onAddOpen={() => setNoteFormState('adding')}
              onEditOpen={(id) => setNoteFormState({ editing: id })}
              addOpen={noteFormOpen}
              editingId={editingNoteId}
            />
          )}
          {tab === 'company' && (
            <CompanyInfoTab buyer={buyer} onUpdate={onUpdate} />
          )}
          {tab === 'news' && <NewsTab buyer={buyer} onSeen={onMarkNewsSeen} />}
        </Box>

      </Box>

      {/* ── FOOTER ─────────────────────────────────────────────────────── */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={3}
        sx={{ flexShrink: 0, px: 3, py: 2.25, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paperAlt' }}
      >
        <Button
          variant="text"
          color="inherit"
          startIcon={<FontAwesomeIcon icon={faExternalLink} />}
          onClick={() => onPanelAction('view-portal')}
          sx={{ color: 'text.secondary' }}
        >
          View buyer portal as buyer
        </Button>
        <Stack direction="row" spacing={2.5} alignItems="center">
          {/* Watch toggle — rendered as a switch so it reads as a stateful
              setting (on / off) rather than a momentary command. Lives in
              the footer alongside Pass + the primary next-action. */}
          {/* Outer Box pushes the switch group away from the Pass button.
              Direct child of Stack so its right margin composes with the
              Stack's spacing (i.e. mr here adds *on top of* the Stack
              gap), producing a visibly larger gap from switch → Pass
              than from Pass → primary action. */}
          <Box sx={{ display: 'inline-flex', mr: 3 }}>
            <Tooltip title={buyer.watching ? 'You\'ll be notified when something changes for this buyer' : 'Get notified when something changes for this buyer'}>
              <span>
                <HaloSwitch
                  checked={buyer.watching}
                  onChange={() => onUpdate({ watching: !buyer.watching })}
                  label="Watch"
                  labelPlacement="start"
                  labelProps={{
                    sx: {
                      ml: 0,
                      '& .MuiFormControlLabel-label': { fontSize: 13, color: 'text.primary', mr: 1 },
                    },
                  }}
                />
              </span>
            </Tooltip>
          </Box>
          {/* Pass is available at every workflow stage except the
              terminal "Passed" state — a buyer can be passed on at any
              point in the pipeline, not just at the gates flagged by
              nextActionFor. */}
          {buyer.stage !== 'Passed' && (
            <PassButton onPick={(reason) => onPanelAction(`pass:${reason}`)} />
          )}
          <Button
            variant="contained"
            color="primary"
            onClick={() => onPanelAction('primary')}
          >
            {action.label}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

// ── Summary tab ────────────────────────────────────────────────────────────

function SummaryTab({
  buyer,
  onMarkTaskDone,
}: {
  buyer: Buyer;
  onMarkTaskDone: (id: string) => void;
}) {
  const theme = useTheme();
  const fitLabel =
    buyer.score >= 85
      ? 'Strong fit'
      : buyer.score >= 70
        ? 'Good fit'
        : buyer.score >= 50
          ? 'Conditional'
          : 'Weak fit';

  return (
    <Stack spacing={3.5} sx={{ pb: 4 }}>
      {/* The summary tab carries no metadata of its own — the buyer
          metadata panel in the drawer header is the source of truth.
          Sections below, in order:
              Score → AI summary → Score over time → Warnings → Q&A → Tasks.
          The outer pb keeps the last section (Tasks) clear of the
          panel footer when the content scrolls to the bottom. */}

      {/* ── Score (flat section — not a collapsable card) ───────────
          Title row is now just "Score" — the qualitative fit label
          ("Strong fit" / "Good fit" / etc.) sits inside ScoreBreakdown
          alongside the donut so it aligns with the rest of the score
          content (the metric breakdown bars below). */}
      <Box>
        <Typography
          variant="subtitle2"
          sx={{ color: 'text.primary', fontWeight: 600, fontSize: 14, mb: 1.5 }}
        >
          Score
        </Typography>
        <ScoreBreakdown buyer={buyer} fitLabel={fitLabel} />
      </Box>

      {/* ── AI summary (sits directly under the Score breakdown — it
          interprets the score, so it reads more naturally next to it
          than separated by the trend chart) ────────────────────────── */}
      <AiSummaryCard text={buyer.scoreBreakdown.aiSummary} />

      {/* ── Score over time (chart-only section, split off from the
          score datapoints above so the trend reads as a deliberate
          standalone view) ───────────────────────────────────────────── */}
      <Box>
        <Typography
          variant="subtitle2"
          sx={{ color: 'text.primary', fontWeight: 600, fontSize: 14, mb: 1.5 }}
        >
          Score over time
        </Typography>
        <ScoreSparkline values={buyer.scoreBreakdown.trend} />
      </Box>

      {/* ── Warnings — discrete cards, not an accordion ──────────────
          Each warning gets its own bordered card with a subtle warning
          tint. When there are no warnings we collapse the whole section
          to just the title + a count of 0 — no empty-state graphic. */}
      <Box>
        <SectionTitleWithCount
          title="Warnings"
          count={buyer.warnings.length}
          warning={buyer.warnings.length > 0}
        />
        {buyer.warnings.length > 0 && (
          <Stack spacing={1}>
            {[...buyer.warnings].sort((a, b) => a.priority - b.priority).map((w) => (
              <Box
                key={w.id}
                sx={{
                  p: 1.5,
                  border: 1,
                  borderColor: 'divider',
                  bgcolor: 'background.paperAlt',
                  borderRadius: 1,
                }}
              >
                <Stack direction="row" alignItems="flex-start" spacing={1}>
                  <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 14, color: theme.palette.warning.main, marginTop: 4 }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2">{w.text}</Typography>
                    {w.suggestedTask && (
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5 }}>
                        <Button size="small" startIcon={<FontAwesomeIcon icon={faPlus} />} sx={{ p: 0.25, minWidth: 0, fontSize: 12 }}>
                          Add task: {w.suggestedTask.description}
                        </Button>
                      </Stack>
                    )}
                  </Box>
                </Stack>
              </Box>
            ))}
          </Stack>
        )}
      </Box>

      {/* ── Q&A ──────────────────────────────────────────────────── */}
      <Box>
        <SectionTitleWithCount
          title="Open questions"
          count={buyer.openQuestions.length}
        />
        {buyer.openQuestions.length > 0 && (
          <Stack spacing={1.25}>
            {[...buyer.openQuestions].sort((a, b) => a.ts.localeCompare(b.ts)).map((q) => {
              const author = userById(q.authorId);
              // V1 doesn't carry per-question stage or assignee, so we
              // illustrate them from the buyer's current stage and owner
              // (this prototype is illustrative, not real data).
              const assignee = userById(buyer.ownerId);
              return (
                <Box key={q.id} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'background.paperAlt' }}>
                  <Typography variant="body2">{q.question}</Typography>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.75, flexWrap: 'wrap', color: 'text.secondary' }}>
                    {/* User who posed */}
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <OwnerAvatar ownerId={q.authorId} size={18} />
                      <Typography variant="caption">{author ? `${author.first} ${author.last}` : 'Unknown'}</Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                    {/* Stage at which the question was created */}
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Typography variant="caption">Created in</Typography>
                      <StagePill stage={buyer.stage} compact />
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                    {/* Requires-attention flag */}
                    {q.status === 'Open' ? (
                      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: 'warning.dark' }}>
                        <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 11 }} />
                        <Typography variant="caption" sx={{ fontWeight: 500 }}>Requires attention</Typography>
                      </Stack>
                    ) : (
                      <Typography variant="caption">{q.status}</Typography>
                    )}
                    <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                    {/* Assignee */}
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Typography variant="caption">Assignee</Typography>
                      <OwnerAvatar ownerId={assignee?.id ?? null} size={18} />
                      {assignee && (
                        <Typography variant="caption">{assignee.first} {assignee.last}</Typography>
                      )}
                    </Stack>
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>

      {/* ── Tasks ──────────────────────────────────────────────────── */}
      <Box>
        <SectionTitleWithCount
          title="Open tasks"
          count={buyer.tasks.length}
        />
        {buyer.tasks.length > 0 && (
          <Stack spacing={1.25}>
            {sortedTasks(buyer.tasks).map((t) => {
              const assignee = userById(t.assigneeId);
              const due = t.due ? new Date(t.due) : null;
              const overdue = due ? due.getTime() < Date.now() && !t.done : false;
              const isMine = assignee?.first === 'Sarah'; // pretend Sarah is "me"
              return (
                <Box key={t.id} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'background.paperAlt', opacity: t.done ? 0.55 : 1 }}>
                  <Stack direction="row" alignItems="flex-start" spacing={1}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ textDecoration: t.done ? 'line-through' : 'none' }}>
                        {t.description}
                      </Typography>
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap', color: 'text.secondary' }}>
                        {/* Priority flag — only when set */}
                        {t.priority && (
                          <>
                            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: 'warning.dark' }}>
                              <FontAwesomeIcon icon={faFlag} style={{ fontSize: 11 }} />
                              <Typography variant="caption" sx={{ fontWeight: 500 }}>Priority</Typography>
                            </Stack>
                            <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                          </>
                        )}
                        {/* Due date — relative time, red when overdue */}
                        {t.due ? (
                          <Tooltip title={fmtAbsolute(t.due)}>
                            <Typography
                              variant="caption"
                              sx={{ color: overdue ? 'error.main' : 'text.secondary', fontWeight: overdue ? 500 : 400, cursor: 'help' }}
                            >
                              Due {fmtRelative(t.due)}
                            </Typography>
                          </Tooltip>
                        ) : (
                          <Typography variant="caption">No due date</Typography>
                        )}
                        <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                        {/* Assignee */}
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                          <OwnerAvatar ownerId={t.assigneeId} size={18} />
                          <Typography variant="caption">
                            {assignee ? `${assignee.first} ${assignee.last}` : 'Unassigned'}
                          </Typography>
                        </Stack>
                      </Stack>
                    </Box>
                    {isMine && !t.done && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<FontAwesomeIcon icon={faCheck} />}
                        onClick={() => onMarkTaskDone(t.id)}
                      >
                        Mark done
                      </Button>
                    )}
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>

    </Stack>
  );
}

function sortedTasks(tasks: Buyer['tasks']) {
  // Most overdue first; if due is null, oldest first.
  return [...tasks].sort((a, b) => {
    const da = a.due ? new Date(a.due).getTime() : Infinity;
    const db = b.due ? new Date(b.due).getTime() : Infinity;
    if (da !== db) return da - db;
    return a.ts.localeCompare(b.ts);
  });
}

function SectionTitle({ children, endAction }: { children: React.ReactNode; endAction?: string }) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
      <Typography variant="subtitle2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: 14 }}>
        {children}
      </Typography>
      {endAction && (
        // Plain text link — no external-arrow icon, since this navigates to a
        // sibling tab inside the same panel, not a new page.
        <Button size="small" variant="text" sx={{ fontSize: 12, p: 0, minWidth: 0, textTransform: 'none' }}>
          {endAction}
        </Button>
      )}
    </Stack>
  );
}

/** Section title that always carries a count next to the label, even
 *  when the count is zero. Used by Warnings / Q&A / Tasks on the
 *  Summary tab so the null state collapses to just "Title 0" instead
 *  of an empty-state graphic.
 *
 *  Count renders as plain muted typography (not a chip) so the section
 *  headers read as compact text rather than pill-decorated tags. */
function SectionTitleWithCount({
  title,
  count,
  endAction,
  warning,
}: {
  title: string;
  count: number;
  endAction?: string;
  /** When true and count > 0, tint the count number with warning.dark
   *  so the section still reads as urgent. */
  warning?: boolean;
}) {
  const countColor = warning && count > 0 ? 'warning.dark' : 'text.secondary';
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
      <Stack direction="row" alignItems="baseline" spacing={0.75}>
        <Typography variant="subtitle2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: 14 }}>
          {title}
        </Typography>
        <Typography
          variant="subtitle2"
          sx={{
            color: countColor,
            fontWeight: warning && count > 0 ? 600 : 400,
            fontSize: 14,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {count}
        </Typography>
      </Stack>
      {endAction && (
        <Button size="small" variant="text" sx={{ fontSize: 12, p: 0, minWidth: 0, textTransform: 'none' }}>
          {endAction}
        </Button>
      )}
    </Stack>
  );
}

/** Standalone AI-summary card. Uses the exact same animated-sparkle +
 *  text-shimmer treatment as the Q&A prototype's AI suggestion bubble
 *  (src/projects/Joe/QAndAOutreach20/components/Main.tsx#AIBubbleRow) so
 *  the two prototypes read as part of one design language:
 *    - Datasite AI mark in an amber-600 circle with the canonical 27x27
 *      Halo AI-sparkle path inside.
 *    - The sparkle spins 720° once on mount (1200ms cubic-bezier).
 *    - The body text runs a single shimmer sweep on mount via a
 *      moving lighter-band linear gradient clipped to text. */
function AiSummaryCard({ text }: { text: string }) {
  return (
    <Stack spacing={0.75} sx={{ width: '100%' }}>
      {/* Header: animated AI mark + label */}
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box
          sx={{
            width: 20,
            height: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            bgcolor: amber[600],
            flexShrink: 0,
            lineHeight: 0,
          }}
        >
          {/* Inline 27x27 Halo AI sparkle, bypassing FontAwesome so the
              wrapper span can own the one-shot 720° spin pivoting on the
              inner viewBox centre. */}
          <Box
            component="span"
            sx={{
              display: 'block',
              lineHeight: 0,
              animation: 'aiSparkleSpin 1200ms cubic-bezier(0.4, 0, 0.2, 1) 1',
              transformOrigin: 'center',
              '@keyframes aiSparkleSpin': {
                '0%':   { transform: 'rotate(0deg)' },
                '100%': { transform: 'rotate(720deg)' },
              },
            }}
          >
            <svg
              width={14}
              height={14}
              viewBox="0 0 27 27"
              fill="none"
              style={{ display: 'block' }}
            >
              <path
                d="M26.82 13.1288C18.18 13.0725 13.9388 8.84252 13.8825 0.191265V0H13.1287V0.191265C13.0725 8.83126 8.83125 13.0725 0.191248 13.1288H0V13.8825H0.191248C8.83125 13.9387 13.0725 18.18 13.1287 26.82V27.0113H13.8825V26.82C13.9388 18.18 18.18 13.9387 26.82 13.8825H27.0112V13.1288H26.82Z"
                fill="white"
              />
            </svg>
          </Box>
        </Box>
        <Typography
          variant="subtitle2"
          sx={{ color: 'text.primary', fontWeight: 600, fontSize: 14 }}
        >
          AI summary
        </Typography>
      </Stack>
      {/* Body: bordered card with a one-shot text shimmer sweep on mount */}
      <Box
        sx={(theme) => ({
          px: 2,
          py: 1.5,
          borderRadius: '4px',
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          '& .ai-shimmer-text': {
            background: `linear-gradient(110deg, ${theme.palette.text.primary} 35%, ${alpha(theme.palette.text.primary, 0.35)} 50%, ${theme.palette.text.primary} 65%)`,
            backgroundSize: '300% 100%',
            backgroundPosition: '100% center',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            animation: 'aiContentShimmer 1500ms cubic-bezier(0.4, 0, 0.2, 1) 1 forwards',
          },
          '@keyframes aiContentShimmer': {
            '0%':   { backgroundPosition: '100% center' },
            '100%': { backgroundPosition: '0% center' },
          },
        })}
      >
        <Typography
          className="ai-shimmer-text"
          sx={{
            fontSize: 14,
            fontWeight: 300,
            lineHeight: 1.55,
            color: 'text.primary',
            whiteSpace: 'pre-wrap',
          }}
        >
          {text}
        </Typography>
      </Box>
    </Stack>
  );
}

function CollapsibleSection({
  title,
  children,
  countDecoration,
  warning,
  expanded,
  onToggle,
  headerExtra,
}: {
  title: string;
  children: React.ReactNode;
  countDecoration?: number;
  warning?: boolean;
  expanded: boolean;
  onToggle: () => void;
  /** Rendered immediately to the right of the title (left-aligned), not
   *  pushed to the far edge — so e.g. the Score donut sits beside the
   *  word "Score" rather than hugging the chevron. */
  headerExtra?: React.ReactNode;
}) {
  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        onClick={onToggle}
        sx={{ p: 1.5, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
      >
        <Typography variant="subtitle2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: 14 }}>
          {title}
        </Typography>
        {countDecoration !== undefined && countDecoration > 0 && (
          <HaloChip
            size="small"
            label={countDecoration}
            color={warning ? 'warning' : 'default'}
            variant={warning ? 'filled' : 'outlined'}
            sx={{ height: 20, fontSize: 11 }}
          />
        )}
        {headerExtra}
        <Box sx={{ flex: 1 }} />
        <FontAwesomeIcon icon={expanded ? faChevronUp : faChevronDown} />
      </Stack>
      {expanded && (
        <Box sx={{ p: 1.5, pt: 0.5 }}>{children}</Box>
      )}
    </Box>
  );
}

// ── Score visualisations ───────────────────────────────────────────────────

function ScoreDonut({ value, direction }: { value: number; direction: 1 | 0 | -1 }) {
  const theme = useTheme();
  const r = 14;
  const c = 2 * Math.PI * r;
  const fill = (value / 100) * c;
  const arrow = direction === 1 ? '↑' : direction === -1 ? '↓' : '·';
  const arrowColor = direction === 1
    ? theme.palette.success.main
    : direction === -1
      ? theme.palette.error.main
      : theme.palette.text.secondary;
  return (
    <Stack direction="row" alignItems="center" spacing={0.75}>
      <Box sx={{ position: 'relative', width: 40, height: 40, flexShrink: 0 }}>
        <svg viewBox="0 0 40 40" width={40} height={40}>
          <circle cx={20} cy={20} r={r} fill="none" stroke={alpha(theme.palette.text.primary, 0.1)} strokeWidth={4} />
          <circle
            cx={20}
            cy={20}
            r={r}
            fill="none"
            stroke={theme.palette.text.primary}
            strokeWidth={4}
            strokeDasharray={`${fill} ${c}`}
            transform="rotate(-90 20 20)"
            strokeLinecap="round"
          />
        </svg>
        <Typography
          variant="body2"
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 500,
            fontVariantNumeric: 'tabular-nums',
            fontSize: 13,
          }}
        >
          {value}
        </Typography>
      </Box>
      <Box component="span" sx={{ width: 12, color: arrowColor, fontSize: 14, lineHeight: 1, textAlign: 'center' }}>{arrow}</Box>
    </Stack>
  );
}

function ScoreBreakdown({ buyer, fitLabel }: { buyer: Buyer; fitLabel: string }) {
  const theme = useTheme();
  const bd = buyer.scoreBreakdown;
  // Stage of workflow: derive a 0–100 contribution from the buyer's current
  // stage. Earlier stages contribute less; later stages contribute more.
  // Passed deliberately scores 0 since it isn't progressing.
  const stageProgress = stageProgressScore(buyer.stage);
  const metrics: Array<[string, number]> = [
    ['Visits to buyer portal', bd.visits * 7],
    ['Time on buyer portal', Math.min(100, bd.timeOnPortal / 2.4)],
    ['Breadth of Q&A questions', bd.qaBreadth],
    ['Depth of Q&A questions', bd.qaDepth],
    ['Response time', 100 - bd.responseTime],
    ['FAQ views', Math.min(100, bd.faqViews * 4)],
    ['Stage of workflow', stageProgress],
  ];
  return (
    <Stack spacing={2}>
      {/* Donut + qualitative fit label, indented to sit on the same
          left edge as the metric labels column so the readout aligns
          with the rest of the score content. */}
      <Stack direction="row" alignItems="center" spacing={1.5}>
        <ScoreDonut value={buyer.score} direction={buyer.scoreDir} />
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
          {fitLabel}
        </Typography>
      </Stack>
      <Stack spacing={1}>
        {metrics.map(([label, val]) => (
          <Stack key={label} direction="row" alignItems="center" spacing={2}>
            <Typography variant="caption" sx={{ width: 180, color: 'text.secondary', fontSize: 12 }}>{label}</Typography>
            <Box sx={{ flex: 1 }}>
              <LinearProgress
                variant="determinate"
                value={Math.max(0, Math.min(100, val))}
                sx={{
                  height: 6,
                  borderRadius: 100,
                  bgcolor: alpha(theme.palette.text.primary, 0.08),
                  '& .MuiLinearProgress-bar': { bgcolor: 'text.primary', borderRadius: 100 },
                }}
              />
            </Box>
            <Typography variant="caption" sx={{ width: 30, textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: 12 }}>
              {Math.round(val)}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

/** Map workflow stage to a 0–100 progress contribution. */
function stageProgressScore(stage: Stage): number {
  switch (stage) {
    case 'Identified':              return 10;
    case 'Approved':                return 20;
    case 'Contacted':               return 30;
    case 'NDA Out':                 return 40;
    case 'NDA Signed':              return 55;
    case 'CIM Sent':                return 65;
    case 'IOI Received':            return 75;
    case 'Shortlisted':             return 85;
    case 'Management Presentation': return 92;
    case 'Final Round':             return 98;
    case 'Passed':                  return 0;
  }
}

/** Score-trend chart for the last 8 weeks.
 *
 *  Layout:
 *    - SVG plot stretches to fill its container via
 *      `preserveAspectRatio="none"`, so it reads as a wide chart on
 *      any panel width.
 *    - Primary-coloured area gradient under the line; line itself is
 *      `vectorEffect="non-scaling-stroke"` so it stays crisp under
 *      stretching.
 *    - Eight distinct weekly datapoints rendered as small dots over
 *      the line, plus eight absolute weekly dates on the X axis. The
 *      datapoint dots use HTML/CSS (absolute-positioned) rather than
 *      SVG circles so they stay perfectly round under stretching.
 *
 *  Y-axis ticks and X-axis date labels are rendered as HTML outside
 *  the SVG so they remain crisp at any width. */
function ScoreSparkline({ values }: { values: number[] }) {
  const theme = useTheme();
  const innerW = 1000;
  // Taller plot area so the curve has room to breathe — previously the
  // chart felt squished at 100px once it sat in its own section.
  const innerH = 180;
  const min = 40;
  const max = 100;
  const xStep = innerW / (values.length - 1);
  const yFor = (v: number) => innerH - ((v - min) / (max - min)) * innerH;
  const xFor = (i: number) => i * xStep;
  const points = values.map((v, i) => [xFor(i), yFor(v)] as const);
  const linePath = points
    .map(([x, y], i) => (i === 0 ? `M${x},${y}` : `L${x},${y}`))
    .join(' ');
  // Close the line down to the baseline on both ends for the area fill.
  const areaPath = `${linePath} L${innerW},${innerH} L0,${innerH} Z`;

  const yTicks = [100, 80, 60, 40]; // top-to-bottom for left-column rendering
  const gridColor = alpha(theme.palette.text.primary, 0.08);
  const stroke = theme.palette.primary.main;
  const fillStart = theme.palette.primary.light ?? theme.palette.primary.main;
  // Unique gradient id per render — IDs in <defs> are global within the
  // document, so we suffix with the buyer's first sample to avoid the
  // (rare) case of two simultaneous charts colliding.
  const gradientId = `score-trend-gradient-${values[0] ?? 'x'}`;

  // Absolute weekly dates for every sample on the X axis. Each value is
  // one week apart and the newest sample is "today".
  const xLabels = values.map((_, i) => {
    const weeksBack = values.length - 1 - i;
    const d = new Date(Date.now() - weeksBack * 7 * 86400000);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  });

  // Pre-compute datapoint positions as percentages of the plot area so
  // we can render the dots as HTML elements that stay perfectly round
  // (SVG circles would stretch into ellipses under preserveAspectRatio
  // = none).
  const dotPositions = values.map((v, i) => ({
    leftPct: values.length === 1 ? 50 : (i / (values.length - 1)) * 100,
    topPct: ((max - v) / (max - min)) * 100,
  }));

  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" spacing={1} alignItems="stretch">
        {/* Y-axis tick labels — HTML, so they stay crisp under stretching. */}
        <Stack
          justifyContent="space-between"
          sx={{ height: innerH, py: '1px', flexShrink: 0 }}
        >
          {yTicks.map((t) => (
            <Typography
              key={t}
              variant="caption"
              sx={{
                fontSize: 10,
                color: 'text.secondary',
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {t}
            </Typography>
          ))}
        </Stack>
        {/* Chart plot — stretches to fill remaining width. */}
        <Box sx={{ flex: 1, minWidth: 0, position: 'relative' }}>
          <svg
            viewBox={`0 0 ${innerW} ${innerH}`}
            preserveAspectRatio="none"
            width="100%"
            height={innerH}
            style={{ display: 'block', overflow: 'visible' }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={fillStart} stopOpacity={0.45} />
                <stop offset="60%" stopColor={stroke} stopOpacity={0.18} />
                <stop offset="100%" stopColor={stroke} stopOpacity={0} />
              </linearGradient>
            </defs>
            {/* Horizontal gridlines */}
            {[40, 60, 80, 100].map((t) => {
              const y = yFor(t);
              return (
                <line
                  key={t}
                  x1={0}
                  x2={innerW}
                  y1={y}
                  y2={y}
                  stroke={gridColor}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
            {/* Gradient area under the curve */}
            <path d={areaPath} fill={`url(#${gradientId})`} />
            {/* Series line — non-scaling stroke so it stays a constant 2px. */}
            <path
              d={linePath}
              fill="none"
              stroke={stroke}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {/* Datapoint dots — HTML so they stay perfectly round under
              the SVG's non-uniform stretch. One dot per weekly value. */}
          {dotPositions.map((p, i) => (
            <Box
              key={i}
              sx={{
                position: 'absolute',
                left: `${p.leftPct}%`,
                top: `${p.topPct}%`,
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: 'background.paper',
                border: 2,
                borderColor: stroke,
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
              }}
            />
          ))}
        </Box>
      </Stack>
      {/* X-axis date labels — one per weekly datapoint, evenly spaced
          to match the dots above. Offset to align under the chart
          (past the Y-label column). */}
      <Box
        sx={{
          mt: 0.75,
          ml: '24px',
          position: 'relative',
          height: 14,
        }}
      >
        {xLabels.map((d, i) => {
          const leftPct = xLabels.length === 1 ? 50 : (i / (xLabels.length - 1)) * 100;
          return (
            <Typography
              key={i}
              variant="caption"
              sx={{
                position: 'absolute',
                left: `${leftPct}%`,
                transform: 'translateX(-50%)',
                fontSize: 10,
                color: 'text.secondary',
                lineHeight: 1,
                whiteSpace: 'nowrap',
              }}
            >
              {d}
            </Typography>
          );
        })}
      </Box>
    </Box>
  );
}

// ── History tab ────────────────────────────────────────────────────────────

/** Re-classify an event for the new History tab semantics:
 *  - "engagement" = anything that touches the buyer (sent / viewed /
 *    submitted / NDA round / portal / Q&A — regardless of which side
 *    initiated it)
 *  - "audit"      = strictly internal admin (priority updated, owner
 *    reassigned, note added, anchor toggled, etc.)
 *  This overrides the `type` baked into the seed data, which carried
 *  an older definition. */
function effectiveType(e: HistoryEvent): 'engagement' | 'audit' {
  return e.category === 'admin' ? 'audit' : 'engagement';
}

type HistoryFilter = 'engagement' | 'audit';
const HISTORY_FILTER_LABELS: Record<HistoryFilter, string> = {
  engagement: 'Buyer engagement',
  audit: 'Audit',
};

function HistoryTab({ buyer }: { buyer: Buyer }) {
  const theme = useTheme();
  const [filter, setFilter] = useState<Set<HistoryFilter>>(new Set<HistoryFilter>(['engagement']));
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [viewingDoc, setViewingDoc] = useState<string | null>(null);

  const events = useMemo(() => {
    if (filter.size === 0) return buyer.history;
    return buyer.history.filter((e) => filter.has(effectiveType(e)));
  }, [buyer.history, filter]);

  function toggleFilterValue(v: HistoryFilter) {
    setFilter((cur) => {
      const next = new Set(cur);
      if (next.has(v)) next.delete(v);
      else next.add(v);
      return next;
    });
  }

  const filterLabel =
    filter.size === 0
      ? 'All events'
      : filter.size === 2
        ? 'Buyer engagement, Audit'
        : HISTORY_FILTER_LABELS[[...filter][0]];

  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'stretch', minHeight: 0 }}>
      {/* Doc viewer (LHS) — appears when the user opens an artifact, mirroring
          the Q&A thread doc viewer behaviour. */}
      {viewingDoc && (
        <Box
          sx={{
            flex: '0 0 320px',
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            bgcolor: 'background.paperAlt',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ px: 1.5, py: 1, borderBottom: 1, borderColor: 'divider' }}
          >
            <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
              <FontAwesomeIcon icon={faFileLines} style={{ fontSize: 14 }} />
              <Typography
                variant="body2"
                sx={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {viewingDoc}
              </Typography>
            </Stack>
            <IconButton size="small" onClick={() => setViewingDoc(null)} aria-label="Close document viewer">
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
            </IconButton>
          </Stack>
          <Box
            sx={{
              flex: 1,
              minHeight: 320,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'text.secondary',
              textAlign: 'center',
              p: 3,
              backgroundImage:
                `repeating-linear-gradient(45deg, transparent 0 8px, ${alpha(theme.palette.text.primary, 0.02)} 8px 16px)`,
            }}
          >
            <Stack alignItems="center" spacing={1}>
              <FontAwesomeIcon icon={faFileLines} style={{ fontSize: 32, opacity: 0.5 }} />
              <Typography variant="caption">Document viewer placeholder</Typography>
              <Typography variant="caption" sx={{ fontSize: 10 }}>
                (would render the full document inline here)
              </Typography>
            </Stack>
          </Box>
        </Box>
      )}

      {/* Event list */}
      <Stack spacing={2} sx={{ flex: 1, minWidth: 0 }}>
        {/* Filter dropdown — same affordance as the main page filter buttons */}
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            variant="outlined"
            color="inherit"
            onClick={(e) => setFilterAnchor(e.currentTarget)}
            endIcon={<FontAwesomeIcon icon={faChevronDown} />}
            sx={{
              textTransform: 'none',
              fontWeight: 400,
              color: 'text.primary',
              borderColor: filter.size > 0 ? 'primary.main' : undefined,
            }}
          >
            {/* Selection rendered as plain text — no chip wrapper — so the
                button reads like "Buyer engagement ▾" rather than a button
                wrapping a pill. */}
            <Box
              component="span"
              sx={{
                color: filter.size > 0 ? 'primary.main' : 'text.primary',
                fontSize: 13,
              }}
            >
              {filterLabel}
            </Box>
          </Button>

          <HaloMenu
            anchorEl={filterAnchor}
            open={!!filterAnchor}
            onClose={() => setFilterAnchor(null)}
          >
            <Box sx={{ minWidth: 240 }}>
              {(['engagement', 'audit'] as HistoryFilter[]).map((v) => {
                const count = buyer.history.filter((e) => effectiveType(e) === v).length;
                return (
                  <Box
                    key={v}
                    onClick={() => toggleFilterValue(v)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      px: 2,
                      py: 1,
                      minHeight: 36,
                      cursor: 'pointer',
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                  >
                    <Checkbox size="small" checked={filter.has(v)} sx={{ p: 0 }} />
                    <Typography variant="body2" sx={{ flex: 1 }}>{HISTORY_FILTER_LABELS[v]}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{count}</Typography>
                  </Box>
                );
              })}
              <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 0.5, pt: 0.5, px: 1 }}>
                <Button
                  size="small"
                  onClick={() => setFilter(new Set())}
                  sx={{ color: 'text.primary', fontSize: 12 }}
                >
                  Clear
                </Button>
              </Box>
            </Box>
          </HaloMenu>
        </Stack>

        {/* Card list */}
        {events.length === 0 ? (
          // Compact empty-state aligned with the Notes tab's null state —
          // small inline icon + caption, no large disc wrapper or h6
          // headline. A subtle text button below clears the filter.
          <Stack alignItems="center" sx={{ py: 6, color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 22, marginBottom: 6 }} />
            <Typography variant="caption">No events match this filter</Typography>
            <Button
              size="small"
              variant="text"
              onClick={() => setFilter(new Set())}
              sx={{ mt: 1, textTransform: 'none', fontSize: 12, color: 'text.secondary' }}
              startIcon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />}
            >
              Clear filters
            </Button>
          </Stack>
        ) : (
          <Stack spacing={1.25}>
            {events.map((e) => (
              <HistoryCard
                key={e.id}
                event={e}
                buyer={buyer}
                onOpenDoc={() => e.artifact && setViewingDoc(e.artifact)}
                docOpen={!!viewingDoc && viewingDoc === e.artifact}
              />
            ))}
          </Stack>
        )}
      </Stack>
    </Stack>
  );
}

/** A single history event styled like an "open task" card. Top line is icon
 *  + event title; second line shows a user pill (filled for deal team,
 *  outlined for buyer) and the side label. If the event has an artifact,
 *  it's rendered as a clickable doc chip that opens the LHS viewer. */
function HistoryCard({
  event,
  buyer,
  onOpenDoc,
  docOpen,
}: {
  event: HistoryEvent;
  buyer: Buyer;
  onOpenDoc: () => void;
  docOpen: boolean;
}) {
  const u = userById(event.userId);
  const isDealTeam = !!u;
  // Pick a plausible "buyer side" name when the event is buyer-originated.
  const buyerName = buyer.contacts[0] ? `${buyer.contacts[0].first} ${buyer.contacts[0].last}` : 'Buyer';
  const sideLabel = isDealTeam ? 'Deal team' : 'Buyer';
  const personName = isDealTeam ? `${u!.first} ${u!.last}` : buyerName;
  const typeForBadge = effectiveType(event);
  return (
    <Box sx={{ p: 1.75, border: 1, borderColor: 'divider', borderRadius: 1 }}>
      {/* Top line — icon + title */}
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box
          sx={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            bgcolor: typeForBadge === 'audit' ? 'background.paperAlt' : 'action.hover',
            color: 'text.secondary',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <FontAwesomeIcon icon={categoryIcon(event.category)} style={{ fontSize: 11 }} />
        </Box>
        <Typography variant="body2" sx={{ fontWeight: 500, flex: 1, minWidth: 0 }}>
          {event.title}
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', whiteSpace: 'nowrap', cursor: 'help' }}
        >
          <Tooltip title={fmtAbsolute(event.ts)}>
            <span>{fmtRelative(event.ts)}</span>
          </Tooltip>
        </Typography>
      </Stack>

      {/* Second line — user pill (filled = deal team, outlined = buyer) */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.75, ml: 4, flexWrap: 'wrap' }}>
        <UserPill
          name={personName}
          side={isDealTeam ? 'deal-team' : 'buyer'}
        />
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {sideLabel}
        </Typography>
      </Stack>

      {/* Doc artifact — opens the LHS viewer */}
      {event.artifact && event.category !== 'qa-asked' && (
        <Box sx={{ mt: 1, ml: 4 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<FontAwesomeIcon icon={faFileLines} />}
            onClick={onOpenDoc}
            sx={{
              textTransform: 'none',
              fontWeight: 400,
              color: 'text.primary',
              borderColor: docOpen ? 'primary.main' : 'divider',
              maxWidth: '100%',
              '& .MuiButton-startIcon': { mr: 0.75 },
            }}
          >
            <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {event.artifact}
            </Box>
          </Button>
        </Box>
      )}

      {/* Quote-style preview for Q&A questions submitted (no doc to view) */}
      {event.artifact && event.category === 'qa-asked' && (
        <Typography
          variant="body2"
          sx={{
            mt: 1,
            ml: 4,
            p: 1.25,
            bgcolor: 'background.paperAlt',
            borderLeft: 3,
            borderColor: 'divider',
            borderRadius: 0.5,
            fontStyle: 'italic',
            color: 'text.secondary',
          }}
        >
          "{event.artifact}"
        </Typography>
      )}

      {/* Detail line */}
      {event.detail && (
        <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', mt: 0.75, ml: 4 }}>
          {event.detail}
        </Typography>
      )}
    </Box>
  );
}

/** Pill for a user reference. Filled primary for deal-team users; outlined
 *  default for buyers. Mirrors the Q&A thread author pill convention. */
function UserPill({ name, side }: { name: string; side: 'deal-team' | 'buyer' }) {
  const filled = side === 'deal-team';
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        px: 0.875,
        height: 22,
        borderRadius: 100,
        fontSize: 11,
        fontWeight: 500,
        bgcolor: filled ? 'primary.main' : 'transparent',
        color: filled ? 'primary.contrastText' : 'text.primary',
        border: filled ? 0 : 1,
        borderColor: filled ? undefined : 'divider',
      }}
    >
      {name}
    </Box>
  );
}

// ── Pass button + reasons dropdown ─────────────────────────────────────────
//
// Replaces the old "Pass → reason dialog" two-step. Clicking Pass opens a
// HaloMenu listing the default reasons plus an inline "+ Add new reason"
// input. Picking a reason fires onPick(reason). New reasons are added to
// the in-session list so they're available again immediately.

const DEFAULT_PASS_REASONS = [
  'No response',
  'Passed — not interested',
  'Passed — valuation gap',
  'Passed — strategic fit',
  'Passed — other',
  'Disqualified by team',
];

function PassButton({ onPick }: { onPick: (reason: string) => void }) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [reasons, setReasons] = useState<string[]>(DEFAULT_PASS_REASONS);
  const [newReason, setNewReason] = useState('');
  function commitNew() {
    const r = newReason.trim();
    if (!r) return;
    if (!reasons.includes(r)) setReasons((cur) => [...cur, r]);
    setNewReason('');
    onPick(r);
    setAnchorEl(null);
  }
  return (
    <>
      <Button
        variant="outlined"
        color="inherit"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
      >
        Pass
      </Button>
      <HaloMenu anchorEl={anchorEl} open={!!anchorEl} onClose={() => setAnchorEl(null)}>
        {/* Same widths, padding, item heights and divider treatment as the
            main page's FilterMenu so the Pass dropdown reads as part of
            the same component family. */}
        <Box sx={{ minWidth: 240, maxHeight: 380, overflowY: 'auto' }}>
          {/* Section label — sentence case, body2, muted. No all-caps
              treatment; matches the visual register of the filter menus. */}
          <Typography
            variant="body2"
            sx={{ display: 'block', px: 2, pt: 1, pb: 0.5, color: 'text.secondary' }}
          >
            Reason for passing
          </Typography>
          {reasons.map((r) => (
            <Box
              key={r}
              onClick={() => { onPick(r); setAnchorEl(null); }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                px: 2,
                py: 1,
                minHeight: 36,
                cursor: 'pointer',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Typography variant="body2">{r}</Typography>
            </Box>
          ))}
          <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 0.5, px: 1.25, py: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <TextField
                size="small"
                fullWidth
                placeholder="+ Add a new reason"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') commitNew(); }}
                onClick={(e) => e.stopPropagation()}
              />
              <Button
                size="small"
                onClick={commitNew}
                disabled={!newReason.trim()}
              >
                Add
              </Button>
            </Stack>
          </Box>
        </Box>
      </HaloMenu>
    </>
  );
}

function categoryIcon(c: HistoryEvent['category']): typeof faAnchor {
  switch (c) {
    case 'sent':         return faEnvelope;
    case 'viewed':       return faFileLines;
    case 'submitted':    return faClipboard;
    case 'nda':          return faPenToSquare;
    case 'portal':       return faGlobe;
    case 'qa-asked':     return faCircleQuestion;
    case 'qa-answered':  return faMessage;
    case 'admin':        return faPencil;
    default:             return faCircleInfo;
  }
}

// ── Contacts tab ───────────────────────────────────────────────────────────

function ContactsTab({
  buyer,
  onRemove,
  onAddOpen,
  addOpen,
  fullscreen,
}: {
  buyer: Buyer;
  onRemove: (id: string) => void;
  onAddOpen: () => void;
  addOpen: boolean;
  /** When the panel is fullscreen, the contact grid uses more columns —
   *  same responsive treatment as the Buyer Sourcing prototype. */
  fullscreen: boolean;
}) {
  return (
    <Stack spacing={2}>
      {/* Header — just the Add contact action; no "X of Y" status text. */}
      <Stack direction="row" alignItems="center" justifyContent="flex-end">
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          startIcon={<FontAwesomeIcon icon={faPlus} />}
          onClick={onAddOpen}
          disabled={addOpen}
        >
          Add contact
        </Button>
      </Stack>

      {/* Card grid — mirrors Buyer Sourcing's ContactsTab. 1/2/4 columns
          depending on viewport, scaled up when the panel is fullscreen. */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: fullscreen
            ? { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }
            : { xs: '1fr', sm: 'repeat(2, 1fr)' },
          gap: 1.5,
          alignItems: 'stretch',
        }}
      >
        {buyer.contacts.map((c) => (
          <Stack
            key={c.id}
            gap={1.5}
            sx={{
              bgcolor: 'background.paperAlt',
              border: '1px solid',
              borderColor: alpha(moondust[900], 0.06),
              borderRadius: 1,
              p: 2,
              height: '100%',
            }}
          >
            <Stack direction="row" alignItems="center" gap={1.5}>
              <Avatar sx={{ width: 48, height: 48, bgcolor: c.avatarColor, color: 'common.white', fontSize: 16, fontWeight: 500 }}>
                {c.first[0]}{c.last[0]}
              </Avatar>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontSize: 16, fontWeight: 600, lineHeight: 1.4, color: 'text.primary' }}>
                  {c.first} {c.last}
                </Typography>
                {c.title && (
                  <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{c.title}</Typography>
                )}
                {c.location && (
                  <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.5 }}>{c.location}</Typography>
                )}
              </Box>
            </Stack>

            {/* Email line — when missing, surface as a proper error
                Alert so the absence of a contact channel reads as a
                blocking problem rather than a small red caption. */}
            {c.email ? (
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ color: 'text.secondary' }}>
                <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 11 }} />
                <Link
                  href={`mailto:${c.email}`}
                  sx={{ fontSize: 12, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}
                >
                  {c.email}
                </Link>
              </Stack>
            ) : (
              // Mirrors the email-present row above (envelope icon + text
              // at fontSize 12) but in the error palette, so the absence
              // reads as inline error content rather than a separate
              // banner. Uses faCircleExclamation to signal "blocking"
              // status alongside the same icon size as the email line.
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ color: 'error.main' }}>
                <FontAwesomeIcon icon={faCircleExclamation} style={{ fontSize: 11 }} />
                <Typography sx={{ fontSize: 12, color: 'error.main' }}>
                  No email on file
                </Typography>
              </Stack>
            )}

            {c.summary && (
              <Typography sx={{ fontSize: 13, fontWeight: 300, lineHeight: 1.6, color: 'text.primary' }}>
                {c.summary}
              </Typography>
            )}

            {/* Footer row — LinkedIn + Website on the left, Include switch
                pushed to the right (no separate Remove control — removing
                a contact happens via "Add contact" replacing the entry).
                mt: auto so the footer pins to the bottom of the card
                whatever the summary length. */}
            {/* Footer row — LinkedIn + Website on the left, Include switch
                pushed to the right. All three items share matching line-
                heights and vertical padding so their text baselines line
                up under the parent Stack's alignItems: center (previously
                the small-Button default padding pushed button text up
                relative to the switch label). */}
            <Stack
              direction="row"
              gap={1}
              alignItems="center"
              sx={{ mt: 'auto', pt: 1, borderTop: 1, borderColor: 'divider', flexWrap: 'wrap' }}
            >
              <Button
                size="small"
                variant="text"
                component="a"
                href={`https://${c.linkedin}`}
                target="_blank"
                rel="noreferrer"
                startIcon={<FontAwesomeIcon icon={faExternalLink} style={{ fontSize: 11 }} />}
                sx={{
                  fontSize: 12,
                  lineHeight: 1.5,
                  py: 0.25,
                  color: 'text.secondary',
                  textTransform: 'none',
                  ml: -0.5,
                }}
              >
                LinkedIn
              </Button>
              <Button
                size="small"
                variant="text"
                component="a"
                href={`https://${c.website}`}
                target="_blank"
                rel="noreferrer"
                startIcon={<FontAwesomeIcon icon={faGlobe} style={{ fontSize: 11 }} />}
                sx={{
                  fontSize: 12,
                  lineHeight: 1.5,
                  py: 0.25,
                  color: 'text.secondary',
                  textTransform: 'none',
                }}
              >
                Website
              </Button>
              <Box sx={{ flex: 1 }} />
              {/* Remove contact — matches the destructive treatment from
                  the Buyer Sourcing prototype (outlined error + trash
                  icon), compacted to an IconButton for the contact-card
                  footer. */}
              <Tooltip title="Remove contact">
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => onRemove(c.id)}
                  aria-label={`Remove ${c.first} ${c.last}`}
                  sx={{ mr: 0.5 }}
                >
                  <FontAwesomeIcon icon={faTrashCan} style={{ fontSize: 13 }} />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        ))}
      </Box>
    </Stack>
  );
}

function AddContactForm({ onCancel, onAdd }: { onCancel: () => void; onAdd: (c: Contact) => void }) {
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const canSubmit = first.trim().length > 0 && last.trim().length > 0 && email.trim().length > 0;
  return (
    <Stack sx={{ height: '100%', p: 2.5 }}>
      <Typography variant="subtitle2" sx={{ mb: 2 }}>Add a contact</Typography>
      <Stack spacing={2} sx={{ flex: 1 }}>
        <Stack direction="row" spacing={1}>
          <TextField
            label="First name"
            required
            size="small"
            value={first}
            onChange={(e) => setFirst(e.target.value)}
            fullWidth
          />
          <TextField
            label="Last name"
            required
            size="small"
            value={last}
            onChange={(e) => setLast(e.target.value)}
            fullWidth
          />
        </Stack>
        <TextField
          label="Job title"
          size="small"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          fullWidth
        />
        <TextField
          label="Email"
          type="email"
          required
          size="small"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
        />
      </Stack>
      <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ pt: 2 }}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button
          variant="contained"
          disabled={!canSubmit}
          onClick={() => onAdd({
            id: `c-new-${Date.now()}`,
            first,
            last,
            title,
            email,
            location: '',
            summary: '',
            linkedin: '',
            website: '',
            // Newly-added contacts default to included — there's no
            // UI toggle anymore, the user can remove the contact entirely
            // via the trash button if they don't want them.
            include: true,
            avatarColor: tanzanite[600],
          })}
        >
          Add contact
        </Button>
      </Stack>
    </Stack>
  );
}

// ── Notes tab ──────────────────────────────────────────────────────────────

function NotesTab({
  buyer,
  onAddOpen,
  onEditOpen,
  addOpen,
  editingId,
}: {
  buyer: Buyer;
  onAddOpen: () => void;
  onEditOpen: (id: string) => void;
  addOpen: boolean;
  editingId: string | null;
}) {
  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="flex-end">
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          startIcon={<FontAwesomeIcon icon={faPlus} />}
          onClick={onAddOpen}
          disabled={addOpen}
        >
          Add note
        </Button>
      </Stack>
      {buyer.notes.length === 0 ? (
        <Stack alignItems="center" sx={{ py: 6, color: 'text.secondary' }}>
          <FontAwesomeIcon icon={faStickyNote} style={{ fontSize: 22, marginBottom: 6 }} />
          <Typography variant="caption">No notes yet</Typography>
        </Stack>
      ) : (
        <Stack spacing={1.5}>
          {[...buyer.notes].sort((a, b) => b.ts.localeCompare(a.ts)).map((n) => {
            const u = userById(n.authorId);
            // "Mine" gate — only the current user (Sarah, per existing
            // convention) can edit their own notes.
            const isMine = u?.first === 'Sarah';
            const beingEdited = editingId === n.id;
            return (
              <Box
                key={n.id}
                sx={{
                  p: 2,
                  border: 1,
                  borderColor: beingEdited ? 'primary.main' : 'divider',
                  borderRadius: 1,
                  bgcolor: beingEdited ? alpha(amethyst[700], 0.04) : 'background.paper',
                }}
              >
                {/* Top row — prominent priority pill on the left, timestamp +
                    edit on the right. The author moves to the bottom. */}
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
                  {n.priority && (
                    <HaloChip
                      size="small"
                      color="warning"
                      variant="filled"
                      icon={<FontAwesomeIcon icon={faFlag} style={{ fontSize: 11 }} />}
                      label="Priority"
                    />
                  )}
                  <Box sx={{ flex: 1 }} />
                  <Tooltip title={fmtAbsolute(n.ts)}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', cursor: 'help' }}>
                      {fmtRelative(n.ts)}
                    </Typography>
                  </Tooltip>
                  {isMine && (
                    <Tooltip title="Edit this note">
                      <IconButton size="small" onClick={() => onEditOpen(n.id)} sx={{ color: 'text.secondary' }}>
                        <FontAwesomeIcon icon={faPencil} style={{ fontSize: 12 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                </Stack>

                <Typography variant="body2" sx={{ lineHeight: 1.55 }}>{n.text}</Typography>

                {/* Author row — relegated to the bottom, styled like the
                    UserPill used in History. Deal-team authors are filled
                    primary; buyers (none here today) would be outlined. */}
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1.25, pt: 1, borderTop: 1, borderColor: 'divider' }}>
                  <UserPill
                    name={u ? `${u.first} ${u.last}` : 'Unknown'}
                    side="deal-team"
                  />
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Deal team</Typography>
                  {n.syncToCrm && (
                    <>
                      <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>Synced to CRM</Typography>
                    </>
                  )}
                </Stack>
              </Box>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}

/** Add / edit a note. If `initialNote` is provided, the form is in edit
 *  mode; otherwise it adds a new note. Sits in a left-side rail when
 *  open (Buyer Sourcing's add-contact convention). */
function NoteForm({
  initialNote,
  onCancel,
  onSave,
}: {
  initialNote?: Note | null;
  onCancel: () => void;
  onSave: (note: Note, isEdit: boolean) => void;
}) {
  const [text, setText] = useState(initialNote?.text ?? '');
  const [priority, setPriority] = useState(initialNote?.priority ?? false);
  const [syncCrm, setSyncCrm] = useState(initialNote?.syncToCrm ?? true);
  const canSubmit = text.trim().length > 0;
  const isEdit = !!initialNote;
  return (
    <Stack sx={{ height: '100%', p: 2.5 }}>
      <Typography variant="subtitle2" sx={{ mb: 2 }}>
        {isEdit ? 'Edit note' : 'Add a note'}
      </Typography>
      <Stack spacing={2} sx={{ flex: 1 }}>
        <TextField
          label="Note"
          required
          value={text}
          onChange={(e) => setText(e.target.value)}
          multiline
          minRows={8}
          fullWidth
          autoFocus
        />
        <Stack direction="row" alignItems="center" spacing={1}>
          <HaloSwitch checked={priority} onChange={(v) => setPriority(v)} />
          <Typography variant="body2">Mark as priority</Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={1}>
          <HaloSwitch checked={syncCrm} onChange={(v) => setSyncCrm(v)} />
          <Typography variant="body2">Sync to CRM</Typography>
        </Stack>
      </Stack>
      <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ pt: 2 }}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button
          variant="contained"
          disabled={!canSubmit}
          onClick={() => {
            const note: Note = isEdit
              ? { ...initialNote!, text, priority, syncToCrm: syncCrm }
              : {
                  id: `n-new-${Date.now()}`,
                  authorId: 'u-sc',
                  text,
                  priority,
                  ts: new Date().toISOString(),
                  syncToCrm: syncCrm,
                };
            onSave(note, isEdit);
          }}
        >
          {isEdit ? 'Save changes' : 'Add note'}
        </Button>
      </Stack>
    </Stack>
  );
}

// ── Company info tab ──────────────────────────────────────────────────────
//
// Form-style surface for the buyer's core attributes. Editable fields write
// through onUpdate; the description is read-only (sourced from Grata).

function CompanyInfoTab({
  buyer,
  onUpdate,
}: {
  buyer: Buyer;
  onUpdate: (patch: Partial<Buyer>) => void;
}) {
  // Local copies for the controlled text inputs so the user can edit
  // without firing onUpdate on every keystroke. We commit on blur.
  const [name, setName] = useState(buyer.name);
  const [website, setWebsite] = useState(buyer.website);
  const [hq, setHq] = useState(hqLabel(buyer.hq));
  const [showFullDesc, setShowFullDesc] = useState(false);

  // Keep local state in sync when the underlying buyer prop changes (e.g.
  // user reopens the drawer for a different buyer).
  useEffect(() => { setName(buyer.name);    }, [buyer.id]);
  useEffect(() => { setWebsite(buyer.website); }, [buyer.id]);
  useEffect(() => { setHq(hqLabel(buyer.hq));  }, [buyer.id]);

  function commitHq() {
    const parts = hq.split(',').map((p) => p.trim()).filter(Boolean);
    onUpdate({
      hq: {
        city: parts[0] ?? '',
        state: parts.length === 3 ? parts[1] : '',
        country: parts.length === 3 ? parts[2] : (parts[1] ?? ''),
      },
    });
  }

  return (
    <Stack spacing={2.5}>
      <FormRow label="Company name">
        <TextField
          size="small"
          fullWidth
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => name !== buyer.name && onUpdate({ name })}
        />
      </FormRow>

      <FormRow label="Company URL">
        <TextField
          size="small"
          fullWidth
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          onBlur={() => website !== buyer.website && onUpdate({ website })}
        />
      </FormRow>

      <FormRow label="Company description" hint="Sourced from Grata">
        <Stack sx={{ flex: 1 }}>
          <Typography
            variant="body2"
            sx={{
              color: 'text.primary',
              lineHeight: 1.55,
              display: showFullDesc ? 'block' : '-webkit-box',
              WebkitLineClamp: showFullDesc ? 'unset' : 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {buyer.description}
          </Typography>
          <Button
            size="small"
            onClick={() => setShowFullDesc((v) => !v)}
            sx={{ alignSelf: 'flex-start', mt: 0.5, p: 0, minWidth: 0, fontSize: 12, textTransform: 'none' }}
          >
            {showFullDesc ? 'Show less' : 'Show more'}
          </Button>
        </Stack>
      </FormRow>

      <FormRow label="Anchor buyer">
        <Stack direction="row" alignItems="center" spacing={1}>
          <HaloSwitch
            checked={buyer.anchor}
            onChange={(v) => onUpdate({ anchor: v })}
          />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {buyer.anchor ? 'Yes — marked as an anchor for this deal' : 'No'}
          </Typography>
        </Stack>
      </FormRow>

      <FormRow label="Stage">
        <HaloSelect
          value={buyer.stage}
          onChange={(v) => onUpdate({ stage: v as Stage })}
          options={STAGES.map((s) => ({ value: s, label: s }))}
          fullWidth
        />
      </FormRow>

      <FormRow label="Priority">
        <HaloSelect
          value={buyer.priority}
          onChange={(v) => onUpdate({ priority: v as Priority })}
          options={PRIORITIES.map((p) => ({ value: p, label: p }))}
          fullWidth
        />
      </FormRow>

      <FormRow label="Source">
        <SourcePill s={buyer.source} />
      </FormRow>

      <FormRow label="Type">
        <HaloSelect
          value={buyer.type}
          onChange={(v) => onUpdate({ type: v as BuyerType })}
          options={TYPES.map((t) => ({ value: t, label: t }))}
          fullWidth
        />
      </FormRow>

      <FormRow label="HQ">
        <TextField
          size="small"
          fullWidth
          value={hq}
          onChange={(e) => setHq(e.target.value)}
          onBlur={commitHq}
        />
      </FormRow>

      <FormRow label="Assignee">
        <HaloSelect
          value={buyer.ownerId ?? '__unassigned'}
          onChange={(v) =>
            onUpdate({ ownerId: v === '__unassigned' ? null : (v as string) })
          }
          options={[
            { value: '__unassigned', label: 'Unassigned' },
            ...PROJECT_USERS.map((u) => ({ value: u.id, label: `${u.first} ${u.last}` })),
          ]}
          fullWidth
        />
      </FormRow>
    </Stack>
  );
}

function FormRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <Stack direction="row" alignItems="flex-start" spacing={3}>
      <Stack sx={{ width: 180, flexShrink: 0, pt: 1 }}>
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
          {label}
        </Typography>
        {hint && (
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
            {hint}
          </Typography>
        )}
      </Stack>
      <Box sx={{ flex: 1, minWidth: 0, pt: 0.5 }}>{children}</Box>
    </Stack>
  );
}

// ── News tab ───────────────────────────────────────────────────────────────

/** Company news — styled to match Buyer Sourcing's NewsTab. Each article
 *  is a two-column grid: date + source on the left, headline + bullets +
 *  read link on the right. The "New" pill stays on unseen articles. */
function NewsTab({ buyer, onSeen }: { buyer: Buyer; onSeen: (id: string) => void }) {
  return (
    <Stack gap={2}>
      <Stack direction="row" alignItems="baseline" spacing={1.5} sx={{ flexWrap: 'wrap' }}>
        <Typography variant="h5" sx={{ fontSize: 20, fontWeight: 600, lineHeight: 1, color: 'text.primary', m: 0 }}>
          Company news
        </Typography>
        <Typography sx={{ fontSize: 14, fontWeight: 400, color: 'text.secondary' }}>
          Last 6 months
        </Typography>
      </Stack>

      {buyer.news.length === 0 ? (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          No recent news for this buyer.
        </Typography>
      ) : (
        <Stack gap={1}>
          {buyer.news.map((a) => (
            <Box
              key={a.id}
              onMouseEnter={() => !a.seen && onSeen(a.id)}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '120px 1fr' },
                gap: 2.5,
                p: 2,
                border: '1px solid',
                borderColor: alpha(moondust[900], 0.06),
                bgcolor: 'background.paperAlt',
                borderRadius: 1,
              }}
            >
              {/* Left column — date + source + (new pill if unseen) */}
              <Stack gap={0.5}>
                <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: 1.3 }}>
                  {new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {a.source}
                </Typography>
                {!a.seen && (
                  <Box sx={{ mt: 0.5 }}>
                    <HaloChip size="small" color="primary" label="New" sx={{ height: 18, fontSize: 10 }} />
                  </Box>
                )}
              </Stack>

              {/* Right column — headline, byline, bullets, read link */}
              <Stack gap={0.75}>
                <Typography sx={{ fontSize: 15, fontWeight: 600, lineHeight: 1.4, color: 'text.primary' }}>
                  {a.headline}
                </Typography>
                {a.byline && (
                  <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{a.byline}</Typography>
                )}
                <Box component="ul" sx={{ pl: 2.5, mt: 0.25, mb: 0.25 }}>
                  {a.bullets.map((b, i) => (
                    <li key={i}>
                      <Typography sx={{ fontSize: 13, lineHeight: 1.55, color: 'text.primary' }}>
                        {b}
                      </Typography>
                    </li>
                  ))}
                </Box>
                <Button
                  size="small"
                  variant="text"
                  endIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 10 }} />}
                  // px/py give the hover background room to breathe around
                  // the text; negative ml pulls the text back so it still
                  // reads flush with the article content's left edge.
                  sx={{
                    px: 0.75,
                    py: 0.25,
                    ml: -0.75,
                    minWidth: 0,
                    mt: 0.25,
                    fontSize: 12,
                    textTransform: 'none',
                    alignSelf: 'flex-start',
                  }}
                >
                  Read full article
                </Button>
              </Stack>
            </Box>
          ))}
        </Stack>
      )}
    </Stack>
  );
}

// ── Metadata panel ────────────────────────────────────────────────────────
//
// Inline metadata row — no card surface, no labels. Same pattern as the
// Q&A prototype's main-page header: a single Stack with body2 text and
// dot dividers. Items in order:
//   Stage (and days) · Type · Priority · Assignee · Last activity ·
//   Requires-attention chip (only when count > 0)

function MetadataPanel({ buyer }: { buyer: Buyer }) {
  const assignee = userById(buyer.ownerId);
  const attentionCount = buyer.warnings.length;
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1}
      sx={{ mt: 1, flexWrap: 'wrap', color: 'text.secondary' }}
    >
      {/* Stage + days in stage — plain text (no pill) so the metadata row
          reads as a single inline run of body2 text. */}
      <Stack direction="row" alignItems="center" spacing={0.75}>
        <Typography variant="body2" sx={{ color: 'text.primary', whiteSpace: 'nowrap' }}>
          {buyer.stage}
        </Typography>
        {buyer.stage !== 'Passed' && (
          <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
            ({buyer.stageDays}d)
          </Typography>
        )}
      </Stack>
      <Dot />

      {/* Type */}
      <TypePill t={buyer.type} />
      <Dot />

      {/* Priority */}
      <PriorityPill p={buyer.priority} />
      <Dot />

      {/* Assignee — name only, no avatar thumbnail (keeps the metadata row
          as a clean text line). */}
      <Typography variant="body2">
        {assignee ? `${assignee.first} ${assignee.last}` : 'Unassigned'}
      </Typography>
      <Dot />

      {/* Last activity */}
      <Tooltip title={fmtAbsolute(buyer.lastActivity)}>
        <Typography variant="body2" sx={{ color: 'text.primary', cursor: 'help', whiteSpace: 'nowrap' }}>
          {fmtRelative(buyer.lastActivity)}
        </Typography>
      </Tooltip>

      {/* Requires attention — only when there's something to flag */}
      {attentionCount > 0 && (
        <>
          <Dot />
          <WarningIcon count={attentionCount} />
        </>
      )}
    </Stack>
  );
}

/** Small dot divider that matches the Q&A header pattern. */
function Dot() {
  return (
    <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
  );
}
