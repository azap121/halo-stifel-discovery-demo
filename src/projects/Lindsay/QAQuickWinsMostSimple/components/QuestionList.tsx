import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Stack,
  Paper,
  IconButton,
  Badge,
} from '@mui/material';
import {
  faPlus,
  faSearch,
  faEllipsisVertical,
  faFlag,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

interface Question {
  id: string;
  asker: string;
  subject: string;
  type: 'doc-request' | 'clarification' | 'general' | 'access-request';
  status: 'new' | 'answered' | 'pending';
  dateAsked: string;
  flagged?: boolean;
}

export default function QuestionList() {
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      asker: 'Jane Cooper',
      subject: 'Please provide the latest cap table with current ownership percentages',
      type: 'doc-request',
      status: 'new',
      dateAsked: '2026-05-04',
    },
    {
      id: '2',
      asker: 'Robert Brown',
      subject: 'Clarify the treatment of contingent liabilities in the financial statements',
      type: 'clarification',
      status: 'pending',
      dateAsked: '2026-05-03',
    },
    {
      id: '3',
      asker: 'Maria Garcia',
      subject: 'Can you explain the spike in headcount during Q2 2025?',
      type: 'general',
      status: 'answered',
      dateAsked: '2026-05-02',
    },
    {
      id: '4',
      asker: 'David Kim',
      subject: 'Request access to the pricing analysis workstream',
      type: 'access-request',
      status: 'new',
      dateAsked: '2026-05-01',
      flagged: true,
    },
  ]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'doc-request':
        return { bg: '#f4e8e0', text: '#b34814', label: 'Document Request' };
      case 'clarification':
        return { bg: '#e8f0e0', text: '#3d5725', label: 'Clarification' };
      case 'access-request':
        return { bg: '#e8ecf5', text: '#2f3f7f', label: 'Access Request' };
      default:
        return { bg: '#f5f5f5', text: '#6a6a69', label: 'General' };
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'answered':
        return '#3d5725';
      case 'pending':
        return '#b34814';
      default:
        return '#4e4e4d';
    }
  };

  const toggleFlag = (id: string) => {
    setQuestions(questions.map(q =>
      q.id === id ? { ...q, flagged: !q.flagged } : q
    ));
  };

  return <Box />;

}
