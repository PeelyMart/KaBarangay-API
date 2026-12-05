import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { complaintsApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'
import StatusChip from '../components/StatusChip'

const STATUSES = ['open', 'processing', 'processed', 'closed']

export default function ComplaintDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { token, staff } = useAuth()

  const passed = location.state?.complaint
  const [complaint, setComplaint] = useState(passed ?? null)
  const [status, setStatus] = useState(passed?.status ?? 'open')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [confirmStatusOpen, setConfirmStatusOpen] = useState(false)

  if (!complaint) {
    return (
      <PageLayout>
        <Alert severity="warning">
          Open this page from the complaints list.
        </Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/complaints')}>
          Back to complaints
        </Button>
      </PageLayout>
    )
  }

  const citizen = complaint.requestBy

  const handleStatusSubmit = async () => {
    setConfirmStatusOpen(false)
    setSaving(true)
    setError('')
    try {
      const updates = { status }
      // claiming: moving an unclaimed complaint into processing attaches the
      // signed-in staff member as processedBy
      if (status === 'processing' && !complaint.processedBy && staff) {
        updates.processedBy = staff._id ?? staff.id
      }
      const res = await complaintsApi.update(id, updates, token)
      setComplaint(res.data)
      setToast('Complaint updated')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setConfirmDeleteOpen(false)
    setError('')
    try {
      await complaintsApi.remove(id, token)
      navigate('/complaints')
    } catch (err) {
      setError(err.message)
    }
  }

  const statusChanged = status !== complaint.status

  return (
    <PageLayout>
      <Button sx={{ mb: 2 }} onClick={() => navigate('/complaints')}>
        ← Back to complaints
      </Button>

      <Card>
        <CardContent>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 1 }}
          >
            <Typography variant="h5">{complaint.complaintType}</Typography>
            <StatusChip status={complaint.status} />
          </Stack>
          <Typography variant="caption" color="text.secondary">
            UUID {complaint.uuid} · filed{' '}
            {new Date(complaint.createdAt).toLocaleString()}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle2" color="text.secondary">
            Filed by
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {citizen
              ? `${citizen.firstName} ${citizen.lastName} (${citizen.email ?? 'no email'})`
              : complaint.email ?? 'Unknown citizen'}
          </Typography>

          <Typography variant="subtitle2" color="text.secondary">
            Description
          </Typography>
          <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
            {complaint.description}
          </Typography>

          <Typography variant="subtitle2" color="text.secondary">
            Processed by
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {complaint.processedBy
              ? `${complaint.processedBy.firstName ?? ''} ${complaint.processedBy.lastName ?? ''}${
                  complaint.processedBy.position ? ` — ${complaint.processedBy.position}` : ''
                }`
              : 'Unclaimed'}
          </Typography>

          <Divider sx={{ my: 2 }} />

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Stack direction="row" spacing={2} alignItems="center">
            <TextField
              select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              sx={{ minWidth: 180 }}
              size="small"
            >
              {STATUSES.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
            <Button
              variant="contained"
              onClick={() => setConfirmStatusOpen(true)}
              disabled={!statusChanged || saving}
            >
              {saving ? 'Saving…' : 'Submit status'}
            </Button>
          </Stack>
          {status === 'processing' && !complaint.processedBy && staff && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Submitting “processing” will record you ({staff.firstName}{' '}
              {staff.lastName}) as the processor.
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Delete kept deliberately low-key: small text button at the bottom */}
      <Box sx={{ mt: 4, textAlign: 'right' }}>
        <Button size="small" color="error" onClick={() => setConfirmDeleteOpen(true)}>
          Delete complaint
        </Button>
      </Box>

      <Dialog open={confirmStatusOpen} onClose={() => setConfirmStatusOpen(false)}>
        <DialogTitle>Change status?</DialogTitle>
        <DialogContent>
          <Typography>
            Set this complaint from “{complaint.status}” to “{status}”?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmStatusOpen(false)}>Cancel</Button>
          <Button onClick={handleStatusSubmit} variant="contained">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
        <DialogTitle>Delete this complaint?</DialogTitle>
        <DialogContent>
          <Typography>
            This permanently removes the complaint record. Prefer setting the
            status to “closed” instead — deletion cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete permanently
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3000}
        onClose={() => setToast('')}
        message={toast}
      />
    </PageLayout>
  )
}
