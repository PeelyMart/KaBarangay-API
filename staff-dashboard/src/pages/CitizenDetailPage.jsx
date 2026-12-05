import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material'
import VerifiedIcon from '@mui/icons-material/Verified'
import { citizensApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'

function IdImage({ src }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <Alert severity="warning">
        Valid ID image unavailable{src ? ` (${src})` : ' — citizen has not uploaded an ID'}.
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
        alt="Citizen valid ID"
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

export default function CitizenDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { token } = useAuth()

  const passed = location.state?.citizen
  const [citizen, setCitizen] = useState(passed ?? null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmUnverifyOpen, setConfirmUnverifyOpen] = useState(false)

  if (!citizen) {
    return (
      <PageLayout>
        <Alert severity="warning">Open this page from the citizens list.</Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/citizens')}>
          Back to citizens
        </Button>
      </PageLayout>
    )
  }

  const handleVerify = async () => {
    setConfirmOpen(false)
    setSaving(true)
    setError('')
    try {
      const res = await citizensApi.update(id, { isVerified: true }, token)
      setCitizen(res.data)
      setToast('Citizen verified — they can now file requests and complaints')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleUnverify = async () => {
    setConfirmUnverifyOpen(false)
    setSaving(true)
    setError('')
    try {
      const res = await citizensApi.update(id, { isVerified: false }, token)
      setCitizen(res.data)
      setToast('Citizen unverified — they can no longer file requests or complaints')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const joined = new Date(citizen.createdAt).toLocaleString()

  return (
    <PageLayout>
      <Button sx={{ mb: 2 }} onClick={() => navigate('/citizens')}>
        ← Back to citizens
      </Button>

      <Stack direction="row" spacing={3} alignItems="flex-start" flexWrap="wrap">
        <Card sx={{ flexGrow: 1, minWidth: 320, flexBasis: 380 }}>
          <CardContent>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="h5">
                {citizen.firstName} {citizen.lastName}
              </Typography>
              <Chip
                icon={citizen.isVerified ? <VerifiedIcon /> : undefined}
                label={citizen.isVerified ? 'verified' : 'unverified'}
                color={citizen.isVerified ? 'success' : 'warning'}
                size="small"
              />
            </Stack>
            <Typography variant="caption" color="text.secondary">
              Joined {joined}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" color="text.secondary">
              Email
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {citizen.email}
            </Typography>

            <Typography variant="subtitle2" color="text.secondary">
              Account status
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {citizen.isActive ? 'Active' : 'Deactivated'}
            </Typography>

            <Typography variant="subtitle2" color="text.secondary">
              Verification
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {citizen.isVerified
                ? 'Verified — can file document requests, equipment requests, and complaints'
                : 'Not verified — cannot file requests or complaints yet'}
            </Typography>

            <Divider sx={{ my: 2 }} />

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {!citizen.isVerified ? (
              <Button
                variant="contained"
                color="success"
                startIcon={<VerifiedIcon />}
                onClick={() => setConfirmOpen(true)}
                disabled={saving}
              >
                {saving ? 'Verifying…' : 'Mark as verified'}
              </Button>
            ) : (
              <Button
                variant="outlined"
                color="warning"
                onClick={() => setConfirmUnverifyOpen(true)}
                disabled={saving}
              >
                {saving ? 'Revoking…' : 'Unverify'}
              </Button>
            )}
          </CardContent>
        </Card>

        <Card sx={{ flexGrow: 2, minWidth: 320, flexBasis: 520 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Valid ID image
            </Typography>
            <IdImage src={citizen.idPath} />
          </CardContent>
        </Card>
      </Stack>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Verify this citizen?</DialogTitle>
        <DialogContent>
          <Typography>
            {citizen.firstName} {citizen.lastName} will be able to file document
            requests, equipment requests, and complaints. Check the ID image
            against your records before confirming.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleVerify} color="success" variant="contained">
            Confirm verification
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmUnverifyOpen} onClose={() => setConfirmUnverifyOpen(false)}>
        <DialogTitle>Unverify this citizen?</DialogTitle>
        <DialogContent>
          <Typography>
            {citizen.firstName} {citizen.lastName} will no longer be able to file
            document requests, equipment requests, or complaints. Existing
            submissions are not affected.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmUnverifyOpen(false)}>Cancel</Button>
          <Button onClick={handleUnverify} color="warning" variant="contained">
            Confirm unverify
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={4000}
        onClose={() => setToast('')}
        message={toast}
      />
    </PageLayout>
  )
}
