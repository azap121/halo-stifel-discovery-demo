import { useState } from 'react';
import { Box, Stack, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight, faFile, faFolder, faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import { moondust, ruby } from '~/theme/halo/theme';
import { AccessBadge } from '../shared/AccessBadge';
import type { BadgeVariant } from '../shared/AccessBadge';
import type { AccessLevel, FolderNode } from '../mockData';

interface FolderRowProps {
  node: FolderNode;
  partyId: string;
  depth?: number;
  editMode: boolean;
  pendingChanges: Record<string, AccessLevel>;
  onChangePerm: (nodeId: string, level: AccessLevel) => void;
  isInternal?: boolean;
}

const EXTERNAL_PERM_OPTIONS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'hidden',   label: 'Hidden'   },
  { value: 'view',     label: 'View'     },
  { value: 'download', label: 'Download' },
];

const INTERNAL_PERM_OPTIONS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'hidden',   label: 'Hidden'   },
  { value: 'view',     label: 'View'     },
  { value: 'download', label: 'Download' },
  { value: 'manage',   label: 'Manage'   },
];

export function FolderRow({ node, partyId, depth = 0, editMode, pendingChanges, onChangePerm, isInternal = false }: FolderRowProps) {
  const [expanded, setExpanded] = useState(depth === 0);
  const hasChildren = (node.children?.length ?? 0) > 0;

  const rawLevel = pendingChanges[node.id] ?? node.accessByParty[partyId] ?? 'hidden';
  const isHidden = rawLevel === 'hidden';
  const isException = node.hasException && node.accessByParty[partyId] !== 'hidden';
  const isChanged = node.id in pendingChanges;
  const displayLevel: BadgeVariant = isException ? 'exception' : rawLevel;

  const indentPx = depth * 28;

  const handleToggle = () => {
    if (hasChildren) setExpanded((v) => !v);
  };

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          px: 2,
          py: 0.75,
          minHeight: 36,
          opacity: isHidden && !isException ? 0.38 : 1,
          bgcolor: isException ? 'rgba(252,235,235,0.6)' : 'transparent',
          '&:hover': { bgcolor: isException ? 'rgba(252,235,235,0.8)' : 'action.hover' },
          cursor: hasChildren ? 'pointer' : 'default',
          transition: 'opacity 150ms ease-out',
        }}
        onClick={hasChildren ? handleToggle : undefined}
      >
        {/* Indent + tree line */}
        {depth > 0 && (
          <Box
            sx={{
              width: indentPx,
              flexShrink: 0,
              alignSelf: 'stretch',
              borderLeft: '0.5px solid',
              borderColor: 'divider',
              ml: 1,
              mr: 0,
            }}
          />
        )}

        {/* Chevron or spacer */}
        <Box
          aria-expanded={hasChildren ? expanded : undefined}
          sx={{
            width: 20,
            height: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            color: 'text.disabled',
            fontSize: 11,
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 150ms ease-out',
            visibility: hasChildren ? 'visible' : 'hidden',
          }}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </Box>

        {/* Folder / file / exception icon */}
        <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mr: 0.75 }}>
          {isException ? (
            <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 13, color: ruby[700] }} />
          ) : node.type === 'document' ? (
            <FontAwesomeIcon icon={faFile} style={{ fontSize: 13, color: moondust[500] }} />
          ) : (
            <FontAwesomeIcon icon={faFolder} style={{ fontSize: 13, color: moondust[500] }} />
          )}
        </Box>

        {/* Label */}
        <Typography
          sx={{
            fontSize: 13,
            color: isException ? ruby[700] : 'text.primary',
            flex: 1,
            minWidth: 0,
          }}
          noWrap
        >
          {node.label}
        </Typography>

        {/* Change dot */}
        {isChanged && (
          <Tooltip title="Changed in this session" arrow>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: ruby[700],
                flexShrink: 0,
                mx: 1,
              }}
            />
          </Tooltip>
        )}

        {/* Permission control */}
        <Box sx={{ flexShrink: 0, ml: 1 }} onClick={(e) => e.stopPropagation()}>
          {editMode ? (
            <ToggleButtonGroup
              value={rawLevel}
              exclusive
              size="small"
              onChange={(_, v) => { if (v) onChangePerm(node.id, v as AccessLevel); }}
              sx={{ gap: 0 }}
            >
              {(isInternal && node.type === 'folder' ? INTERNAL_PERM_OPTIONS : EXTERNAL_PERM_OPTIONS).map(({ value, label }) => (
                <ToggleButton
                  key={value}
                  value={value}
                  sx={{
                    fontSize: 11,
                    px: 1,
                    py: 0.25,
                    borderRadius: '20px !important',
                    border: '1px solid',
                    borderColor: 'divider',
                    textTransform: 'none',
                    lineHeight: '16px',
                    '&.Mui-selected': {
                      bgcolor: 'text.primary',
                      color: 'background.paper',
                      borderColor: 'text.primary',
                      '&:hover': { bgcolor: 'text.secondary' },
                    },
                  }}
                >
                  {label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          ) : (
            <AccessBadge level={displayLevel} />
          )}
        </Box>
      </Stack>

      {/* Children */}
      {expanded && hasChildren && node.children?.map((child) => (
        <FolderRow
          key={child.id}
          node={child}
          partyId={partyId}
          depth={depth + 1}
          editMode={editMode}
          pendingChanges={pendingChanges}
          onChangePerm={onChangePerm}
          isInternal={isInternal}
        />
      ))}
    </Box>
  );
}
