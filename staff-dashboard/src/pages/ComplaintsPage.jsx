import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material'
import { complaintsApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'
import StatusChip from '../components/StatusChip'

function ComplaintCard({ complaint, onOpen }) {
  const filed = new Date(complaint.createdAt).toLocaleString()
  const citizen = complaint.requestBy

  return (
    <Card>
      <CardActionArea onClick={() => onOpen(complaint)}>
        <CardContent>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" component="div">
                {complaint.complaintType}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {citizen ? `${citizen.firstName} ${citizen.lastName}` : 'Unknown citizen'}
                {' · '}
                {filed}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  mt: 0.5,
                  display: '-webkit-box',
                  WebkitLineClamp: 1,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {complaint.description}
              </Typography>
            </Box>
            <StatusChip status={complaint.status} />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}

export default function ComplaintsPage() {
  const { token } = useAuth()
  const navigate = useNavigate()

  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await complaintsApi.listAll(token)
      setComplaints(res.data ?? [])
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
        Complaints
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
      ) : complaints.length === 0 ? (
        <Typography color="text.secondary">No complaints filed yet.</Typography>
      ) : (
        <Stack spacing={2}>
          {complaints.map((complaint) => (
            <ComplaintCard
              key={complaint._id}
              complaint={complaint}
              onOpen={(c) => navigate(`/complaints/${c._id}`, { state: { complaint: c } })}
            />
          ))}
        </Stack>
      )}
    </PageLayout>
  )
}
