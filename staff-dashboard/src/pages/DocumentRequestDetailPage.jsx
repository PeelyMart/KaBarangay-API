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
import { documentRequestsApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'
import StatusChip from '../components/StatusChip'

const STATUSES = ['for validation', 'open', 'processing', 'closed']

function ReceiptImage({ src }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <Alert severity="warning">
        Receipt image unavailable{src ? ` (${src})` : ' — no receipt path stored'}.
      </Alert>
    )
  }

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        overflow: 'hidden',
        bgcolor: 'background.paper',
      }}
    >
      <Box
        component="img"
        src={src}
        alt="Payment receipt"
        onError={() => setFailed(true)}
        sx={{
          display: 'block',
          width: '100%',
          maxHeight: 480,
          objectFit: 'contain',
          bgcolor: 'grey.100',
        }}
      />
      <Typography variant="caption" color="text.secondary" sx={{ p: 1, display: 'block' }}>
        {src}
      </Typography>
    </Box>
  )
}

export default function DocumentRequestDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { token, staff } = useAuth()

  const passed = location.state?.request
  const [request, setRequest] = useState(passed ?? null)
  const [status, setStatus] = useState(passed?.status ?? 'for validation')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const [confirmStatusOpen, setConfirmStatusOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  if (!request) {
    return (
      <PageLayout>
        <Alert severity="warning">Open this page from the document requests list.</Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/document-requests')}>
          Back to document requests
        </Button>
      </PageLayout>
    )
  }

  const citizen = request.requestBy
  const statusChanged = status !== request.status
  const processor = request.processedBy

  const handleStatusSubmit = async () => {
    setConfirmStatusOpen(false)
    setSaving(true)
    setError('')
    try {
      const updates = { status, processedBy: staff._id ?? staff.id }
      const res = await documentRequestsApi.update(id, updates, token)
      setRequest(res.data)
      setToast('Document request updated')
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
      await documentRequestsApi.remove(id, token)
      navigate('/document-requests')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <PageLayout>
      <Button sx={{ mb: 2 }} onClick={() => navigate('/document-requests')}>
        ← Back to document requests
      </Button>

      <Stack direction="row" spacing={3} alignItems="flex-start" flexWrap="wrap">
        <Card sx={{ flexGrow: 1, minWidth: 320, flexBasis: 380 }}>
          <CardContent>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="h5">{request.docType}</Typography>
              <StatusChip status={request.status} />
            </Stack>
            <Typography variant="caption" color="text.secondary">
              UUID {request.uuid} · filed {new Date(request.createdAt).toLocaleString()}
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

            <Typography variant="subtitle2" color="text.secondary">
              Receipt number
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {request.receiptNumber}
            </Typography>

            <Typography variant="subtitle2" color="text.secondary">
              Send document to
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {request.sendTo}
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

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 1, display: 'block' }}
            >
              Submitting a status change records you ({staff?.firstName} {staff?.lastName})
              as the processor.
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ flexGrow: 2, minWidth: 320, flexBasis: 520 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Receipt image
            </Typography>
            <ReceiptImage src={request.receipt} />
          </CardContent>
        </Card>
      </Stack>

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
            This permanently removes the document request record. Deletion cannot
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
