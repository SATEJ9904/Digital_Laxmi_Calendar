import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorCard from '../../components/common/ErrorCard';
import calendarApi from '../../api/calendarApi';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';

const STATUS_COLOR = { draft: 'default', published: 'success', archived: 'warning' };

export default function CalendarYearListPage() {
  const navigate = useNavigate();
  const [years, setYears] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    calendarApi
      .listCalendarYears()
      .then(({ data }) => {
        if (active) setYears(data.data.calendarYears);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Could not load calendar years.'));
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell>
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" color="primary.dark">
            Calendar Management
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/calendar/new')}>
            Create New Calendar Year
          </Button>
        </Box>

        <ErrorCard message={error} />

        {years === null && <LoadingSpinner />}

        {years !== null && years.length === 0 && (
          <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
            <Typography color="text.secondary">No calendar years yet. Create one to get started.</Typography>
          </Paper>
        )}

        {years !== null && years.length > 0 && (
          <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Year</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Pages</TableCell>
                  <TableCell>Ad Links Page</TableCell>
                  <TableCell>Published</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {years.map((y) => (
                  <TableRow
                    key={y._id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/calendar/${y._id}/studio`)}
                  >
                    <TableCell>{y.year}</TableCell>
                    <TableCell>
                      <Chip size="small" label={y.status} color={STATUS_COLOR[y.status]} />
                    </TableCell>
                    <TableCell>{y.pageCount ?? '—'}</TableCell>
                    <TableCell>{y.hasAdLinksPage ? 'Yes' : 'No'}</TableCell>
                    <TableCell>{y.publishedAt ? new Date(y.publishedAt).toLocaleDateString() : '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>
    </AppShell>
  );
}
