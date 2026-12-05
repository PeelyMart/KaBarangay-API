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
import { equipmentRequestsApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'
import StatusChip from '../components/StatusChip'

const STATUSES = ['requesting', 'borrowing', 'returned', 'rejected']

export default function EquipmentRequestDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { token, staff } = useAuth()

  const passed = location.state?.request
  const [request, setRequest] = useState(passed ?? null)
  const [status, setStatus] = useState(passed?.status ?? 'requesting')
  const [rejectionReason, setRejectionReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const [confirmStatusOpen, setConfirmStatusOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  if (!request) {
    return (
      <PageLayout>
        <Alert severity="warning">Open this page from the equipment requests list.</Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/equipment-requests')}>
          Back to equipment requests
        </Button>
      </PageLayout>
    )
  }

  const citizen = request.requestBy
  const statusChanged = status !== request.status
  const needsReason = status === 'rejected'

  const formatStatusTime = (iso) => (iso ? new Date(iso).toLocaleString() : '')

  const handleStatusSubmit = async () => {
    setConfirmStatusOpen(false)
    setSaving(true)
    setError('')
    try {
      const updates = { status, processedBy: staff._id ?? staff.id }
      if (needsReason) {
        if (!rejectionReason.trim()) {
          setError('Rejection reason is required when rejecting')
          setSaving(false)
          return
        }
        updates.rejectionReason = rejectionReason
      }
      const res = await equipmentRequestsApi.update(id, updates, token)
      setRequest(res.data)
      setToast('Equipment request updated')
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
      await equipmentRequestsApi.remove(id, token)
      navigate('/equipment-requests')
    } catch (err) {
      setError(err.message)
    }
  }

  const processor = request.processedBy

  return (
    <PageLayout>
      <Button sx={{ mb: 2 }} onClick={() => navigate('/equipment-requests')}>
        ← Back to equipment requests
      </Button>

      <Card>
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Typography variant="h5">{request.nameOfEquipment}</Typography>
            <StatusChip status={request.status} />
          </Stack>
          <Typography variant="caption" color="text.secondary">
            UUID {request.uuid} · filed {formatStatusTime(request.createdAt)}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle2" color="text.secondary">
            Requested by
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {citizen
              ? `${citizen.firstName} ${citizen.lastName}${citizen.email ? ` (${citizen.email})` : ''}`
              : 'Unknown citizen'}
          </Typography>

          <Stack direction="row" spacing={4} sx={{ mb: 2 }}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Quantity
              </Typography>
              <Typography variant="body1">{request.quantity ?? '—'}</Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Booking
              </Typography>
              <Typography variant="body1">
                {request.bookingDate} at {request.bookingTime}
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Contact number
              </Typography>
              <Typography variant="body1">{request.contactNumber ?? '—'}</Typography>
            </Box>
          </Stack>

          <Typography variant="subtitle2" color="text.secondary">
            Purpose
          </Typography>
          <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
            {request.purpose}
          </Typography>

          <Typography variant="subtitle2" color="text.secondary">
            Processor (last status change)
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {processor
              ? `${processor.firstName ?? ''} ${processor.lastName ?? ''}${
                  processor.position ? ` — ${processor.position}` : ''
                }`
              : 'Unclaimed'}
          </Typography>

          {request.returnedDate && (
            <>
              <Typography variant="subtitle2" color="text.secondary">
                Returned on
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                {formatStatusTime(request.returnedDate)} (set automatically)
              </Typography>
            </>
          )}

          {request.rejectionReason && (
            <>
              <Typography variant="subtitle2" color="text.secondary">
                Rejection reason
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                {request.rejectionReason}
              </Typography>
            </>
          )}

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

          {needsReason && (
            <TextField
              label="Rejection reason"
              name="rejectionReason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              multiline
              rows={2}
              fullWidth
              sx={{ mt: 2 }}
              helperText="Required when rejecting — shown to the citizen in their notification/email"
            />
          )}

          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Submitting a status change records you ({staff?.firstName} {staff?.lastName}) as
            the processor. Setting “returned” also records the return date automatically.
          </Typography>
        </CardContent>
      </Card>

      <Box sx={{ mt: 4, textAlign: 'right' }}>
        <Button size="small" color="error" onClick={() => setConfirmDeleteOpen(true)}>
          Delete request
        </Button>
      </Box>

      <Dialog open={confirmStatusOpen} onClose={() => setConfirmStatusOpen(false)}>
        <DialogTitle>Change status?</DialogTitle>
        <DialogContent>
          <Typography>
            Set this request from “{request.status}” to “{status}”? You will be
            recorded as the processor.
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
        <DialogTitle>Delete this request?</DialogTitle>
        <DialogContent>
          <Typography>
            This permanently removes the equipment request record. Deletion cannot
            be undone.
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
