import React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import { useAuth } from '../hooks/useAuth';

function Field({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">{value || '—'}</Typography>
    </Box>
  );
}

export default function DashboardPlaceholderPage() {
  const { admin } = useAuth();
  const navigate = useNavigate();

  return (
    <AppShell>
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card elevation={3} sx={{ borderRadius: 3, borderTop: '4px solid', borderColor: 'secondary.main' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom color="primary.dark">
                  Admin Profile
                </Typography>
                <Stack spacing={2}>
                  <Field label="Full Name" value={admin?.fullName} />
                  <Field label="Username" value={admin?.username} />
                  <Field label="Email" value={admin?.email} />
                  <Field label="Mobile" value={admin?.mobile} />
                  <Field label="Last Login" value={admin?.lastLogin && new Date(admin.lastLogin).toLocaleString()} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            <Card elevation={3} sx={{ borderRadius: 3, borderTop: '4px solid', borderColor: 'secondary.main', height: '100%' }}>
              <CardActionArea onClick={() => navigate('/calendar')} sx={{ height: '100%', p: 3 }}>
                <CardContent sx={{ p: 0 }}>
                  <CalendarMonthIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h6" gutterBottom color="primary.dark">
                    Calendar Management
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Upload the yearly calendar PDF, map every printed date to a touchable
                    region, and publish new editions without a developer.
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </AppShell>
  );
}
