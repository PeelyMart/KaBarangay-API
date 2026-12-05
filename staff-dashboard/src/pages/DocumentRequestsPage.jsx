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
import { documentRequestsApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'
import StatusChip from '../components/StatusChip'

function DocumentRequestCard({ request, onOpen }) {
  const filed = new Date(request.createdAt).toLocaleString()
  const citizen = request.requestBy

  return (
    <Card>
      <CardActionArea onClick={() => onOpen(request)}>
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" component="div">
                {request.docType}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {citizen ? `${citizen.firstName} ${citizen.lastName}` : 'Unknown citizen'}
                {' · receipt #'}
                {request.receiptNumber}
                {' · '}
                {filed}
              </Typography>
            </Box>
            <StatusChip status={request.status} />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}

export default function DocumentRequestsPage() {
  const { token } = useAuth()
  const navigate = useNavigate()

  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await documentRequestsApi.listAll(token)
      setRequests(res.data ?? [])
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
        Document Requests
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
      ) : requests.length === 0 ? (
        <Typography color="text.secondary">No document requests yet.</Typography>
      ) : (
        <Stack spacing={2}>
          {requests.map((request) => (
            <DocumentRequestCard
              key={request._id}
              request={request}
              onOpen={(r) =>
                navigate(`/document-requests/${r._id}`, { state: { request: r } })
              }
            />
          ))}
        </Stack>
      )}
    </PageLayout>
  )
}
