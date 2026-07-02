/**
 * Material Prep main page — single-screen documents view.
 *
 * Header, filters, and table all visible at once (no top-level tabs).
 * Clicking a row opens the document detail drawer with its four tabs.
 *
 * The page-level "Add document" CTA opens the AddDocumentPanel side
 * drawer (new materials only — uploading a new version of an existing
 * material is done from inside that material's drawer footer).
 */
import { Alert, Box, Snackbar } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import {
  ALL_DOCUMENTS,
  computeIssues,
  type BuyerTag,
  type Document,
  type DocType,
  type FileFormat,
} from '../data';

/** Cheap filename → file-format inference for newly uploaded docs. */
function inferFormat(filename: string): FileFormat {
  const ext = filename.toLowerCase().split('.').pop() ?? '';
  if (ext === 'docx' || ext === 'doc') return 'docx';
  if (ext === 'xlsx' || ext === 'xls') return 'xlsx';
  if (ext === 'pptx' || ext === 'ppt') return 'pptx';
  return 'pdf';
}
import AddDocumentPanel, { type NewDocumentPayload } from './AddDocumentPanel';
import DocDetailDrawer from './DocDetailDrawer';
import DocumentsTable from './DocumentsTable';
import IssuesPanel from './IssuesPanel';

interface MainProps {
  /** Bubble the live "requires attention" count up to the shell so the
   *  left-nav Materials item can render a count badge. */
  onAttentionCountChange?: (count: number) => void;
  /** Imperative signal from the shell: the user clicked the nav-rail
   *  badge — open the issues panel directly. */
  openIssuesSignal?: number;
}

export default function Main({ onAttentionCountChange, openIssuesSignal }: MainProps) {
  const [documents, setDocuments] = useState<Document[]>(ALL_DOCUMENTS);

  const [drawerDocId, setDrawerDocId] = useState<string | null>(null);
  const drawerDoc = useMemo(
    () => documents.find((d) => d.id === drawerDocId) ?? null,
    [drawerDocId, documents],
  );

  const [addOpen, setAddOpen] = useState(false);
  const [issuesOpen, setIssuesOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<string | null>(null);

  // Derived: live issue list, recomputed whenever the documents change.
  const issues = useMemo(() => computeIssues(documents), [documents]);

  // Bubble count up to the shell so the nav rail can show a badge.
  useEffect(() => {
    onAttentionCountChange?.(issues.length);
  }, [issues.length, onAttentionCountChange]);

  // The shell drives this — when the user clicks the nav badge, the
  // signal increments and we open the panel.
  useEffect(() => {
    if (openIssuesSignal && openIssuesSignal > 0) {
      setIssuesOpen(true);
    }
  }, [openIssuesSignal]);

  // ── Add a brand-new document ─────────────────────────────────────────
  function createDocument(payload: NewDocumentPayload) {
    const id = `doc-new-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);
    const newDoc: Document = {
      id,
      name: payload.name,
      type: payload.type,
      tag: payload.tag,
      tagDetail: payload.tagDetail,
      scopedBuyerIds: payload.scopedBuyerIds,
      versions: [
        {
          version: 'v1',
          uploadedAt: today,
          uploaderId: 'u-sc',
          changeSummary: `Initial upload — ${payload.filename}`,
          liveForBuyers: [],
        },
      ],
      currentVersion: 'v1',
      format: inferFormat(payload.filename),
    };
    setDocuments((cur) => [newDoc, ...cur]);
    setAddOpen(false);
    setSnackbar(`${payload.name} added to documents.`);
  }

  // ── Drawer-driven mutations ─────────────────────────────────────────
  function updateDocMeta(id: string, patch: { type?: DocType; tag?: BuyerTag; tagDetail?: string; scopedBuyerIds?: string[] }) {
    setDocuments((cur) => cur.map((d) => (d.id === id ? { ...d, ...patch } : d)));
    setSnackbar('Document details updated.');
  }

  function removeDoc(id: string) {
    const removed = documents.find((d) => d.id === id);
    setDocuments((cur) => cur.filter((d) => d.id !== id));
    setDrawerDocId(null);
    setSnackbar(removed ? `${removed.name} removed from the documents list.` : 'Document removed.');
  }

  function removeVersion(id: string, version: string) {
    setDocuments((cur) =>
      cur.map((d) => {
        if (d.id !== id) return d;
        const remaining = d.versions.filter((v) => v.version !== version);
        let nextCurrent = d.currentVersion;
        if (d.currentVersion === version && remaining.length > 0) {
          nextCurrent = remaining[remaining.length - 1].version;
        }
        return { ...d, versions: remaining, currentVersion: nextCurrent };
      }),
    );
    setSnackbar(`Version ${version} removed.`);
  }

  /** Commit a new version from inside an existing material's drawer. */
  /** Latest version always becomes current — buyers who currently see
   *  the doc carry over to the new version automatically. */
  function commitDrawerVersion(
    id: string,
    info: { filename: string },
  ) {
    setDocuments((cur) =>
      cur.map((d) => {
        if (d.id !== id) return d;
        const current = d.versions.find((v) => v.version === d.currentVersion);
        const maxVer = d.versions.reduce(
          (m, v) => Math.max(m, parseInt(v.version.replace(/\D/g, ''), 10) || 0),
          0,
        );
        const next = `v${maxVer + 1}`;
        const newVer = {
          version: next,
          uploadedAt: new Date().toISOString().slice(0, 10),
          uploaderId: 'u-sc',
          changeSummary: `Uploaded ${info.filename}`,
          liveForBuyers: current?.liveForBuyers ?? [],
        };
        return {
          ...d,
          versions: [...d.versions, newVer],
          currentVersion: next,
        };
      }),
    );
    setSnackbar('New version uploaded and set as current.');
  }

  return (
    <Box sx={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <DocumentsTable
        documents={documents}
        onOpenDoc={setDrawerDocId}
        onAddDocument={() => setAddOpen(true)}
        attentionCount={issues.length}
        onOpenIssues={() => setIssuesOpen(true)}
      />

      <DocDetailDrawer
        doc={drawerDoc}
        open={!!drawerDoc}
        onClose={() => setDrawerDocId(null)}
        onUpdateDoc={updateDocMeta}
        onRemoveDoc={removeDoc}
        onRemoveVersion={removeVersion}
        onCommitNewVersion={commitDrawerVersion}
      />

      <AddDocumentPanel
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreate={createDocument}
      />

      <IssuesPanel
        open={issuesOpen}
        issues={issues}
        onClose={() => setIssuesOpen(false)}
        onAddDocumentForType={() => {
          setIssuesOpen(false);
          setAddOpen(true);
        }}
      />

      <Snackbar
        open={!!snackbar}
        autoHideDuration={4000}
        onClose={() => setSnackbar(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setSnackbar(null)}>
          {snackbar}
        </Alert>
      </Snackbar>
    </Box>
  );
}
