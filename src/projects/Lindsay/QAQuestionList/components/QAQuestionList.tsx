import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faEllipsisVertical,
  faFilter,
  faChevronDown,
  faPlus,
  faCheck,
  faGear,
  faDownload,
  faFile,
  faCircle,
} from '@fortawesome/pro-light-svg-icons';
import { moondust, amber, jade, ruby } from '~/theme/halo/theme';
import { HaloButton } from '~/theme/halo/components';

interface Question {
  id: string;
  type: 'document-request' | 'clarification' | 'general' | 'access-request';
  title: string;
  asked_by: string;
  avatar: string;
  date: string;
  status: 'open' | 'answered' | 'flagged';
  priority?: boolean;
}

const questions: Question[] = [
  {
    id: '1',
    type: 'document-request',
    title: 'Please provide the latest financial statements for all portfolio companies',
    asked_by: 'Anna Mitchell',
    avatar: 'A',
    date: 'May 12, 2026',
    status: 'open',
    priority: true,
  },
  {
    id: '2',
    type: 'clarification',
    title: 'Can you clarify the scope of retained debt obligations?',
    asked_by: 'John Zhou',
    avatar: 'J',
    date: 'May 11, 2026',
    status: 'answered',
  },
  {
    id: '3',
    type: 'general',
    title: 'What is the timeline for deal closure?',
    asked_by: 'Sarah Chen',
    avatar: 'S',
    date: 'May 10, 2026',
    status: 'open',
  },
  {
    id: '4',
    type: 'access-request',
    title: 'Request access to confidential management discussion',
    asked_by: 'Michael Park',
    avatar: 'M',
    date: 'May 9, 2026',
    status: 'open',
  },
];

const typeConfig = {
  'document-request': {
    label: 'Document Request',
    color: '#E75C00',
    lightBg: 'rgba(231,92,0,0.08)',
  },
  clarification: {
    label: 'Clarification',
    color: '#148328',
    lightBg: 'rgba(20,131,40,0.08)',
  },
  general: {
    label: 'General',
    color: moondust[600],
    lightBg: 'rgba(31,34,39,0.06)',
  },
  'access-request': {
    label: 'Access Request',
    color: '#485EF0',
    lightBg: 'rgba(72,94,240,0.08)',
  },
};

export default function QAQuestionList() {
  const [selectedTab, setSelectedTab] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch =
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.asked_by.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || q.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleOpenDialog = (question: Question) => {
    setSelectedQuestion(question);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedQuestion(null);
  };

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: moondust[50],
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 3,
          backgroundColor: 'white',
          borderBottom: `1px solid rgba(31,34,39,0.12)`,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 500, mb: 2 }}>
            Q&A — Question List
          </Typography>
          <Typography variant="body2" sx={{ color: moondust[600] }}>
            Review and respond to all questions from the buyer in one place
          </Typography>
        </Box>

        {/* Search and Filter Controls */}
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FontAwesomeIcon
                      icon={faMagnifyingGlass}
                      style={{ color: moondust[600], fontSize: '14px' }}
                    />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: moondust[50],
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Select
              fullWidth
              size="small"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              displayEmpty
              sx={{ backgroundColor: moondust[50] }}
            >
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="document-request">Document Request</MenuItem>
              <MenuItem value="clarification">Clarification</MenuItem>
              <MenuItem value="general">General</MenuItem>
              <MenuItem value="access-request">Access Request</MenuItem>
            </Select>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Select
              fullWidth
              size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              displayEmpty
              sx={{ backgroundColor: moondust[50] }}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="answered">Answered</MenuItem>
              <MenuItem value="flagged">Flagged</MenuItem>
            </Select>
          </Grid>
        </Grid>
      </Box>

      {/* Question Statistics */}
      <Box sx={{ px: 3, py: 2, backgroundColor: 'white', display: 'flex', gap: 3 }}>
        <Box>
          <Typography variant="overline" sx={{ color: moondust[600], fontSize: '11px' }}>
            Total Questions
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 500 }}>
            {questions.length}
          </Typography>
        </Box>
        <Box>
          <Typography variant="overline" sx={{ color: moondust[600], fontSize: '11px' }}>
            Open
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 500 }}>
            {questions.filter((q) => q.status === 'open').length}
          </Typography>
        </Box>
        <Box>
          <Typography variant="overline" sx={{ color: moondust[600], fontSize: '11px' }}>
            Answered
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 500, color: jade[700] }}>
            {questions.filter((q) => q.status === 'answered').length}
          </Typography>
        </Box>
      </Box>

      {/* Table Container */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
        <Card sx={{ borderRadius: 1 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: moondust[50] }}>
                  <TableCell sx={{ fontWeight: 500, width: '50%' }}>Question</TableCell>
                  <TableCell sx={{ fontWeight: 500, width: '15%' }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 500, width: '15%' }}>Asked By</TableCell>
                  <TableCell sx={{ fontWeight: 500, width: '12%' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 500, width: '8%' }} align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredQuestions.map((question) => {
                  const config = typeConfig[question.type];
                  return (
                    <TableRow
                      key={question.id}
                      onClick={() => handleOpenDialog(question)}
                      sx={{
                        cursor: 'pointer',
                        '&:hover': {
                          backgroundColor: moondust[50],
                        },
                        backgroundColor: question.status === 'flagged' ? 'rgba(231,92,0,0.05)' : 'transparent',
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {question.priority && (
                            <FontAwesomeIcon
                              icon={faCircle}
                              style={{
                                color: amber[700],
                                fontSize: '6px',
                              }}
                            />
                          )}
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {question.title}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={config.label}
                          size="small"
                          sx={{
                            backgroundColor: config.lightBg,
                            color: config.color,
                            fontWeight: 500,
                            fontSize: '12px',
                            height: 'auto',
                            padding: '4px 8px',
                            '& .MuiChip-label': { padding: '0px' },
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              backgroundColor: amber[500],
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '12px',
                              fontWeight: 600,
                            }}
                          >
                            {question.avatar}
                          </Box>
                          <Typography variant="body2">{question.asked_by}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {question.status === 'answered' && (
                            <>
                              <FontAwesomeIcon
                                icon={faCheck}
                                style={{
                                  color: jade[700],
                                  fontSize: '14px',
                                }}
                              />
                              <Typography variant="body2" sx={{ color: jade[700], fontWeight: 500 }}>
                                Answered
                              </Typography>
                            </>
                          )}
                          {question.status === 'open' && (
                            <Chip
                              label="Open"
                              size="small"
                              sx={{
                                backgroundColor: 'rgba(72,94,240,0.08)',
                                color: '#485EF0',
                                fontWeight: 500,
                                height: 'auto',
                                padding: '4px 8px',
                                '& .MuiChip-label': { padding: '0px' },
                              }}
                            />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <FontAwesomeIcon
                            icon={faEllipsisVertical}
                            style={{
                              color: moondust[600],
                              fontSize: '14px',
                            }}
                          />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      </Box>

      {/* Question Detail Dialog */}
      {selectedQuestion && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 500, fontSize: '16px' }}>Question Details</DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 3 }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="overline" sx={{ color: moondust[600], fontSize: '11px', mb: 1 }}>
                Question Type
              </Typography>
              <Chip
                label={typeConfig[selectedQuestion.type].label}
                size="small"
                sx={{
                  backgroundColor: typeConfig[selectedQuestion.type].lightBg,
                  color: typeConfig[selectedQuestion.type].color,
                  fontWeight: 500,
                }}
              />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="overline" sx={{ color: moondust[600], fontSize: '11px', mb: 1 }}>
                Question
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {selectedQuestion.title}
              </Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="overline" sx={{ color: moondust[600], fontSize: '11px', mb: 1 }}>
                Asked By
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: amber[500],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 600,
                  }}
                >
                  {selectedQuestion.avatar}
                </Box>
                <Typography variant="body2">{selectedQuestion.asked_by}</Typography>
              </Box>
            </Box>

            <Box>
              <Typography variant="overline" sx={{ color: moondust[600], fontSize: '11px', mb: 1 }}>
                Date Asked
              </Typography>
              <Typography variant="body2">{selectedQuestion.date}</Typography>
            </Box>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2 }}>
            <Button variant="text" onClick={handleCloseDialog}>
              Close
            </Button>
            <HaloButton variant="contained" onClick={handleCloseDialog}>
              Reply
            </HaloButton>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}
