/**
 * BuyerTrackerOutreach — Outreach 2.0 buyer-tracker prototype.
 *
 * Wrapped in DatasitePrototypeShell so it shows the full Outreach 2.0 left
 * rail (with Buyer tracker active) and top bar. All colors map to Halo
 * theme tokens — no hardcoded hex values in the page UI.
 *
 * Notifications:
 *   - Surfaced only via the bell icon at the bottom of the left-hand nav
 *     (no more in-header chip, no more slide-in drawer).
 *   - Clicking the bell opens a popover anchored at the icon; the popover
 *     lists watched-buyer activity events with per-card "Open buyer" +
 *     "Dismiss" actions.
 *   - Admin-hygiene "X buyers unassigned" notifications are intentionally
 *     omitted — those are firm-level CRM concerns, not deal-room signals.
 *
 * "Requires attention" badge on the Buyer tracker nav item:
 *   - The existing Buyer tracker nav item picks up a small badge showing the
 *     live count of buyers that require attention.
 *   - When the nav is expanded the badge shows the number; when collapsed
 *     it falls back to a small coloured dot.
 *   - The badge is informational. Filtering the table is driven by clicking
 *     the matching pill in the page header.
 */
import {
  faAnchor,
  faCheck,
  faCircleCheck,
  faComments,
  faFileSignature,
  faFolderOpen,
  faGear,
  faHandshake,
  faListCheck,
  faMagnifyingGlassDollar,
  faMicroscope,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Badge, Box, Button, IconButton, Popover, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useMemo, useState } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import type { NavItem } from '~/shared/types';
import BuyerTracker, { type OpenBuyerSignal } from './components/Main';
import {
  ALL_BUYERS,
  ALL_NOTIFICATIONS,
  fmtRelative,
  type Notification,
} from './data';

export default function BuyerTrackerOutreachPrototype() {
  const theme = useTheme();
  // Notifications live up here, not inside the tracker. The shell owns the
  // bell icon; we own the popover that anchors to it.
  const [notifications, setNotifications] = useState<Notification[]>(ALL_NOTIFICATIONS);
  const liveNotifs = useMemo(() => notifications.filter((n) => !n.dismissed), [notifications]);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  // Imperative-ish signal to the tracker for buyer-open from notifications.
  const [openBuyerSignal, setOpenBuyerSignal] = useState<OpenBuyerSignal | null>(null);

  // BuyerTracker bubbles its live "requires attention" count up so the
  // Buyer tracker nav item can render the right badge.
  const [attentionCount, setAttentionCount] = useState(0);

  // Controlled nav expanded state so the Buyer tracker nav item can swap
  // between its expanded layout (inline count chip) and its collapsed
  // layout (dot badge on the icon). Mirrors the Q&A prototype.
  const [navExpanded, setNavExpanded] = useState(true);

  function dismiss(id: string) {
    setNotifications((cur) => cur.map((n) => (n.id === id ? { ...n, dismissed: true } : n)));
  }
  function dismissAll() {
    setNotifications((cur) => cur.map((n) => ({ ...n, dismissed: true })));
  }
  function openFromNotification(buyerId: string) {
    setOpenBuyerSignal({ buyerId, ts: Date.now() });
    setAnchorEl(null);
  }

  // Nav items — Buyer tracker uses the Q&A-mirror pattern:
  //   • expanded: bare icon + inline label row with a right-anchored count chip
  //   • collapsed: <Badge variant="dot"> wrapping the icon, label is plain
  const outreachNavItems = useMemo<NavItem[]>(
    () => [
      { label: 'Bake-off prep',  icon: <FontAwesomeIcon icon={faMicroscope} /> },
      { label: 'Buyer sourcing', icon: <FontAwesomeIcon icon={faMagnifyingGlassDollar} /> },
      {
        label: (navExpanded ? (
          // Available label width inside the nav row is ~125px
          // (200 nav − 24 outer pad − 12 button pad − 25 icon − 12 gap).
          // Constrain to that so the right-anchored count chip stays
          // fully visible — Q&A's 148 happened to look OK only because
          // "Q&A" is a 3-char label and didn't draw attention to the clip.
          <Box
            component="span"
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 122, gap: 1 }}
          >
            <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Buyer tracker
            </Box>
            {attentionCount > 0 && (
              <Box
                component="span"
                sx={{
                  flexShrink: 0,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  minWidth: 18, height: 18, px: 0.625, borderRadius: 100,
                  bgcolor: 'warning.main', color: 'warning.contrastText',
                  fontSize: 11, fontWeight: 500,
                }}
              >
                {attentionCount}
              </Box>
            )}
          </Box>
        ) : ('Buyer tracker')) as unknown as string,
        icon: navExpanded ? (
          <FontAwesomeIcon icon={faListCheck} />
        ) : (
          <Badge
            variant="dot"
            color="warning"
            overlap="circular"
            invisible={attentionCount === 0}
            sx={{ '& .MuiBadge-badge': { height: 8, minWidth: 8 } }}
          >
            <FontAwesomeIcon icon={faListCheck} />
          </Badge>
        ),
        active: true,
      },
      { label: 'Materials',        icon: <FontAwesomeIcon icon={faFolderOpen} /> },
      { label: 'Buyer comms',      icon: <FontAwesomeIcon icon={faComments} /> },
      { label: 'NDA & Q&A',        icon: <FontAwesomeIcon icon={faFileSignature} /> },
      { label: 'IOIs & diligence', icon: <FontAwesomeIcon icon={faHandshake} /> },
      { label: 'Settings',         icon: <FontAwesomeIcon icon={faGear} /> },
    ],
    [attentionCount, navExpanded],
  );

  return (
    <DatasitePrototypeShell
      productName="Outreach"
      navItems={outreachNavItems}
      projectName="Helios Climate Systems"
      notificationsCount={liveNotifs.length}
      onNotificationsClick={
        // The shell types this as () => void but passes the event through
        // to <button onClick=>, so the runtime arg is a MouseEvent.
        ((e: React.MouseEvent<HTMLElement>) =>
          setAnchorEl(anchorEl ? null : e.currentTarget)) as unknown as () => void
      }
      expanded={navExpanded}
      onExpandedChange={setNavExpanded}
      // Outreach 2.0 visual: thin divider lines on the right of the left
      // rail and below the top bar. Scoped to this prototype via
      // descendant selectors — the shell itself is unchanged.
      sx={{
        '& > nav': { borderRight: 1, borderColor: 'divider' },
        '& header': { borderBottom: 1, borderColor: 'divider' },
      }}
    >
      <BuyerTracker
        openBuyerSignal={openBuyerSignal}
        onAttentionCountChange={setAttentionCount}
      />

      {/* Bell popover. Anchored to the shell's bell button so the popover's
          bottom-left sits at the bell button's bottom-right — the popover
          emerges directly to the right of the bell.
          The Paper carries `mt: -1` (-8px) so the popover's bottom edge
          sits 8px ABOVE the bell's bottom, giving the popover a small
          floating lift above the icon rather than sharing its baseline. */}
      <Popover
        open={!!anchorEl}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              width: 380,
              maxHeight: 520,
              display: 'flex',
              flexDirection: 'column',
              ml: 0.5,
              mt: -1,
              boxShadow: `0 6px 24px ${alpha(theme.palette.text.primary, 0.12)}, 0 2px 6px ${alpha(theme.palette.text.primary, 0.08)}`,
            },
          },
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Notifications
            {liveNotifs.length > 0 && (
              <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400, ml: 0.75 }}>
                {liveNotifs.length}
              </Box>
            )}
          </Typography>
          <Stack direction="row" spacing={0.5} alignItems="center">
            {liveNotifs.length > 0 && (
              <Tooltip title="Mark all as read">
                <Button
                  size="small"
                  startIcon={<FontAwesomeIcon icon={faCheck} style={{ fontSize: 11 }} />}
                  onClick={dismissAll}
                  sx={{ fontSize: 11, p: 0.5, minWidth: 0, textTransform: 'none', color: 'text.secondary' }}
                >
                  Clear all
                </Button>
              </Tooltip>
            )}
            <IconButton size="small" onClick={() => setAnchorEl(null)} aria-label="Close">
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 13 }} />
            </IconButton>
          </Stack>
        </Stack>

        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          {liveNotifs.length === 0 ? (
            <Stack alignItems="center" sx={{ py: 5, px: 3, color: 'text.secondary', textAlign: 'center' }}>
              <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 28, marginBottom: 8 }} />
              <Typography variant="body2">You're all caught up</Typography>
              <Typography variant="caption">
                Watch buyers to be notified when something changes
              </Typography>
            </Stack>
          ) : (
            <Stack>
              {liveNotifs.map((n) => (
                <NotificationItem
                  key={n.id}
                  notification={n}
                  buyerName={ALL_BUYERS.find((b) => b.id === n.buyerId)?.name}
                  hasBuyer={!!n.buyerId}
                  onOpenBuyer={() => n.buyerId && openFromNotification(n.buyerId)}
                  onDismiss={() => dismiss(n.id)}
                />
              ))}
            </Stack>
          )}
        </Box>
      </Popover>
    </DatasitePrototypeShell>
  );
}

// ── Notification item ─────────────────────────────────────────────────────

function NotificationItem({
  notification,
  buyerName,
  hasBuyer,
  onOpenBuyer,
  onDismiss,
}: {
  notification: Notification;
  buyerName?: string;
  hasBuyer: boolean;
  onOpenBuyer: () => void;
  onDismiss: () => void;
}) {
  return (
    <Box
      sx={{
        p: 1.75,
        borderBottom: 1,
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 0 },
        '&:hover': { bgcolor: 'action.hover' },
        position: 'relative',
        '&:hover .notif-dismiss': { opacity: 1 },
      }}
    >
      <Stack direction="row" alignItems="flex-start" spacing={1}>
        <Box
          sx={{
            mt: 0.5,
            width: 6,
            height: 6,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            flexShrink: 0,
          }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ lineHeight: 1.45 }}>
            {notification.text}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5, color: 'text.secondary' }}>
            <Typography variant="caption" sx={{ fontSize: 11 }}>
              {fmtRelative(notification.ts)}
            </Typography>
            {hasBuyer && (
              <>
                <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                <Button
                  size="small"
                  startIcon={<FontAwesomeIcon icon={faAnchor} style={{ fontSize: 10 }} />}
                  onClick={onOpenBuyer}
                  sx={{
                    fontSize: 11,
                    p: 0,
                    minWidth: 0,
                    textTransform: 'none',
                    color: 'text.primary',
                    fontWeight: 500,
                  }}
                >
                  Open {buyerName ?? 'buyer'}
                </Button>
              </>
            )}
          </Stack>
        </Box>
        <Tooltip title="Dismiss">
          <IconButton
            size="small"
            className="notif-dismiss"
            onClick={onDismiss}
            sx={{
              opacity: 0,
              transition: 'opacity 120ms ease-out',
              color: 'text.secondary',
              p: 0.5,
            }}
          >
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}
