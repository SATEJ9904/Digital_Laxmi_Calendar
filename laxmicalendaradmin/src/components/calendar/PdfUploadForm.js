import React, { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import ErrorCard from '../common/ErrorCard';
import SubmitButton from '../common/SubmitButton';
import calendarApi from '../../api/calendarApi';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';

export default function PdfUploadForm({ yearId, onUploaded }) {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setProgress(0);
    try {
      const { data } = await calendarApi.uploadPdf(yearId, file, (evt) => {
        if (evt.total) setProgress(Math.round((evt.loaded / evt.total) * 100));
      });
      onUploaded(data.data.monthPages);
    } catch (err) {
      const details = err?.response?.data?.error?.details;
      const message = details?.pageCount
        ? `Expected 12 or 13 pages, but this PDF has ${details.pageCount}. Please check the file and try again.`
        : getApiErrorMessage(err, 'Upload failed. Please try again.');
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box>
      <Box
        onClick={() => inputRef.current?.click()}
        sx={{
          border: '2px dashed',
          borderColor: 'divider',
          borderRadius: 2,
          p: 4,
          textAlign: 'center',
          cursor: 'pointer',
          '&:hover': { borderColor: 'secondary.main' },
        }}
      >
        <UploadFileIcon color="secondary" sx={{ fontSize: 40 }} />
        <Typography variant="body1" sx={{ mt: 1 }}>
          {file ? file.name : 'Click to select the calendar PDF (12 or 13 pages)'}
        </Typography>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          hidden
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
      </Box>

      {uploading && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress variant="determinate" value={progress} sx={{ height: 6, borderRadius: 3 }} />
          <Typography variant="caption" color="text.secondary">
            Uploading and processing... {progress}%
          </Typography>
        </Box>
      )}

      <ErrorCard message={error} />

      <SubmitButton loading={uploading} disabled={!file} onClick={handleUpload} sx={{ mt: 2 }}>
        Upload PDF
      </SubmitButton>
    </Box>
  );
}
