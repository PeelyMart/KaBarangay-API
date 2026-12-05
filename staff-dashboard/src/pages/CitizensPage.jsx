import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material'
import { citizensApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'

function VerificationChip({ isVerified }) {
  return (
    <Chip
      label={isVerified ? 'verified' : 'unverified'}
      color={isVerified ? 'success' : 'warning'}
      size="small"
    />
  )
}

function CitizenCard({ citizen, onOpen }) {
  const joined = new Date(citizen.createdAt).toLocaleDateString()

  return (
    <Card>
      <CardActionArea onClick={() => onOpen(citizen)}>
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" component="div">
                {citizen.firstName} {citizen.lastName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {citizen.email} · joined {joined}
              </Typography>
            </Box>
            <VerificationChip isVerified={citizen.isVerified} />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}

export default function CitizensPage() {
  const { token } = useAuth()
  const navigate = useNavigate()

  const [citizens, setCitizens] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await citizensApi.listAll(token)
      setCitizens(res.data ?? [])
    } catch (err) {
      setLoadError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <PageLayout>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Citizens
      </Typography>

      {loadError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {loadError}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : citizens.length === 0 ? (
        <Typography color="text.secondary">No registered citizens yet.</Typography>
      ) : (
        <Stack spacing={2}>
          {citizens.map((citizen) => (
            <CitizenCard
              key={citizen._id}
              citizen={citizen}
              onOpen={(c) => navigate(`/citizens/${c._id}`, { state: { citizen: c } })}
            />
          ))}
        </Stack>
      )}
    </PageLayout>
  )
}
