import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import TextInputField from '../../components/common/TextInputField';
import SubmitButton from '../../components/common/SubmitButton';
import ErrorCard from '../../components/common/ErrorCard';
import PdfUploadForm from '../../components/calendar/PdfUploadForm';
import calendarApi from '../../api/calendarApi';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';

const yearSchema = yup.object({
  year: yup
    .number()
    .typeError('Enter a valid year.')
    .integer()
    .min(2000, 'Year must be 2000 or later.')
    .max(2100, 'Year must be 2100 or earlier.')
    .required('Year is required.'),
});

export default function CreateCalendarYearPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [calendarYear, setCalendarYear] = useState(null);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(yearSchema), defaultValues: { year: new Date().getFullYear() + 1 } });

  const onCreateYear = async ({ year }) => {
    setServerError('');
    try {
      const { data } = await calendarApi.createCalendarYear(year);
      setCalendarYear(data.data.calendarYear);
      setStep(1);
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Could not create calendar year.'));
    }
  };

  return (
    <AppShell>
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Paper sx={{ p: 4, borderRadius: 3, borderTop: '4px solid', borderColor: 'secondary.main' }}>
          <Stepper activeStep={step} sx={{ mb: 3 }}>
            <Step>
              <StepLabel>Create Year</StepLabel>
            </Step>
            <Step>
              <StepLabel>Upload PDF</StepLabel>
            </Step>
          </Stepper>

          {step === 0 && (
            <Box component="form" onSubmit={handleSubmit(onCreateYear)} noValidate>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Which year is this calendar for?
              </Typography>
              <TextInputField
                label="Year"
                type="number"
                error={errors.year}
                registration={register('year')}
                autoFocus
              />
              <ErrorCard message={serverError} />
              <SubmitButton loading={isSubmitting}>Continue</SubmitButton>
            </Box>
          )}

          {step === 1 && calendarYear && (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Upload the final printed calendar PDF for {calendarYear.year}.
              </Typography>
              <PdfUploadForm
                yearId={calendarYear._id}
                onUploaded={() => navigate(`/calendar/${calendarYear._id}/studio`, { replace: true })}
              />
            </Box>
          )}
        </Paper>
      </Container>
    </AppShell>
  );
}
