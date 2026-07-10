import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import AppShell from '../components/layout/AppShell';
import ErrorCard from '../components/common/ErrorCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import subscriptionApi from '../api/subscriptionApi';
import { getApiErrorMessage } from '../utils/getApiErrorMessage';

const SUBSCRIPTION_STATUS_COLOR = {
  active: 'success',
  authenticated: 'info',
  created: 'info',
  pending: 'warning',
  halted: 'error',
  cancelled: 'default',
  completed: 'default',
  expired: 'default',
};

const TRANSACTION_STATUS_COLOR = {
  captured: 'success',
  failed: 'error',
  refunded: 'warning',
};

function formatCurrency(amount) {
  return `₹${Number(amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
}

function StatCard({ label, value, accent }) {
  return (
    <Card elevation={3} sx={{ borderRadius: 3, borderTop: '4px solid', borderColor: accent || 'secondary.main', height: '100%' }}>
      <CardContent>
        <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: 0.5, textTransform: 'uppercase' }}>
          {label}
        </Typography>
        <Typography variant="h5" sx={{ mt: 0.5, fontWeight: 700 }} color="primary.dark">
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

function PagerFooter({ page, hasMore, onPrev, onNext, loading }) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={1} sx={{ px: 2, py: 1.5 }}>
      <Typography variant="body2" color="text.secondary">
        Page {page}
      </Typography>
      <IconButton size="small" onClick={onPrev} disabled={page <= 1 || loading}>
        <ChevronLeftIcon fontSize="small" />
      </IconButton>
      <IconButton size="small" onClick={onNext} disabled={!hasMore || loading}>
        <ChevronRightIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
}

export default function ManageSubscriptionsPage() {
  const [pricing, setPricing] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [subscriptions, setSubscriptions] = useState([]);
  const [subsPage, setSubsPage] = useState(1);
  const [subsHasMore, setSubsHasMore] = useState(false);
  const [subsLoading, setSubsLoading] = useState(false);

  const [transactions, setTransactions] = useState([]);
  const [txPage, setTxPage] = useState(1);
  const [txHasMore, setTxHasMore] = useState(false);
  const [txLoading, setTxLoading] = useState(false);

  const LIMIT = 10;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [pricingRes, statsRes] = await Promise.all([subscriptionApi.getPricing(), subscriptionApi.getStats()]);
        if (!active) return;
        setPricing(pricingRes.data.data.pricing);
        setStats(statsRes.data.data.stats);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setSubsLoading(true);
    subscriptionApi
      .listSubscriptions({ page: subsPage, limit: LIMIT })
      .then((res) => {
        if (!active) return;
        const { items, total } = res.data.data;
        setSubscriptions(items);
        setSubsHasMore(subsPage * LIMIT < total);
      })
      .catch((err) => active && setError(getApiErrorMessage(err)))
      .finally(() => active && setSubsLoading(false));
    return () => {
      active = false;
    };
  }, [subsPage]);

  useEffect(() => {
    let active = true;
    setTxLoading(true);
    subscriptionApi
      .listTransactions({ page: txPage, limit: LIMIT })
      .then((res) => {
        if (!active) return;
        const { items, total } = res.data.data;
        setTransactions(items);
        setTxHasMore(txPage * LIMIT < total);
      })
      .catch((err) => active && setError(getApiErrorMessage(err)))
      .finally(() => active && setTxLoading(false));
    return () => {
      active = false;
    };
  }, [txPage]);

  if (loading) {
    return (
      <AppShell>
        <LoadingSpinner />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
        <Typography variant="h5" color="primary.dark" gutterBottom>
          Manage Subscriptions
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          The annual ₹{pricing?.basePrice} plan, who's on it, and every transaction against it.
        </Typography>

        <ErrorCard message={error} />

        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid item xs={6} md={2.4}>
            <StatCard label="Active" value={stats?.activeCount ?? 0} accent="success.main" />
          </Grid>
          <Grid item xs={6} md={2.4}>
            <StatCard label="Cancelled" value={stats?.cancelledCount ?? 0} />
          </Grid>
          <Grid item xs={6} md={2.4}>
            <StatCard label="Halted" value={stats?.haltedCount ?? 0} accent="error.main" />
          </Grid>
          <Grid item xs={6} md={2.4}>
            <StatCard label="Total Subscribers" value={stats?.totalSubscriptions ?? 0} />
          </Grid>
          <Grid item xs={12} md={2.4}>
            <StatCard label="Revenue Collected" value={formatCurrency(stats?.totalRevenue)} accent="secondary.main" />
          </Grid>
        </Grid>

        <Card elevation={3} sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent>
            <Typography variant="h6" color="primary.dark" gutterBottom>
              Annual Plan
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6} md={3}>
                <Typography variant="caption" color="text.secondary">Base Price</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700 }}>{formatCurrency(pricing?.basePrice)}</Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography variant="caption" color="text.secondary">GST ({(pricing?.gstRate * 100).toFixed(0)}%)</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700 }}>{formatCurrency(pricing?.gstAmount)}</Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography variant="caption" color="text.secondary">Razorpay Fee (passed to customer)</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700 }}>{formatCurrency(pricing?.razorpayFeeAmount)}</Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography variant="caption" color="text.secondary">Customer Pays</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700 }} color="primary.dark">{formatCurrency(pricing?.totalAmount)}</Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card elevation={3} sx={{ borderRadius: 3, mb: 3 }}>
          <Box sx={{ px: 3, pt: 2.5, pb: 1 }}>
            <Typography variant="h6" color="primary.dark">Subscriptions</Typography>
          </Box>
          <Divider />
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Customer</TableCell>
                  <TableCell>Mobile</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Paid Cycles</TableCell>
                  <TableCell>Next Charge</TableCell>
                  <TableCell>Started</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {subscriptions.length === 0 && !subsLoading && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No subscriptions yet.
                    </TableCell>
                  </TableRow>
                )}
                {subscriptions.map((sub) => (
                  <TableRow key={sub._id} hover>
                    <TableCell>{sub.customerId?.fullName || '—'}</TableCell>
                    <TableCell>{sub.customerId?.mobile || '—'}</TableCell>
                    <TableCell>
                      <Chip size="small" label={sub.status} color={SUBSCRIPTION_STATUS_COLOR[sub.status] || 'default'} />
                    </TableCell>
                    <TableCell align="right">{sub.paidCount}</TableCell>
                    <TableCell>{formatDate(sub.chargeAt)}</TableCell>
                    <TableCell>{formatDate(sub.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Divider />
          <PagerFooter
            page={subsPage}
            hasMore={subsHasMore}
            loading={subsLoading}
            onPrev={() => setSubsPage((p) => Math.max(1, p - 1))}
            onNext={() => setSubsPage((p) => p + 1)}
          />
        </Card>

        <Card elevation={3} sx={{ borderRadius: 3 }}>
          <Box sx={{ px: 3, pt: 2.5, pb: 1 }}>
            <Typography variant="h6" color="primary.dark">Transactions</Typography>
          </Box>
          <Divider />
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Customer</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="right">GST</TableCell>
                  <TableCell align="right">Razorpay Fee</TableCell>
                  <TableCell>Method</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.length === 0 && !txLoading && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No transactions yet.
                    </TableCell>
                  </TableRow>
                )}
                {transactions.map((tx) => (
                  <TableRow key={tx._id} hover>
                    <TableCell>{tx.customerId?.fullName || '—'}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{formatCurrency(tx.totalAmount)}</TableCell>
                    <TableCell align="right">{formatCurrency(tx.gstAmount)}</TableCell>
                    <TableCell align="right">{formatCurrency(tx.razorpayFeeAmount)}</TableCell>
                    <TableCell sx={{ textTransform: 'uppercase' }}>{tx.method}</TableCell>
                    <TableCell>
                      <Chip size="small" label={tx.status} color={TRANSACTION_STATUS_COLOR[tx.status] || 'default'} />
                    </TableCell>
                    <TableCell>{formatDate(tx.capturedAt || tx.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Divider />
          <PagerFooter
            page={txPage}
            hasMore={txHasMore}
            loading={txLoading}
            onPrev={() => setTxPage((p) => Math.max(1, p - 1))}
            onNext={() => setTxPage((p) => p + 1)}
          />
        </Card>
      </Container>
    </AppShell>
  );
}
