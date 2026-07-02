import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  TextField,
  Typography,
  Stack,
  Paper,
  Checkbox,
  Alert,
  Select,
  MenuItem,
  ListSubheader,
  Tabs,
  Tab,
} from '@mui/material';
import {
  faChartLine,
  faFileArrowDown,
  faArrowRotateRight,
  faEyeSlash,
  faCirclePlus,
  faCheck,
  faChevronDown,
  faChevronRight,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { DatasitePrototypeShell, diligenceNavItems } from '~/shared';
import { HaloChip } from '~/theme/halo/components';
import QuestionList from './QuestionList';
import LandingPage from './LandingPage';

type View = 'landing' | 'intro' | 'questions' | 'setup';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  bidderTeam?: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  { id: '1', name: 'Alicia Morgan', email: 'alicia.morgan@example.com', role: 'Project Admin', bidderTeam: 'bidder-team-a' },
  { id: '2', name: 'Ben Carter', email: 'ben.carter@example.com', role: 'Project Admin', bidderTeam: 'bidder-team-a' },
  { id: '3', name: 'Dana Lee', email: 'dana.lee@example.com', role: 'Project Admin', bidderTeam: 'bidder-team-b' },
  { id: '5', name: 'Daniel Samuels', email: 'daniel.samuels@example.com', role: 'Project Admin', bidderTeam: 'bidder-team-b' },
  { id: '4', name: 'Priya Shah', email: 'priya.shah@example.com', role: 'Project Admin', bidderTeam: 'bidder-team-c' },
  { id: '6', name: 'James Mitchell', email: 'james.mitchell@example.com', role: 'Internal role', bidderTeam: 'bidder-team-a' },
  { id: '7', name: 'Sarah Chen', email: 'sarah.chen@example.com', role: 'Internal role', bidderTeam: 'bidder-team-c' },
  { id: '8', name: 'Marcus Johnson', email: 'marcus.johnson@example.com', role: 'Internal role', bidderTeam: 'bidder-team-d' },
  { id: '9', name: 'Emma Rodriguez', email: 'emma.rodriguez@example.com', role: 'Legal team', bidderTeam: 'bidder-team-b' },
  { id: '10', name: 'David Kim', email: 'david.kim@example.com', role: 'Legal team', bidderTeam: 'bidder-team-c' },
  { id: '11', name: 'Lisa Thompson', email: 'lisa.thompson@example.com', role: 'Legal team', bidderTeam: 'bidder-team-d' },
  { id: '12', name: 'Rachel Green', email: 'rachel.green@example.com', role: 'Finance team', bidderTeam: 'bidder-team-a' },
  { id: '13', name: 'Robert Hassan', email: 'robert.hassan@example.com', role: 'Finance team', bidderTeam: 'bidder-team-b' },
  { id: '14', name: 'Victoria Park', email: 'victoria.park@example.com', role: 'Finance team', bidderTeam: 'bidder-team-d' },
  { id: '15', name: 'Michael Torres', email: 'michael.torres@example.com', role: 'Coordinator', bidderTeam: 'bidder-team-a' },
  { id: '16', name: 'Jessica Wong', email: 'jessica.wong@example.com', role: 'Coordinator', bidderTeam: 'bidder-team-b' },
  { id: '17', name: 'Christopher Bell', email: 'christopher.bell@example.com', role: 'Coordinator', bidderTeam: 'bidder-team-c' },
  { id: '18', name: 'Nicole Anderson', email: 'nicole.anderson@example.com', role: 'Coordinator', bidderTeam: 'bidder-team-d' },
];

export default function QAQuickWins() {
  const [view, setView] = useState<View>('setup');
  const [step, setStep] = useState(1);
  const [openSteps, setOpenSteps] = useState<Set<number>>(new Set([1]));
  const [managers, setManagers] = useState<string[]>(['project-admin']);
  const [answerTeams, setAnswerTeams] = useState<string[]>(['same-as-qa-management']);
  const [questionTeams, setQuestionTeams] = useState<string[]>([]);
  const [questionTeamRoles, setQuestionTeamRoles] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>(['Finance', 'General', 'HR', 'IT', 'Legal', 'Tax']);
  const [newCategory, setNewCategory] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [totalLimit, setTotalLimit] = useState(500);
  const [priorityLimit, setPriorityLimit] = useState(50);
  const [selectedTeamMembers, setSelectedTeamMembers] = useState<string[]>(TEAM_MEMBERS.map(m => m.id));
  const [teamMemberSearch, setTeamMemberSearch] = useState('');
  const [useSameAsManagement, setUseSameAsManagement] = useState(false);
  const [showWhyHowWhat, setShowWhyHowWhat] = useState(false);
  const [limitsTab, setLimitsTab] = useState(0);
  const [selectedTeamForLimits, setSelectedTeamForLimits] = useState<string>('');
  const [teamLimits, setTeamLimits] = useState<{ [key: string]: { total: number; priority: number } }>({});
  const [showReview, setShowReview] = useState(false);
  const [expandedReviewSections, setExpandedReviewSections] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (questionTeamRoles.length > 0) {
      const selectedMembers: string[] = [];
      questionTeamRoles.forEach((role) => {
        const membersFromTeam = TEAM_MEMBERS.filter(m => m.bidderTeam === role);
        selectedMembers.push(...membersFromTeam.map(m => m.id));
      });
      setQuestionTeams(selectedMembers);
    }
  }, [questionTeamRoles]);

  const handleAddCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
      setNewCategory('');
    }
  };

  const handleRemoveCategory = (cat: string) => {
    setCategories(categories.filter(c => c !== cat));
  };

  const toggleStep = (stepNum: number) => {
    const newOpen = new Set(openSteps);
    if (newOpen.has(stepNum)) {
      newOpen.delete(stepNum);
    } else {
      newOpen.add(stepNum);
    }
    setOpenSteps(newOpen);
  };

  const handleContinue = () => {
    if (step < 4) {
      setStep(step + 1);
      const newOpen = new Set(openSteps);
      newOpen.delete(step);
      newOpen.add(step + 1);
      setOpenSteps(newOpen);
    }
  };

  const isStepValid = () => {
    if (step === 1) return managers.length > 0;
    if (step === 2) return questionTeams.length > 0;
    if (step === 3) return categories.length > 0;
    if (step === 4) return totalLimit > 0 && priorityLimit <= totalLimit;
    return true;
  };

  const handleStartSetup = () => {
    setView('setup');
    setStep(1);
  };

  const handleCompleteSetup = () => {
    setShowReview(true);
  };

  const handleLaunchQA = () => {
    setView('landing');
    setShowReview(false);
  };

  const getQATeamForMember = (member: TeamMember) => {
    // Project admins are automatically in Q&A management team
    if (member.role === 'Project Admin') {
      return 'Q&A management team';
    }

    // Map role to dropdown value
    const roleMap: { [key: string]: string } = {
      'Internal role': 'internal-role',
      'Legal team': 'legal-team',
      'Finance team': 'finance-team',
    };

    const roleValue = roleMap[member.role];

    // Check if role is in managers (Q&A management team)
    if (roleValue && managers.includes(roleValue)) {
      return 'Q&A management team';
    }

    // Check if role is in answerTeams - show as answer team
    if (roleValue && answerTeams.includes(roleValue) && !answerTeams.includes('same-as-qa-management')) {
      return 'Default answer team';
    }

    return '';
  };

  const renderReviewSetup = () => {
    const managerRoles = managers.map(m => {
      if (m === 'project-admin') return 'Project Admin';
      if (m === 'internal-role') return 'Internal role';
      if (m === 'legal-team') return 'Legal team';
      if (m === 'finance-team') return 'Finance team';
      return m;
    });

    // Calculate answer-side members (managers + answer team if separate)
    const answerSideMembers = TEAM_MEMBERS.filter(member => {
      // Check if member's role is in selected managers
      const memberManagerRole = member.role === 'Project Admin' ? 'project-admin' :
                               member.role === 'Internal role' ? 'internal-role' :
                               member.role === 'Legal team' ? 'legal-team' :
                               member.role === 'Finance team' ? 'finance-team' : '';

      if (managers.includes(memberManagerRole)) return true;

      // If no separate answer team, only include managers
      if (useSameAsManagement || answerTeams.includes('same-as-qa-management')) return false;

      // Check if member is in selected answer team roles (only if separate from managers)
      return answerTeams.some(role => {
        if (role === 'internal-role' && member.role === 'Internal role') return true;
        if (role === 'legal-team' && member.role === 'Legal team') return true;
        if (role === 'finance-team' && member.role === 'Finance team') return true;
        return false;
      });
    });

    const answeringTeamText = useSameAsManagement || answerTeams.includes('same-as-qa-management')
      ? 'Q&A Management Team + no separate answer team'
      : answerTeams.map(a => {
        if (a === 'internal-role') return 'Internal role';
        if (a === 'legal-team') return 'Legal team';
        if (a === 'finance-team') return 'Finance team';
        return a;
      }).join(', ');

    const questionTeamMembers = TEAM_MEMBERS.filter(m => questionTeams.includes(m.id));
    const questionTeamNames = Array.from(new Set(
      questionTeamMembers.map(m => m.bidderTeam).filter(Boolean)
    )).sort();

    return (
      <Card sx={{ mt: 2, mb: 2, border: '1px solid #e0e0e0', borderRadius: '8px' }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Box sx={{ mb: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
              Review Q&A Setup
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Confirm the selections below before launching Q&A.
            </Typography>
          </Box>

          {/* Answer-side and Question-side side by side */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 1 }}>
            {/* Answer-side setup */}
            <Box sx={{ border: '1px solid #e0e0e0', borderRadius: '4px', p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
                Answer-side setup
              </Typography>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.25 }}>
                    Q&A management team
                  </Typography>
                  <Typography variant="body2">
                    {managerRoles.join(', ')}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.25 }}>
                    Default answer team
                  </Typography>
                  <Typography variant="body2">
                    {answeringTeamText}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.25 }}>
                    Team members
                  </Typography>
                  <Box
                    onClick={() => {
                      const newSet = new Set(expandedReviewSections);
                      if (newSet.has('answer-members')) {
                        newSet.delete('answer-members');
                      } else {
                        newSet.add('answer-members');
                      }
                      setExpandedReviewSections(newSet);
                    }}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }}
                  >
                    <Typography variant="body2">
                      {answerSideMembers.length} selected
                    </Typography>
                    <FontAwesomeIcon
                      icon={expandedReviewSections.has('answer-members') ? faChevronDown : faChevronRight}
                      style={{ width: 12, height: 12 }}
                    />
                  </Box>
                  {expandedReviewSections.has('answer-members') && (
                    <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid #e0e0e0' }}>
                      {(() => {
                        // Group members by team membership
                        const grouped: { [key: string]: typeof answerSideMembers } = {};

                        answerSideMembers.forEach(member => {
                          const isInManagement = managers.some(mgr => {
                            if (mgr === 'project-admin' && member.role === 'Project Admin') return true;
                            if (mgr === 'internal-role' && member.role === 'Internal role') return true;
                            if (mgr === 'legal-team' && member.role === 'Legal team') return true;
                            if (mgr === 'finance-team' && member.role === 'Finance team') return true;
                            return false;
                          });
                          const isInAnswerTeam = !isInManagement && answerTeams.some(ans => {
                            if (ans === 'internal-role' && member.role === 'Internal role') return true;
                            if (ans === 'legal-team' && member.role === 'Legal team') return true;
                            if (ans === 'finance-team' && member.role === 'Finance team') return true;
                            return false;
                          });

                          const teams = [];
                          if (isInManagement) teams.push('Q&A Management Team');
                          if (isInManagement && answerTeams.includes('same-as-qa-management')) {
                            teams.push('Default Answer Team');
                          }
                          if (isInAnswerTeam) teams.push('Default Answer Team');
                          const teamLabel = teams.join(' • ');

                          if (!grouped[teamLabel]) grouped[teamLabel] = [];
                          grouped[teamLabel].push(member);
                        });

                        // Render groups in order: both teams first, then just management, then just answer
                        const order = ['Q&A Management Team • Default Answer Team', 'Q&A Management Team', 'Default Answer Team'];
                        const sortedKeys = order.filter(k => grouped[k]);

                        return sortedKeys.map(teamLabel => (
                          <Box key={teamLabel}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: '#666', display: 'block', mt: 1, mb: 0.5 }}>
                              {teamLabel}
                            </Typography>
                            {grouped[teamLabel].map(member => (
                              <Box key={member.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5, pl: 1 }}>
                                <Typography variant="caption">{member.name}</Typography>
                                <Typography variant="caption" color="textSecondary">{member.role}</Typography>
                              </Box>
                            ))}
                          </Box>
                        ));
                      })()}
                    </Box>
                  )}
                </Box>
              </Stack>
            </Box>

            {/* Question-side setup */}
            <Box sx={{ border: '1px solid #e0e0e0', borderRadius: '4px', p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
                Question-side setup
              </Typography>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.25 }}>
                    Question teams
                  </Typography>
                  <Stack spacing={0.5}>
                    {questionTeamNames.map(team => (
                      <Typography key={team} variant="body2">
                        {team}
                      </Typography>
                    ))}
                  </Stack>
                </Box>
                <Box>
                  <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.25 }}>
                    Team members
                  </Typography>
                  <Box
                    onClick={() => {
                      const newSet = new Set(expandedReviewSections);
                      if (newSet.has('question-members')) {
                        newSet.delete('question-members');
                      } else {
                        newSet.add('question-members');
                      }
                      setExpandedReviewSections(newSet);
                    }}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }}
                  >
                    <Typography variant="body2">
                      {questionTeamMembers.length} selected
                    </Typography>
                    <FontAwesomeIcon
                      icon={expandedReviewSections.has('question-members') ? faChevronDown : faChevronRight}
                      style={{ width: 12, height: 12 }}
                    />
                  </Box>
                  {expandedReviewSections.has('question-members') && (
                    <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid #e0e0e0' }}>
                      {(() => {
                        // Group members by bidder team
                        const grouped = questionTeamMembers.reduce((acc, member) => {
                          const team = member.bidderTeam || 'other';
                          if (!acc[team]) acc[team] = [];
                          acc[team].push(member);
                          return acc;
                        }, {} as { [key: string]: typeof questionTeamMembers });

                        // Get unique teams in the selected bidder teams
                        const uniqueTeams = Array.from(new Set(questionTeamMembers.map(m => m.bidderTeam))).filter(Boolean).sort();

                        return uniqueTeams.map(teamId => (
                          <Box key={teamId}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: '#666', display: 'block', mt: 1, mb: 0.5 }}>
                              {teamId.charAt(0).toUpperCase() + teamId.slice(1).replace('-', ' ')}
                            </Typography>
                            {grouped[teamId].map(member => (
                              <Box key={member.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5, pl: 1 }}>
                                <Typography variant="caption">{member.name}</Typography>
                                <Typography variant="caption" color="textSecondary">{member.role}</Typography>
                              </Box>
                            ))}
                          </Box>
                        ));
                      })()}
                    </Box>
                  )}
                </Box>
              </Stack>
            </Box>
          </Box>

          {/* Categories - full width */}
          <Box sx={{ border: '1px solid #e0e0e0', borderRadius: '4px', p: 2, mb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
              Categories
            </Typography>
            <Typography variant="body2">
              {categories.join(', ')}
            </Typography>
          </Box>

          {/* Question limits - full width */}
          <Box sx={{ border: '1px solid #e0e0e0', borderRadius: '4px', p: 2, mb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
              Question limits
            </Typography>
            {Object.keys(teamLimits).length > 0 ? (
              // Team-by-team table view
              (() => {
                const teamsInSelection = Array.from(new Set(
                  TEAM_MEMBERS.filter(m => questionTeams.includes(m.id))
                    .map(m => m.bidderTeam)
                    .filter(Boolean) as string[]
                )).sort();

                return (
                  <Box>
                    {/* Table header */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: '200px repeat(3, 1fr)', gap: 2, mb: 2, pb: 2, borderBottom: '1px solid #e0e0e0' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>
                        Bidder team
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>
                        Total questions allowed
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>
                        High priority questions
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>
                        Questions with no priority
                      </Typography>
                    </Box>

                    {/* Table rows */}
                    {teamsInSelection.map(team => {
                      const limits = teamLimits[team] || { total: 500, priority: 50 };
                      return (
                        <Box key={team} sx={{ display: 'grid', gridTemplateColumns: '200px repeat(3, 1fr)', gap: 2, mb: 2, alignItems: 'flex-start' }}>
                          <Typography variant="body2" sx={{ py: 1 }}>
                            {team}
                          </Typography>
                          <Typography variant="body2" sx={{ py: 1 }}>
                            {limits.total}
                          </Typography>
                          <Typography variant="body2" sx={{ py: 1 }}>
                            {limits.priority}
                          </Typography>
                          <Typography variant="body2" sx={{ py: 1 }}>
                            {Math.max(0, limits.total - limits.priority)}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>
                );
              })()
            ) : (
              // Summary view
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.25 }}>
                    Mode
                  </Typography>
                  <Typography variant="body2">
                    {questionTeamNames.length > 1 ? 'Limits by team' : 'Same for all teams'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.25 }}>
                    Limits
                  </Typography>
                  <Typography variant="body2">
                    Total {totalLimit}, High Priority {priorityLimit}, No Priority {totalLimit - priorityLimit}
                  </Typography>
                </Box>
              </Stack>
            )}
          </Box>

          <Alert severity="warning" sx={{ mb: 3, border: 'none', bgcolor: 'background.paper' }}>
            Q&A cannot be unlaunched. Q&A activity will be tracked for reporting and analytics purposes.
          </Alert>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button variant="text" onClick={() => setShowReview(false)}>
              Back
            </Button>
            <Button variant="contained" onClick={handleLaunchQA}>
              Launch Q&A
            </Button>
          </Box>
        </CardContent>
      </Card>
    );
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <Box>
            <Alert severity="info" sx={{ mb: 1.5, py: 1 }}>
              Managers can answer questions by default. If you choose a separate answer team, members from both management and answer roles are included.
            </Alert>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Internal team setup
              </Typography>
              <Chip label="Internal Team" size="small" variant="filled" sx={{ bgcolor: 'grey.100', color: 'text.primary' }} />
            </Box>

            <Stack direction="row" spacing={3} sx={{ mb: 2 }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  Q&A Management Team
                </Typography>
                <TextField
                  select
                  displayEmpty
                  fullWidth
                  size="small"
                  defaultValue=""
                  sx={{ mb: 2 }}
                >
                  <MenuItem value="">Select manager roles</MenuItem>
                  <MenuItem value="role1">Finance Manager</MenuItem>
                  <MenuItem value="role2">Legal Manager</MenuItem>
                </TextField>
              </Box>

              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Default answer team
                  </Typography>
                  <Typography variant="caption" color="textSecondary" sx={{ ml: 1 }}>
                    Optional
                  </Typography>
                </Box>
                <Chip
                  label="Same as Q&A Management Team"
                  size="small"
                  sx={{ mb: 1 }}
                />
                <TextField
                  select
                  displayEmpty
                  fullWidth
                  size="small"
                  defaultValue=""
                  sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderStyle: 'dashed' } }}
                >
                  <MenuItem value="">Using Q&A Management Team</MenuItem>
                </TextField>
              </Box>
            </Stack>

            <Box sx={{ mb: 2, width: '50%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                Answer team members
              </Typography>
              <TextField
                select
                displayEmpty
                fullWidth
                size="small"
                defaultValue=""
                sx={{ mb: 2 }}
              >
                <MenuItem value="">Select team members</MenuItem>
                {TEAM_MEMBERS.map(member => (
                  <MenuItem key={member.id} value={member.id}>
                    {member.name}
                  </MenuItem>
                ))}
              </TextField>
              <Box sx={{ border: '1px solid #cccccc', borderStyle: 'dashed', borderRadius: 1, p: 2 }}>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#0052CC', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#0052CC' }} />
                    {selectedTeamMembers.length} of {TEAM_MEMBERS.length} selected
                  </Typography>
                </Box>

                <TextField
                  size="small"
                  placeholder="Search by name, email, or role"
                  value={teamMemberSearch}
                  onChange={(e) => setTeamMemberSearch(e.target.value)}
                  fullWidth
                  sx={{ mb: 2 }}
                />

                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => setSelectedTeamMembers(TEAM_MEMBERS.map(m => m.id))}
                  >
                    Select all
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    sx={{ color: '#d32f2f', borderColor: '#d32f2f' }}
                    onClick={() => setSelectedTeamMembers([])}
                  >
                    Clear all
                  </Button>
                  <Typography variant="caption" sx={{ ml: 'auto', color: 'textSecondary', display: 'flex', alignItems: 'center' }}>
                    {TEAM_MEMBERS.length} shown
                  </Typography>
                </Box>

                <Box sx={{ border: '1px solid #e0e0e0', borderRadius: 1, overflow: 'hidden', maxHeight: 200, overflowY: 'auto' }}>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr 1fr', bgcolor: '#f5f5f5', py: 1, px: 2, gap: 2, fontSize: 12, fontWeight: 600, color: '#666666', position: 'sticky', top: 0 }}>
                    <Box sx={{ width: 32 }}></Box>
                    <Box>NAME</Box>
                    <Box>EMAIL</Box>
                    <Box>ROLE</Box>
                  </Box>
                  {TEAM_MEMBERS.filter(m =>
                    m.name.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                    m.email.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                    m.role.toLowerCase().includes(teamMemberSearch.toLowerCase())
                  ).map((member) => (
                    <Box key={member.id} sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr 1fr', borderTop: '1px solid #f0f0f0', py: 1, px: 2, gap: 2, alignItems: 'center', fontSize: 14 }}>
                      <Checkbox
                        checked={selectedTeamMembers.includes(member.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTeamMembers([...selectedTeamMembers, member.id]);
                          } else {
                            setSelectedTeamMembers(selectedTeamMembers.filter(id => id !== member.id));
                          }
                        }}
                        sx={{ p: 0.5 }}
                      />
                      <Box sx={{ fontWeight: 600 }}>{member.name}</Box>
                      <Box sx={{ color: '#666666' }}>{member.email}</Box>
                      <Box sx={{ color: '#666666' }}>{member.role}</Box>
                    </Box>
                  ))}
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                Project admins are automatically added to Q&A and can be removed here.
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant="contained" onClick={handleContinue}>
                Continue
              </Button>
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box>
            <Alert severity="info" sx={{ mb: 1.5, py: 1 }}>
              Question teams only see their own questions and answers.
            </Alert>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                External team setup
              </Typography>
              <Chip label="External" size="small" variant="filled" sx={{ bgcolor: '#4a4a4a', color: 'white' }} />
            </Box>

            <Stack spacing={2} sx={{ mb: 1.5 }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  Question team(s)
                </Typography>
                <Select
                  multiple
                  displayEmpty
                  fullWidth
                  value={questionTeams}
                  onChange={(e) => setQuestionTeams(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                  renderValue={(selected) => {
                    if (selected.length === 0) {
                      return <Typography sx={{ color: 'text.secondary' }}>Select teams</Typography>;
                    }
                    return (
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {selected.map((value) => (
                          <Chip key={value} label={value} size="small" />
                        ))}
                      </Box>
                    );
                  }}
                >
                  {['Bidder Team A', 'Bidder Team B', 'Clean Team'].map(team => (
                    <MenuItem key={team} value={team}>
                      <Checkbox checked={questionTeams.includes(team)} />
                      <Typography sx={{ ml: 1 }}>{team}</Typography>
                    </MenuItem>
                  ))}
                </Select>
              </Box>

              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  Team members
                </Typography>
                <Select
                  multiple
                  displayEmpty
                  fullWidth
                  value={selectedTeamMembers}
                  onChange={(e) => setSelectedTeamMembers(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                  renderValue={(selected) => {
                    if (selected.length === 0) {
                      return <Typography sx={{ color: 'text.secondary' }}>Select team members</Typography>;
                    }
                    return <Typography sx={{ color: 'primary.main' }}>● {selected.length} of {TEAM_MEMBERS.length} selected</Typography>;
                  }}
                >
                  {TEAM_MEMBERS.map(member => (
                    <MenuItem key={member.id} value={member.id}>
                      <Checkbox checked={selectedTeamMembers.includes(member.id)} />
                      <Box sx={{ ml: 1, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="body2">{member.name}</Typography>
                        <Typography variant="caption" color="textSecondary">{member.email}</Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </Box>
            </Stack>

            <Typography variant="body2" color="textSecondary">
              Required: question team and at least one selected member.
            </Typography>
          </Box>
        );

      case 3:
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Question categories
            </Typography>
            <Paper sx={{ p: 2, mb: 3 }}>
              <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
                {categories.map(cat => (
                  <Chip
                    key={cat}
                    label={cat}
                    onDelete={() => handleRemoveCategory(cat)}
                  />
                ))}
              </Stack>
            </Paper>
            <Stack direction="row" spacing={1}>
              <TextField
                size="small"
                placeholder="Add category"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleAddCategory()}
              />
              <Button
                variant="outlined"
                onClick={handleAddCategory}
                disabled={!newCategory}
              >
                Add
              </Button>
            </Stack>
          </Box>
        );

      case 4:
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Set question limits
            </Typography>
            <Stack spacing={3}>
              <Box>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                  Total questions allowed
                </Typography>
                <TextField
                  fullWidth
                  type="number"
                  value={totalLimit}
                  onChange={e => setTotalLimit(Number(e.target.value))}
                  variant="outlined"
                />
              </Box>
              <Box>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                  High priority questions
                </Typography>
                <TextField
                  fullWidth
                  type="number"
                  value={priorityLimit}
                  onChange={e => setPriorityLimit(Number(e.target.value))}
                  variant="outlined"
                  error={priorityLimit > totalLimit}
                  helperText={
                    priorityLimit > totalLimit
                      ? 'Cannot exceed total'
                      : `Remaining: ${totalLimit - priorityLimit}`
                  }
                />
              </Box>
            </Stack>
          </Box>
        );

      default:
        return null;
    }
  };

  if (view === 'landing') {
    return <LandingPage onQuickStart={handleStartSetup} />;
  }

  if (view === 'setup') {
    return (
      <DatasitePrototypeShell
        productMode="diligence"
        topBarTitle="Q&A"
        breadcrumbs={['Projects', 'Project Orion', 'Q&A']}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: '#FFFFFF' }}>
          {/* Header bar */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pt: 1.5, pb: 1, px: 2.5, borderBottom: '1px solid #e0e0e0', bgcolor: 'background.paper', zIndex: 10, minHeight: 'auto', flexShrink: 0 }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Q&A Quick Start
              </Typography>
              <Button variant="text" size="small" sx={{ fontSize: '0.75rem' }}>
                Go to Advanced Settings
              </Button>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Chip label="Q&A Not Launched" variant="outlined" size="small" sx={{ height: 28, borderRadius: '16px', '& .MuiChip-label': { fontSize: '0.75rem', px: 0.75 } }} />
              <IconButton
                size="small"
                onClick={() => setView('questions')}
                sx={{ ml: 1 }}
              >
                ✕
              </IconButton>
            </Box>
          </Box>

          {/* Content */}
          <Box sx={{ pt: 0.5, px: 3, pb: 0.5, overflow: 'auto', bgcolor: '#FFFFFF', flex: 1 }}>
            {showReview && renderReviewSetup()}

            {!showReview && (
              <>
                <Box sx={{ py: 2, pl: 0, pr: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Complete items below to get started with Q&A.
                  </Typography>
                </Box>

            {/* Step 1: Answer-side setup */}
            <Card sx={{ mb: 2, border: '1px solid #e0e0e0', borderRadius: '8px' }}>
              <CardContent sx={{ mb: 0, p: 2, '&:last-child': { pb: 2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', cursor: step > 1 ? 'pointer' : 'default', '&:hover': step > 1 ? { opacity: 0.8 } : {} }} onClick={() => step > 1 && toggleStep(1)}>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        <Box sx={{ display: 'inline-block', width: 24, height: 24, borderRadius: '50%', bgcolor: step >= 1 ? '#666' : '#e0e0e0', color: step >= 1 ? 'white' : '#999', textAlign: 'center', lineHeight: '24px', mr: 0.75, fontSize: 12 }}>
                          1
                        </Box>
                        Who can manage the project and answer questions?
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="textSecondary" sx={{ display: step > 1 ? 'none' : 'block', py: 1 }}>
                      At least one role is required for the default answer team.
                    </Typography>
                  </Box>
                  {step > 1 && (
                    <Button variant="text" size="small" sx={{ ml: 2 }}>
                      Complete
                    </Button>
                  )}
                </Box>

                {openSteps.has(1) && (
                  <Box sx={{ mt: 0.5, pt: 0.5 }}>
                    <Stack direction="row" spacing={3} sx={{ mb: 2 }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                          Q&A management team
                        </Typography>
                        <Select
                          multiple
                          displayEmpty
                          fullWidth
                          size="small"
                          value={managers}
                          onChange={(e) => setManagers(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                          renderValue={(selected) => {
                            const selectedArray = selected as string[];
                            if (selectedArray.length === 0) {
                              return <Typography variant="body2" sx={{ color: '#999' }}>Select at least one role</Typography>;
                            }
                            return (
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {selectedArray.map((value) => (
                                  <HaloChip
                                    key={value}
                                    label={value === 'project-admin' ? 'Project admin' : value === 'internal-role' ? 'Internal role' : value === 'legal-team' ? 'Legal team' : 'Finance team'}
                                    onDelete={value !== 'project-admin' ? (e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      setManagers(managers.filter(m => m !== value));
                                    } : undefined}
                                    onClick={(e) => e.stopPropagation()}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onMouseUp={(e) => e.stopPropagation()}
                                  />
                                ))}
                              </Box>
                            );
                          }}
                          sx={{
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            '& .MuiOutlinedInput-notchedOutline': {
                              border: 'none'
                            }
                          }}
                        >
                          <ListSubheader>Roles</ListSubheader>
                          <MenuItem value="project-admin" disabled>
                            <Checkbox checked={true} disabled />
                            Project Admin
                          </MenuItem>
                          <MenuItem value="internal-role">
                            <Checkbox checked={managers.includes('internal-role')} />
                            Internal role
                          </MenuItem>
                          <MenuItem value="legal-team">
                            <Checkbox checked={managers.includes('legal-team')} />
                            Legal team
                          </MenuItem>
                          <MenuItem value="finance-team">
                            <Checkbox checked={managers.includes('finance-team')} />
                            Finance team
                          </MenuItem>
                        </Select>
                      </Box>

                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            Default answer team
                          </Typography>
                          <Typography variant="caption" color="textSecondary" sx={{ ml: 1 }}>
                            Optional
                          </Typography>
                        </Box>
                        <Select
                          multiple
                          displayEmpty
                          fullWidth
                          size="small"
                          value={answerTeams}
                          onChange={(e) => {
                            const newValue = typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value;
                            // If user is adding a role while 'same-as-qa-management' is selected, remove 'same-as-qa-management'
                            if (answerTeams.includes('same-as-qa-management') && newValue.includes('same-as-qa-management') && newValue.length > 1) {
                              // Remove 'same-as-qa-management' and keep the other selections
                              setAnswerTeams(newValue.filter(v => v !== 'same-as-qa-management'));
                            } else if (newValue.includes('same-as-qa-management') && !answerTeams.includes('same-as-qa-management')) {
                              // If "Same as Q&A management team" is being selected, clear other selections
                              setAnswerTeams(['same-as-qa-management']);
                            } else {
                              setAnswerTeams(newValue);
                            }
                          }}
                          disabled={useSameAsManagement}
                          renderValue={(selected) => {
                            if (useSameAsManagement) {
                              return (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                  <Chip label="Same as Q&A management team" size="small" color="primary" variant="filled" />
                                </Box>
                              );
                            }
                            const selectedArray = selected as string[];
                            if (selectedArray.length === 0) {
                              return <Typography variant="body2" sx={{ color: '#999' }}>Select team</Typography>;
                            }
                            return (
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {selectedArray.map((value) => (
                                  <HaloChip
                                    key={value}
                                    label={value === 'same-as-qa-management' ? 'Same as Q&A management team' : value === 'project-admin' ? 'Project admin' : value === 'internal-role' ? 'Internal role' : value === 'legal-team' ? 'Legal team' : 'Finance team'}
                                    onDelete={(e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      setAnswerTeams(answerTeams.filter(t => t !== value));
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onMouseUp={(e) => e.stopPropagation()}
                                  />
                                ))}
                              </Box>
                            );
                          }}
                          sx={{
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            mb: 1,
                            '& .MuiOutlinedInput-notchedOutline': {
                              border: 'none'
                            }
                          }}
                        >
                          <MenuItem value="same-as-qa-management">
                            <Checkbox checked={answerTeams.includes('same-as-qa-management')} />
                            Same as Q&A management team
                          </MenuItem>
                          <Divider />
                          <ListSubheader>Roles</ListSubheader>
                          <MenuItem value="internal-role" disabled={answerTeams.includes('same-as-qa-management') && managers.includes('internal-role')}>
                            <Checkbox checked={answerTeams.includes('internal-role')} />
                            Internal role
                          </MenuItem>
                          <MenuItem value="legal-team" disabled={answerTeams.includes('same-as-qa-management') && managers.includes('legal-team')}>
                            <Checkbox checked={answerTeams.includes('legal-team')} />
                            Legal team
                          </MenuItem>
                          <MenuItem value="finance-team" disabled={answerTeams.includes('same-as-qa-management') && managers.includes('finance-team')}>
                            <Checkbox checked={answerTeams.includes('finance-team')} />
                            Finance team
                          </MenuItem>
                        </Select>
                      </Box>
                    </Stack>


                    <Box sx={{ mb: 0 }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', mb: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                          Askers
                        </Typography>
                      <Select
                        multiple
                        displayEmpty
                        size="small"
                        value={selectedTeamMembers}
                        onChange={(e) => {
                          const value = e.target.value;
                          setSelectedTeamMembers(typeof value === 'string' ? value.split(',') : value);
                        }}
                        renderValue={(selected) => {
                          const selectedArray = selected as string[];
                          if (selectedArray.length === 0) {
                            return <Typography variant="body2" sx={{ color: '#999' }}>Select team members</Typography>;
                          }
                          // Calculate visible members to show accurate count
                          const visibleMembers = TEAM_MEMBERS.filter(m => {
                            const matchesSearch = m.name.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                              m.email.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                              m.role.toLowerCase().includes(teamMemberSearch.toLowerCase());

                            if (m.role === 'Project Admin') {
                              return matchesSearch;
                            }

                            const roleMap: { [key: string]: string } = {
                              'Internal role': 'internal-role',
                              'Legal team': 'legal-team',
                              'Finance team': 'finance-team',
                            };
                            const roleValue = roleMap[m.role];
                            const matchesRoles = (roleValue && (managers.includes(roleValue) || answerTeams.includes(roleValue)));

                            return matchesSearch && matchesRoles;
                          });

                          const visibleSelectedCount = visibleMembers.filter(m => selectedArray.includes(m.id)).length;
                          return <Typography variant="body2">{visibleSelectedCount} team members selected</Typography>;
                        }}
                        sx={{ borderRadius: '4px' }}
                        MenuProps={{
                          PaperProps: {
                            sx: { width: 600, maxHeight: 600 }
                          }
                        }}
                      >
                        {/* Calculate visible members based on current filters */}
                        {(() => {
                          const visibleMembers = TEAM_MEMBERS.filter(m => {
                            const matchesSearch = m.name.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                              m.email.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                              m.role.toLowerCase().includes(teamMemberSearch.toLowerCase());

                            if (m.role === 'Project Admin') {
                              return matchesSearch;
                            }

                            const roleMap: { [key: string]: string } = {
                              'Internal role': 'internal-role',
                              'Legal team': 'legal-team',
                              'Finance team': 'finance-team',
                            };
                            const roleValue = roleMap[m.role];
                            const matchesRoles = (roleValue && (managers.includes(roleValue) || answerTeams.includes(roleValue)));

                            return matchesSearch && matchesRoles;
                          });
                          const selectedCount = visibleMembers.filter(m => selectedTeamMembers.includes(m.id)).length;

                          return null;
                        })()}
                        <Box sx={{ p: 2 }}>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
                              {(() => {
                                const visibleMembers = TEAM_MEMBERS.filter(m => {
                                  const matchesSearch = m.name.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                                    m.email.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                                    m.role.toLowerCase().includes(teamMemberSearch.toLowerCase());

                                  if (m.role === 'Project Admin') {
                                    return matchesSearch;
                                  }

                                  const roleMap: { [key: string]: string } = {
                                    'Internal role': 'internal-role',
                                    'Legal team': 'legal-team',
                                    'Finance team': 'finance-team',
                                  };
                                  const roleValue = roleMap[m.role];
                                  const matchesRoles = (roleValue && (managers.includes(roleValue) || answerTeams.includes(roleValue)));

                                  return matchesSearch && matchesRoles;
                                });
                                return `${visibleMembers.filter(m => selectedTeamMembers.includes(m.id)).length} of ${visibleMembers.length}`;
                              })()}  selected
                            </Typography>

                            <TextField
                              size="small"
                              placeholder="Search by name, email, or role"
                              value={teamMemberSearch}
                              onChange={(e) => setTeamMemberSearch(e.target.value)}
                              fullWidth
                              sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '4px' } }}
                              onClick={(e) => e.stopPropagation()}
                            />

<Box sx={{ border: '1px solid #e0e0e0', borderRadius: 1, overflow: 'hidden', maxHeight: 300, overflowY: 'auto' }}>
                              <Box sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr 1fr 1fr', bgcolor: '#f5f5f5', py: 1, px: 2, gap: 2, fontSize: 12, fontWeight: 600, color: '#666666', position: 'sticky', top: 0, zIndex: 1, alignItems: 'center' }}>
                                <Box sx={{ width: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <Checkbox
                                    checked={selectedTeamMembers.length === TEAM_MEMBERS.length}
                                    indeterminate={selectedTeamMembers.length > 0 && selectedTeamMembers.length < TEAM_MEMBERS.length}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      if (e.target.checked) {
                                        setSelectedTeamMembers(TEAM_MEMBERS.map(m => m.id));
                                      } else {
                                        setSelectedTeamMembers([]);
                                      }
                                    }}
                                    size="medium"
                                    sx={{
                                      p: 0,
                                      '& .MuiSvgIcon-root': { width: 24, height: 24 }
                                    }}
                                  />
                                </Box>
                                <Box>NAME</Box>
                                <Box sx={{ textAlign: 'left' }}>EMAIL</Box>
                                <Box sx={{ textAlign: 'left' }}>Project Role</Box>
                                <Box sx={{ textAlign: 'left' }}>Q&A Role</Box>
                              </Box>
                              {TEAM_MEMBERS.filter(m => {
                                const matchesSearch = m.name.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                                  m.email.toLowerCase().includes(teamMemberSearch.toLowerCase()) ||
                                  m.role.toLowerCase().includes(teamMemberSearch.toLowerCase());

                                // Project admins are always included
                                if (m.role === 'Project Admin') {
                                  return matchesSearch;
                                }

                                // For other roles, check if they match selected teams
                                const roleMap: { [key: string]: string } = {
                                  'Internal role': 'internal-role',
                                  'Legal team': 'legal-team',
                                  'Finance team': 'finance-team',
                                };
                                const roleValue = roleMap[m.role];
                                const matchesRoles = (roleValue && (managers.includes(roleValue) || answerTeams.includes(roleValue)));

                                return matchesSearch && matchesRoles;
                              }).map((member) => (
                                <Box key={member.id} sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr 1fr 1fr', borderTop: '1px solid #f0f0f0', py: 1, px: 2, gap: 2, alignItems: 'center', fontSize: 14 }}>
                                  <Checkbox
                                    checked={selectedTeamMembers.includes(member.id)}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      if (e.target.checked) {
                                        setSelectedTeamMembers([...selectedTeamMembers, member.id]);
                                      } else {
                                        setSelectedTeamMembers(selectedTeamMembers.filter(id => id !== member.id));
                                      }
                                    }}
                                    sx={{ p: 0.5 }}
                                  />
                                  <Box sx={{ fontWeight: 600, textAlign: 'left' }}>{member.name}</Box>
                                  <Box sx={{ color: '#666666', textAlign: 'left' }}>{member.email}</Box>
                                  <Box sx={{ color: '#666666', textAlign: 'left' }}>{member.role}</Box>
                                  <Box sx={{ color: '#666666', textAlign: 'left' }}>{getQATeamForMember(member)}</Box>
                                </Box>
                              ))}
                            </Box>
                          </Box>
                        </Box>
                      </Select>
                      <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                        Project admins are automatically added to Q&A and can be removed here.
                      </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Button variant="contained" onClick={handleContinue} disabled={managers.length === 0}>
                        Continue
                      </Button>
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Step 2: Question-side setup */}
            <Card sx={{ mb: 2, opacity: step < 2 ? 0.5 : 1, border: '1px solid #e0e0e0', borderRadius: '8px' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', cursor: step > 2 ? 'pointer' : 'default', '&:hover': step > 2 ? { opacity: 0.8 } : {} }} onClick={() => step > 2 && toggleStep(2)}>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        <Box sx={{ display: 'inline-block', width: 28, height: 28, borderRadius: '50%', bgcolor: step >= 2 ? '#666' : '#e0e0e0', color: step >= 2 ? 'white' : '#999', textAlign: 'center', lineHeight: '28px', mr: 1, fontSize: 14 }}>
                          2
                        </Box>
                        Who asks questions?
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="textSecondary" sx={{ display: step > 2 ? 'none' : 'block' }}>
                      At least one team is required.
                    </Typography>
                  </Box>
                  {step > 2 && (
                    <Button variant="text" size="small" sx={{ ml: 2 }}>
                      Complete
                    </Button>
                  )}
                </Box>

                {openSteps.has(2) && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', pt: '16px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Question teams
                        </Typography>
                      </Box>
                      <Select
                        multiple
                        displayEmpty
                        fullWidth
                        size="small"
                        value={questionTeamRoles}
                        onChange={(e) => setQuestionTeamRoles(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                        renderValue={(selected) => {
                          const selectedArray = (selected as string[]).filter((v) => v);
                          if (selectedArray.length === 0) {
                            return <Typography variant="body2" sx={{ color: '#999' }}>Select roles</Typography>;
                          }
                          const roleNames: Record<string, string> = {
                            'bidder-team-a': 'Bidder team A',
                            'bidder-team-b': 'Bidder team B',
                            'bidder-team-c': 'Bidder team C',
                            'bidder-team-d': 'Bidder team D'
                          };
                          return (
                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                              {selectedArray.map((value) => {
                                if (!value || !roleNames[value]) return null;
                                return (
                                  <HaloChip
                                    key={value}
                                    label={roleNames[value]}
                                    onDelete={(e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      setQuestionTeamRoles(selectedArray.filter((v) => v !== value));
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onMouseUp={(e) => e.stopPropagation()}
                                  />
                                );
                              })}
                            </Box>
                          );
                        }}
                        sx={{
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                          '& .MuiOutlinedInput-notchedOutline': {
                            border: 'none'
                          }
                        }}
                      >
                        <ListSubheader>Roles</ListSubheader>
                        <MenuItem value="bidder-team-a">
                          <Checkbox checked={questionTeamRoles.includes('bidder-team-a')} />
                          <Typography sx={{ ml: 1 }}>Bidder team A</Typography>
                        </MenuItem>
                        <MenuItem value="bidder-team-b">
                          <Checkbox checked={questionTeamRoles.includes('bidder-team-b')} />
                          <Typography sx={{ ml: 1 }}>Bidder team B</Typography>
                        </MenuItem>
                        <MenuItem value="bidder-team-c">
                          <Checkbox checked={questionTeamRoles.includes('bidder-team-c')} />
                          <Typography sx={{ ml: 1 }}>Bidder team C</Typography>
                        </MenuItem>
                        <MenuItem value="bidder-team-d">
                          <Checkbox checked={questionTeamRoles.includes('bidder-team-d')} />
                          <Typography sx={{ ml: 1 }}>Bidder team D</Typography>
                        </MenuItem>
                      </Select>
                    </Box>

                    <Box sx={{ mb: 0, display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Team members
                        </Typography>
                      </Box>
                      <Select
                        multiple
                        displayEmpty
                        fullWidth
                        size="small"
                        value={questionTeams}
                        onChange={(e) => setQuestionTeams(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                        renderValue={(selected) => {
                          const selectedArray = selected as string[];
                          if (selectedArray.length === 0) {
                            return <Typography variant="body2" sx={{ color: '#999' }}>Select team members</Typography>;
                          }
                          return <Typography variant="body2">{selectedArray.length} team members selected</Typography>;
                        }}
                        sx={{
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                          '& .MuiOutlinedInput-notchedOutline': {
                            border: 'none'
                          }
                        }}
                        MenuProps={{
                          PaperProps: {
                            sx: {
                              p: 2,
                              minWidth: 500
                            }
                          },
                          anchorOrigin: {
                            vertical: 'bottom',
                            horizontal: 'left'
                          },
                          transformOrigin: {
                            vertical: 'top',
                            horizontal: 'left'
                          }
                        }}
                      >
                        <Box>
                          {(() => {
                            const filteredMembers = questionTeamRoles.length > 0
                              ? TEAM_MEMBERS.filter(m => questionTeamRoles.includes(m.bidderTeam))
                              : TEAM_MEMBERS;
                            const suggestedMembers = filteredMembers.map(m => m.id);
                            const checkedCount = filteredMembers.filter(m => questionTeams.includes(m.id)).length;
                            return (
                              <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
                                  {checkedCount} of {filteredMembers.length} selected
                                </Typography>
                                {questionTeamRoles.length > 0 && (
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    sx={{ mb: 2 }}
                                    onClick={() => setQuestionTeams(suggestedMembers)}
                                  >
                                    Select all from roles
                                  </Button>
                                )}
                              </Box>
                            );
                          })()}

                          <TextField
                            placeholder="Search by name, email, or role"
                            size="small"
                            value={teamMemberSearch}
                            onChange={(e) => setTeamMemberSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            fullWidth
                            sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '4px' } }}
                          />

                          <Box sx={{ border: '1px solid #e0e0e0', borderRadius: 1, overflow: 'hidden', maxHeight: 300, overflowY: 'auto' }}>
                            {(() => {
                              const filteredByRole = questionTeamRoles.length > 0 ? TEAM_MEMBERS.filter(m => m.bidderTeam && questionTeamRoles.includes(m.bidderTeam)) : TEAM_MEMBERS;
                              const filteredBySearch = filteredByRole.filter((member) => {
                                const searchLower = teamMemberSearch.toLowerCase();
                                return member.name.toLowerCase().includes(searchLower) || member.email.toLowerCase().includes(searchLower) || member.role.toLowerCase().includes(searchLower);
                              });
                              const visibleIds = filteredBySearch.map(m => m.id);
                              return <>
                                <Box sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr 1fr', bgcolor: '#f5f5f5', py: 1, px: 2, gap: 2, fontSize: 12, fontWeight: 600, color: '#666666', position: 'sticky', top: 0, zIndex: 1, alignItems: 'center' }}>
                                  <Checkbox checked={visibleIds.length > 0 && visibleIds.every(id => questionTeams.includes(id))} indeterminate={visibleIds.some(id => questionTeams.includes(id)) && !visibleIds.every(id => questionTeams.includes(id))} onChange={(e) => { e.stopPropagation(); if (e.target.checked) { const newSelection = [...new Set([...questionTeams, ...visibleIds])]; setQuestionTeams(newSelection); } else { const newSelection = questionTeams.filter(id => !visibleIds.includes(id)); setQuestionTeams(newSelection); } }} sx={{ p: 0.5 }} />
                                  <Box>NAME</Box>
                                  <Box sx={{ textAlign: 'left' }}>EMAIL</Box>
                                  <Box sx={{ textAlign: 'left' }}>ROLE</Box>
                                </Box>
                                {filteredBySearch.map((member) => (
                                  <Box key={member.id} sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr 1fr', borderTop: '1px solid #f0f0f0', py: 1, px: 2, gap: 2, alignItems: 'center', fontSize: 14, cursor: 'pointer', '&:hover': { bgcolor: '#f5f5f5' } }} onClick={() => { const newSelection = questionTeams.includes(member.id) ? questionTeams.filter((id) => id !== member.id) : [...questionTeams, member.id]; setQuestionTeams(newSelection); }}>
                                    <Checkbox checked={questionTeams.includes(member.id)} onChange={(e) => { e.stopPropagation(); if (e.target.checked) { setQuestionTeams([...questionTeams, member.id]); } else { setQuestionTeams(questionTeams.filter((id) => id !== member.id)); } }} sx={{ p: 0.5 }} />
                                    <Box sx={{ fontWeight: 600, textAlign: 'left' }}>{member.name}</Box>
                                    <Box sx={{ color: '#666666', textAlign: 'left' }}>{member.email}</Box>
                                    <Box sx={{ color: '#666666', textAlign: 'left' }}>{member.role}</Box>
                                  </Box>
                                ))}
                              </>;
                            })()}
                          </Box>
                        </Box>
                      </Select>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, mt: 1, pt: 1, alignSelf: 'flex-end' }}>
                      <Button variant="text" onClick={() => setStep(1)}>
                        Back
                      </Button>
                      <Button variant="contained" onClick={handleContinue} disabled={questionTeams.length === 0}>
                        Continue
                      </Button>
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Step 3: Categories */}
            <Card sx={{ mb: 2, opacity: step < 3 ? 0.5 : 1, border: '1px solid #e0e0e0', borderRadius: '8px' }}>
              <CardContent sx={{ p: 2, pb: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', cursor: step > 3 ? 'pointer' : 'default', '&:hover': step > 3 ? { opacity: 0.8 } : {} }} onClick={() => step > 3 && toggleStep(3)}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                      <Box sx={{ display: 'inline-block', width: 28, height: 28, borderRadius: '50%', bgcolor: step >= 3 ? '#666' : '#e0e0e0', color: step >= 3 ? 'white' : '#999', textAlign: 'center', lineHeight: '28px', mr: 1, fontSize: 14 }}>
                        3
                      </Box>
                      Question categories
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ display: step > 3 ? 'none' : 'block' }}>
                      Review, add, or delete question categories.
                    </Typography>
                  </Box>
                  {step > 3 && (
                    <Button variant="text" size="small" sx={{ ml: 2 }}>
                      Complete
                    </Button>
                  )}
                </Box>

                {openSteps.has(3) && (
                  <Box sx={{ mt: 0.5, pt: 0.5 }}>
                    <Paper sx={{ p: 2, mb: 2 }}>
                      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                        {categories.map(cat => (
                          <HaloChip
                            key={cat}
                            label={cat}
                            onDelete={() => handleRemoveCategory(cat)}
                          />
                        ))}
                        <IconButton
                          size="small"
                          onClick={() => setShowAddCategory(true)}
                          sx={{ ml: 1 }}
                          title="Add category"
                        >
                          <FontAwesomeIcon icon={faCirclePlus} style={{ fontSize: '18px' }} />
                        </IconButton>
                      </Stack>
                      {showAddCategory && (
                        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #e0e0e0' }}>
                          <TextField
                            size="small"
                            placeholder="Add category"
                            value={newCategory}
                            onChange={e => setNewCategory(e.target.value)}
                            onKeyPress={e => {
                              if (e.key === 'Enter') {
                                handleAddCategory();
                                setShowAddCategory(false);
                              }
                            }}
                            onBlur={() => {
                              if (!newCategory) setShowAddCategory(false);
                            }}
                            autoFocus
                            sx={{ width: '50%' }}
                            slotProps={{
                              input: {
                                endAdornment: newCategory && (
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      handleAddCategory();
                                      setShowAddCategory(false);
                                    }}
                                    title="Add category"
                                    sx={{ mr: -1 }}
                                  >
                                    <FontAwesomeIcon icon={faCheck} style={{ fontSize: '14px' }} />
                                  </IconButton>
                                ),
                              },
                            }}
                          />
                        </Box>
                      )}
                    </Paper>
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                      <Button variant="text" onClick={() => setStep(2)}>
                        Back
                      </Button>
                      <Button variant="contained" onClick={handleContinue} disabled={categories.length === 0}>
                        Continue
                      </Button>
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Step 4: Question limits */}
            <Card sx={{ mb: 2, opacity: step < 4 ? 0.5 : 1, border: '1px solid #e0e0e0', borderRadius: '8px' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', cursor: step > 4 ? 'pointer' : 'default', '&:hover': step > 4 ? { opacity: 0.8 } : {} }} onClick={() => step > 4 && toggleStep(4)}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                      <Box sx={{ display: 'inline-block', width: 28, height: 28, borderRadius: '50%', bgcolor: step >= 4 ? '#666' : '#e0e0e0', color: step >= 4 ? 'white' : '#999', textAlign: 'center', lineHeight: '28px', mr: 1, fontSize: 14 }}>
                        4
                      </Box>
                      Question limits
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ pb: 1 }}>
                      Set question limits for bidder teams.
                    </Typography>
                  </Box>
                </Box>

                {openSteps.has(4) && (
                  <Box sx={{ mt: 0.5, pt: 0.5 }}>
                    {questionTeams.length > 1 && (
                      <Tabs value={limitsTab} onChange={(e, val) => setLimitsTab(val)} sx={{ mb: 2, borderBottom: '1px solid #e0e0e0' }}>
                        <Tab label="Limits for all teams" />
                        <Tab label="Limits by team" />
                      </Tabs>
                    )}

                    {limitsTab === 0 && (
                      <Stack spacing={2} sx={{ mb: 3 }}>
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
                          <Box>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                              Total questions allowed
                            </Typography>
                            <TextField
                              fullWidth
                              type="number"
                              value={totalLimit}
                              onChange={e => setTotalLimit(Number(e.target.value))}
                              variant="outlined"
                              size="small"
                            />
                          </Box>
                          <Box>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                              High priority questions
                            </Typography>
                            <TextField
                              fullWidth
                              type="number"
                              value={priorityLimit}
                              onChange={e => setPriorityLimit(Number(e.target.value))}
                              variant="outlined"
                              size="small"
                              error={priorityLimit > totalLimit}
                              helperText={
                                priorityLimit > totalLimit
                                  ? 'Cannot exceed total'
                                  : ''
                              }
                            />
                          </Box>
                          <Box>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                              Questions with no priority
                            </Typography>
                            <TextField
                              fullWidth
                              type="number"
                              value={Math.max(0, totalLimit - priorityLimit)}
                              disabled
                              variant="outlined"
                              size="small"
                            />
                          </Box>
                        </Box>
                        {priorityLimit > totalLimit && (
                          <Typography variant="caption" color="error">
                            High priority questions cannot exceed total questions
                          </Typography>
                        )}
                      </Stack>
                    )}

                    {limitsTab === 1 && (() => {
                      const teamsInSelection = Array.from(new Set(
                        TEAM_MEMBERS.filter(m => questionTeams.includes(m.id))
                          .map(m => m.bidderTeam)
                          .filter(Boolean) as string[]
                      )).sort();

                      return (
                        <Box sx={{ mb: 3 }}>
                          {/* Table header */}
                          <Box sx={{ display: 'grid', gridTemplateColumns: '200px repeat(3, 1fr)', gap: 2, mb: 2, pb: 2, borderBottom: '1px solid #e0e0e0' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>
                              Bidder team
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>
                              Total questions allowed
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>
                              High priority questions
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>
                              Questions with no priority
                            </Typography>
                          </Box>

                          {/* Table rows */}
                          {teamsInSelection.map(team => {
                            const limits = teamLimits[team] || { total: 500, priority: 50 };
                            return (
                              <Box key={team} sx={{ display: 'grid', gridTemplateColumns: '200px repeat(3, 1fr)', gap: 2, mb: 2, alignItems: 'flex-start' }}>
                                <Typography variant="body2" sx={{ py: 1 }}>
                                  {team}
                                </Typography>
                                <TextField
                                  fullWidth
                                  type="number"
                                  value={limits.total}
                                  onChange={e => {
                                    setTeamLimits({
                                      ...teamLimits,
                                      [team]: { ...limits, total: Number(e.target.value) }
                                    });
                                  }}
                                  variant="outlined"
                                  size="small"
                                />
                                <TextField
                                  fullWidth
                                  type="number"
                                  value={limits.priority}
                                  onChange={e => {
                                    setTeamLimits({
                                      ...teamLimits,
                                      [team]: { ...limits, priority: Number(e.target.value) }
                                    });
                                  }}
                                  variant="outlined"
                                  size="small"
                                  error={limits.priority > limits.total}
                                  helperText={limits.priority > limits.total ? 'Cannot exceed total' : ''}
                                />
                                <TextField
                                  fullWidth
                                  type="number"
                                  value={Math.max(0, limits.total - limits.priority)}
                                  disabled
                                  variant="outlined"
                                  size="small"
                                />
                              </Box>
                            );
                          })}
                        </Box>
                      );
                    })()}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                      <Button variant="text" onClick={() => setStep(3)}>
                        Back
                      </Button>
                      <Button variant="contained" onClick={handleCompleteSetup} disabled={!isStepValid()}>
                        Review Setup
                      </Button>
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
              </>
            )}
          </Box>
        </Box>
      </DatasitePrototypeShell>
    );
  }

  return (
    <DatasitePrototypeShell
      productMode="diligence"
      topBarTitle="Q&A"
      breadcrumbs={['Projects', 'Project Orion', 'Q&A']}
    >
      <Box sx={{ p: 4 }}>
        <QuestionList />
      </Box>
    </DatasitePrototypeShell>
  );
}
