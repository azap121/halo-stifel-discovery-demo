import {
  faBell,
  faBoxArchive,
  faChartLine,
  faCircleNotch,
  faEllipsisVertical,
  faFileLines,
  faFolder,
  faFolderMagnifyingGlass,
  faFolderOpen,
  faGear,
  faHome,
  faInbox,
  faRecycle,
  faSquareDashedCirclePlus,
  faStar,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { faCloudArrowDown } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  HaloAvatar,
  HaloBadge,
  HaloChip,
  HaloDivider,
  HaloLeftDrawerTree,
  HaloList,
  HaloListFolder,
  HaloListGroup,
  HaloListItem,
  HaloTooltip,
  HaloTree,
  HaloTreeItem,
} from '~/theme/halo/components';
import { ComponentSection, VariantGroup } from './shared';

export default function DataDisplaySection({ selectedId }: { selectedId: string }) {
  return (
    <>
      {/* ── Avatar ─────────────────────────────────────── */}
      {selectedId === 'avatar' && (
      <ComponentSection id="avatar" title="Avatar">
        <VariantGroup label="Sizes — initials">
          <HaloAvatar size="xs">AK</HaloAvatar>
          <HaloAvatar size="sm">JD</HaloAvatar>
          <HaloAvatar size="md">AB</HaloAvatar>
        </VariantGroup>
        <VariantGroup label="Color variants">
          <HaloAvatar size="sm" color="main">DS</HaloAvatar>
          <HaloAvatar size="sm" color="a">DS</HaloAvatar>
          <HaloAvatar size="sm" color="b">DS</HaloAvatar>
          <HaloAvatar size="sm" color="c">DS</HaloAvatar>
          <HaloAvatar size="sm" color="d">DS</HaloAvatar>
        </VariantGroup>
        <VariantGroup label="With image">
          <HaloAvatar size="sm" src="https://i.pravatar.cc/36?img=3" alt="Jane Doe" />
          <HaloAvatar size="md" src="https://i.pravatar.cc/48?img=5" alt="Bob Lee" />
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Badge ──────────────────────────────────────── */}
      {/* Design system 2x4 matrix per Figma: (Dot | Number) × (Primary | Light | Error | Disabled) */}
      {selectedId === 'badge' && (
      <ComponentSection id="badge" title="Badge">
        <VariantGroup label="Dot — colors">
          <HaloBadge variant="dot" color="primary">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
          <HaloBadge variant="dot" color="default">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
          <HaloBadge variant="dot" color="error">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
          <HaloBadge variant="dot" disabled>
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
        </VariantGroup>
        <VariantGroup label="Number — colors">
          <HaloBadge badgeContent={3} color="primary">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
          <HaloBadge badgeContent={3} color="default">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
          <HaloBadge badgeContent={3} color="error">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
          <HaloBadge badgeContent={3} disabled>
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
        </VariantGroup>
        <VariantGroup label="Number — overflow and invisible">
          <HaloBadge badgeContent={42} color="error">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
          <HaloBadge badgeContent={100} color="error">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
          <HaloBadge badgeContent={0} showZero color="primary">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
          <HaloBadge badgeContent={4} invisible color="primary">
            <FontAwesomeIcon icon={faBell} style={{ fontSize: 20 }} />
          </HaloBadge>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Chip ───────────────────────────────────────── */}
      {selectedId === 'chip' && (
      <ComponentSection id="chip" title="Chip">
        <VariantGroup label="Variants">
          <HaloChip label="Default (filled)" />
          <HaloChip label="Outlined" variant="outlined" />
        </VariantGroup>
        <VariantGroup label="With icon">
          <HaloChip
            label="Buyer"
            icon={<FontAwesomeIcon icon={faHome} style={{ fontSize: 12 }} />}
          />
          <HaloChip
            label="Documents"
            icon={<FontAwesomeIcon icon={faFileLines} style={{ fontSize: 12 }} />}
            variant="outlined"
          />
        </VariantGroup>
        <VariantGroup label="Deletable">
          <HaloChip label="Financials" onDelete={() => {}} />
          <HaloChip label="Legal" onDelete={() => {}} variant="outlined" />
          <HaloChip
            label="With icon + delete"
            icon={<FontAwesomeIcon icon={faFolder} style={{ fontSize: 12 }} />}
            onDelete={() => {}}
          />
        </VariantGroup>
        <VariantGroup label="Filled colors">
          <HaloChip label="Default" />
          <HaloChip label="Error" color="error" />
          <HaloChip label="Warning" color="warning" />
          <HaloChip label="Success" color="success" />
          <HaloChip label="Info" color="info" />
          <HaloChip label="Secondary" color="secondary" />
          <HaloChip label="Data" color="data" />
        </VariantGroup>
        <VariantGroup label="Outlined colors">
          <HaloChip label="Default" variant="outlined" />
          <HaloChip label="Error" variant="outlined" color="error" />
          <HaloChip label="Warning" variant="outlined" color="warning" />
          <HaloChip label="Success" variant="outlined" color="success" />
          <HaloChip label="Info" variant="outlined" color="info" />
          <HaloChip label="Secondary" variant="outlined" color="secondary" />
          <HaloChip label="Data" variant="outlined" color="data" />
        </VariantGroup>
        <VariantGroup label="Sizes">
          <HaloChip label="Small" size="small" />
          <HaloChip label="Medium" size="medium" />
        </VariantGroup>
        <VariantGroup label="Clickable">
          <HaloChip label="Clickable" onClick={() => {}} />
          <HaloChip label="Clickable outlined" onClick={() => {}} variant="outlined" />
        </VariantGroup>
        <VariantGroup label="Disabled">
          <HaloChip label="Disabled" disabled />
          <HaloChip label="Disabled outlined" disabled variant="outlined" />
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Divider ────────────────────────────────────── */}
      {selectedId === 'divider' && (
      <ComponentSection id="divider" title="Divider">
        <VariantGroup label="Horizontal" column>
          <Box sx={{ width: 400 }}>
            <Typography variant="body2">Above divider</Typography>
            <HaloDivider sx={{ my: 1.5 }} />
            <Typography variant="body2">Below divider</Typography>
          </Box>
        </VariantGroup>
        <VariantGroup label="With text" column>
          <Box sx={{ width: 400 }}>
            <HaloDivider>
              <Typography variant="caption">or</Typography>
            </HaloDivider>
          </Box>
          <Box sx={{ width: 400 }}>
            <HaloDivider textAlign="left">
              <Typography variant="caption">Recent documents</Typography>
            </HaloDivider>
          </Box>
          <Box sx={{ width: 400 }}>
            <HaloDivider textAlign="right">
              <Typography variant="caption">See all</Typography>
            </HaloDivider>
          </Box>
        </VariantGroup>
        <VariantGroup label="Vertical">
          <Stack
            direction="row"
            sx={{ height: 32, alignItems: 'center' }}
            spacing={2}
            divider={<HaloDivider orientation="vertical" flexItem />}
          >
            <Typography variant="body2">Files</Typography>
            <Typography variant="body2">Folders</Typography>
            <Typography variant="body2">Templates</Typography>
          </Stack>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── List ───────────────────────────────────────── */}
      {selectedId === 'list' && (
      <ComponentSection id="list" title="List">
        <VariantGroup label="Basic (with selected state)">
          <HaloList
            items={[
              { id: '1', label: 'Overview' },
              { id: '2', label: 'Documents' },
              { id: '3', label: 'Q&A' },
              { id: '4', label: 'Participants' },
            ]}
            selected="2"
          />
        </VariantGroup>
        <VariantGroup label="With icons + count badges + secondary label">
          <HaloList
            items={[
              {
                id: '1',
                label: 'Home',
                icon: <FontAwesomeIcon icon={faHome} />,
              },
              {
                id: '2',
                label: 'Documents',
                secondaryLabel: 'Last updated today',
                icon: <FontAwesomeIcon icon={faFileLines} />,
                count: 24,
              },
              {
                id: '3',
                label: 'Analytics',
                icon: <FontAwesomeIcon icon={faChartLine} />,
                count: 3,
              },
              {
                id: '4',
                label: 'Settings',
                icon: <FontAwesomeIcon icon={faGear} />,
              },
              {
                id: '5',
                label: 'Archived',
                icon: <FontAwesomeIcon icon={faFolder} />,
                disabled: true,
              },
            ]}
            selected="1"
          />
        </VariantGroup>
        <VariantGroup label="Full width">
          <Box sx={{ width: '100%', maxWidth: 400 }}>
            <HaloList
              fullWidth
              items={[
                { id: '1', label: 'Due Diligence', count: 12 },
                { id: '2', label: 'Financing', count: 4 },
                { id: '3', label: 'Regulatory' },
              ]}
              selected="1"
            />
          </Box>
        </VariantGroup>
        <VariantGroup label="Collapsible groups">
          <Stack direction="row" gap={3} alignItems="flex-start">
            <Paper variant="outlined" sx={{ p: 1, borderRadius: '8px' }}>
              <HaloListGroup label="Shortcuts" defaultExpanded>
                <HaloListItem label="New" icon={<FontAwesomeIcon icon={faSquareDashedCirclePlus} />} />
                <HaloListItem label="Inbox" icon={<FontAwesomeIcon icon={faInbox} />} />
                <HaloListItem label="Favorites" icon={<FontAwesomeIcon icon={faStar} />} />
                <HaloListItem label="Processing" icon={<FontAwesomeIcon icon={faCircleNotch} />} />
                <HaloListItem label="Action Required" icon={<FontAwesomeIcon icon={faTriangleExclamation} />} />
                <HaloListItem label="Downloads" icon={<FontAwesomeIcon icon={faCloudArrowDown} />} />
                <HaloListItem label="Recycle Bin" icon={<FontAwesomeIcon icon={faRecycle} />} />
              </HaloListGroup>
            </Paper>
            <Paper variant="outlined" sx={{ p: 1, borderRadius: '8px' }}>
              <HaloListGroup label="Index" showMenu defaultExpanded>
                <HaloListFolder label="Archive Bots" defaultExpanded>
                  <HaloListFolder label="(1) Contracts" />
                  <HaloListFolder label="(2) Human Resources" />
                  <HaloListFolder label="(3) Intellectual Property" />
                  <HaloListFolder label="(4) Material Assets" />
                  <HaloListFolder label="(5) Sample Files" />
                </HaloListFolder>
                <HaloListFolder label="Redaction AI" />
                <HaloListFolder label="Staging Request List" />
                <HaloListFolder label="RFP Process" />
                <HaloListFolder label="Q&A Questions" />
                <HaloListFolder label="CS Demo Files" />
              </HaloListGroup>
            </Paper>
          </Stack>
        </VariantGroup>
        <VariantGroup label="Subheader states">
          <Stack direction="row" gap={3}>
            <HaloListGroup label="Documents" count={26} defaultExpanded={false}>
              <HaloListItem label="Atlas Deal" />
              <HaloListItem label="Pending review" />
            </HaloListGroup>
            <HaloListGroup label="Templates" count={4} showMenu defaultExpanded>
              <HaloListItem label="CIM" />
              <HaloListItem label="Teaser" />
              <HaloListItem label="NDA" />
              <HaloListItem label="MNPI" />
            </HaloListGroup>
          </Stack>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Tooltip ────────────────────────────────────── */}
      {selectedId === 'tooltip' && (
      <ComponentSection id="tooltip" title="Tooltip">
        {/* Static renders — Popper-based tooltips can't be stacked/aligned freely */}
        <VariantGroup label="Sizes">
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '16px' }}>
            <Box sx={(theme) => ({
              backgroundColor: alpha(theme.palette.grey[900], 0.9),
              borderRadius: `${theme.shape.borderRadius}px`,
              padding: '8px',
              color: theme.palette.common.white,
              fontFamily: theme.typography.fontFamily,
              fontWeight: theme.typography.fontWeightRegular,
              fontSize: theme.typography.caption.fontSize,
              lineHeight: '14px',
              letterSpacing: '0.15px',
            })}>
              My tooltip
            </Box>
            <Box sx={(theme) => ({
              backgroundColor: alpha(theme.palette.grey[900], 0.9),
              borderRadius: `${theme.shape.borderRadius / 2}px`,
              padding: '3px 8px',
              color: theme.palette.common.white,
              fontFamily: theme.typography.fontFamily,
              fontWeight: theme.typography.fontWeightRegular,
              fontSize: theme.typography.caption.fontSize,
              lineHeight: '14px',
              letterSpacing: '0.15px',
            })}>
              My tooltip
            </Box>
          </Box>
        </VariantGroup>
        <VariantGroup label="Placements">
          <HaloTooltip title="Top" placement="top">
            <span><HaloChip label="Top" size="small" /></span>
          </HaloTooltip>
          <HaloTooltip title="Right" placement="right">
            <span><HaloChip label="Right" size="small" /></span>
          </HaloTooltip>
          <HaloTooltip title="Bottom" placement="bottom">
            <span><HaloChip label="Bottom" size="small" /></span>
          </HaloTooltip>
          <HaloTooltip title="Left" placement="left">
            <span><HaloChip label="Left" size="small" /></span>
          </HaloTooltip>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Tree ───────────────────────────────────────── */}
      {selectedId === 'tree' && (
      <ComponentSection id="tree" title="Tree">
        <VariantGroup label="Nested structure">
          <HaloTree sx={{ width: 280 }}>
            <HaloTreeItem label="Due Diligence" defaultExpanded>
              <HaloTreeItem label="Financials" defaultExpanded>
                <HaloTreeItem label="FY2025 Model.xlsx" isLeaf selected />
                <HaloTreeItem label="FY2024 Model.xlsx" isLeaf />
              </HaloTreeItem>
              <HaloTreeItem label="Legal">
                <HaloTreeItem label="NDA_Signed.pdf" isLeaf />
                <HaloTreeItem label="Purchase Agreement.pdf" isLeaf />
              </HaloTreeItem>
            </HaloTreeItem>
            <HaloTreeItem label="Closing Documents">
              <HaloTreeItem label="Board Resolution.pdf" isLeaf />
            </HaloTreeItem>
          </HaloTree>
        </VariantGroup>
        <VariantGroup label="With custom icons + disabled nodes">
          <HaloTree sx={{ width: 280 }}>
            <HaloTreeItem
              label="Deal Room"
              icon={<FontAwesomeIcon icon={faFolder} />}
              defaultExpanded
            >
              <HaloTreeItem
                label="Financials"
                icon={<FontAwesomeIcon icon={faFolder} />}
                defaultExpanded
              >
                <HaloTreeItem
                  label="Q3 Report.xlsx"
                  isLeaf
                  icon={<FontAwesomeIcon icon={faFileLines} />}
                />
                <HaloTreeItem
                  label="Budget FY2026.xlsx"
                  isLeaf
                  icon={<FontAwesomeIcon icon={faFileLines} />}
                />
              </HaloTreeItem>
              <HaloTreeItem
                label="Archived (locked)"
                icon={<FontAwesomeIcon icon={faFolder} />}
                disabled
              >
                <HaloTreeItem label="Old files" isLeaf disabled />
              </HaloTreeItem>
            </HaloTreeItem>
          </HaloTree>
        </VariantGroup>
        <VariantGroup label="With hover actions">
          <HaloTree sx={{ width: 320 }}>
            <HaloTreeItem
              label="Due Diligence"
              icon={<FontAwesomeIcon icon={faFolder} />}
              iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
              defaultExpanded
              actions={[
                { label: 'Search folder', icon: faFolderMagnifyingGlass },
                { label: 'More actions', icon: faEllipsisVertical },
              ]}
            >
              <HaloTreeItem
                label="Financials"
                icon={<FontAwesomeIcon icon={faFolder} />}
                iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
                actions={[{ label: 'More actions', icon: faEllipsisVertical }]}
              >
                <HaloTreeItem
                  label="FY2025 Model.xlsx"
                  isLeaf
                  icon={<FontAwesomeIcon icon={faFileLines} />}
                />
              </HaloTreeItem>
              <HaloTreeItem
                label="Legal"
                icon={<FontAwesomeIcon icon={faFolder} />}
                iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
                selected
              >
                <HaloTreeItem label="NDA.pdf" isLeaf icon={<FontAwesomeIcon icon={faFileLines} />} />
              </HaloTreeItem>
            </HaloTreeItem>
          </HaloTree>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── LeftDrawerTree ─────────────────────────────── */}
      {selectedId === 'left-drawer-tree' && (
      <ComponentSection id="left-drawer-tree" title="LeftDrawerTree">
        <VariantGroup label="Index variant">
          <HaloLeftDrawerTree
            variant="index"
            onLabelClick={() => {}}
            onMenuClick={() => {}}
            defaultSelectedId="index-fileroom"
            onSelect={() => {}}
          >
            <HaloTreeItem
              id="index-fileroom"
              label="Fileroom"
              icon={<FontAwesomeIcon icon={faBoxArchive} />}
              iconOpen={<FontAwesomeIcon icon={faBoxArchive} />}
              defaultExpanded
            >
              <HaloTreeItem
                id="index-01-financials"
                label="01 Financials"
                icon={<FontAwesomeIcon icon={faFolder} />}
                iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
                defaultExpanded
              >
                <HaloTreeItem
                  id="index-financials-historical"
                  label="Historical Statements"
                  icon={<FontAwesomeIcon icon={faFolder} />}
                  iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
                />
                <HaloTreeItem
                  id="index-financials-projections"
                  label="Projections"
                  icon={<FontAwesomeIcon icon={faFolder} />}
                  iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
                />
              </HaloTreeItem>
              <HaloTreeItem
                id="index-02-legal"
                label="02 Legal"
                icon={<FontAwesomeIcon icon={faFolder} />}
                iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
              />
              <HaloTreeItem
                id="index-03-operations"
                label="03 Operations"
                icon={<FontAwesomeIcon icon={faFolder} />}
                iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
              />
            </HaloTreeItem>
          </HaloLeftDrawerTree>
        </VariantGroup>
        <VariantGroup label="Sandbox variant">
          <HaloLeftDrawerTree
            variant="sandbox"
            defaultSelectedId="sandbox-staging"
            onSelect={() => {}}
          >
            <HaloTreeItem
              id="sandbox-staging"
              label="Staging Folder"
              icon={<FontAwesomeIcon icon={faBoxArchive} />}
              iconOpen={<FontAwesomeIcon icon={faBoxArchive} />}
              defaultExpanded
            >
              <HaloTreeItem
                id="sandbox-draft-financials"
                label="Draft Financials"
                icon={<FontAwesomeIcon icon={faFolder} />}
                iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
                defaultExpanded
              >
                <HaloTreeItem
                  id="sandbox-draft-q4"
                  label="Q4 Working Drafts"
                  icon={<FontAwesomeIcon icon={faFolder} />}
                  iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
                />
                <HaloTreeItem
                  id="sandbox-draft-archive"
                  label="Archive"
                  icon={<FontAwesomeIcon icon={faFolder} />}
                  iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
                />
              </HaloTreeItem>
              <HaloTreeItem
                id="sandbox-pending-review"
                label="Pending Review"
                icon={<FontAwesomeIcon icon={faFolder} />}
                iconOpen={<FontAwesomeIcon icon={faFolderOpen} />}
              />
            </HaloTreeItem>
          </HaloLeftDrawerTree>
        </VariantGroup>
      </ComponentSection>
      )}
    </>
  );
}
