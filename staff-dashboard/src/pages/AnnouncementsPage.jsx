import { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import { announcementsApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'

const emptyForm = { title: '', body: '' }

function AnnouncementFormDialog({ open, initial, onClose, onSubmit }) {
  const [form, setForm] = useState(initial ?? emptyForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(initial ?? emptyForm)
      setError('')
    }
  }, [open, initial])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      setError('Title is required')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await onSubmit(form)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initial ? 'Edit Announcement' : 'Create Announcement'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Title"
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            fullWidth
            autoFocus
          />
          <TextField
            label="Body"
            name="body"
            value={form.body}
            onChange={handleChange}
            multiline
            rows={5}
            fullWidth
          />
          {!initial && (
            <Typography variant="caption" color="text.secondary">
              A tracking UUID is generated automatically when the announcement is
              created.
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={submitting}>
          {submitting ? 'Saving…' : initial ? 'Save changes' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

function AnnouncementCard({ announcement, onEdit, onDelete }) {
  const created = new Date(announcement.createdAt).toLocaleString()

  return (
    <Card>
      <CardContent>
        <Stack direction="row" alignItems="flex-start" spacing={1}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6">{announcement.title}</Typography>
            <Typography variant="caption" color="text.secondary">
              {announcement.uuid} · {created}
            </Typography>
            {announcement.body && (
              <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>
                {announcement.body}
              </Typography>
            )}
          </Box>
          <IconButton size="small" onClick={() => onEdit(announcement)}>
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => onDelete(announcement)}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default function AnnouncementsPage() {
  const { token } = useAuth()

  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [toast, setToast] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await announcementsApi.list(token)
      setAnnouncements(res.data ?? [])
    } catch (err) {
      setLoadError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    refresh()
  }, [refresh])

  const handleCreate = async (form) => {
    await announcementsApi.create(form, token)
    setToast('Announcement created')
    await refresh()
  }

  const handleUpdate = async (form) => {
    await announcementsApi.update(editing._id, form, token)
    setToast('Announcement updated')
    setEditing(null)
    await refresh()
  }

  const handleDelete = async () => {
    await announcementsApi.remove(deleting._id, token)
    setToast('Announcement deleted')
    setDeleting(null)
    await refresh()
  }

  return (
    <PageLayout>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h5">Announcements</Typography>
        <Button variant="contained" onClick={() => setCreateOpen(true)}>
          Create announcement
        </Button>
      </Stack>

      {loadError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {loadError}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : announcements.length === 0 ? (
        <Typography color="text.secondary">
          No announcements yet. Click “Create announcement” to post one.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {announcements.map((announcement) => (
            <AnnouncementCard
              key={announcement._id}
              announcement={announcement}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ))}
        </Stack>
      )}

      <AnnouncementFormDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <AnnouncementFormDialog
        open={Boolean(editing)}
        initial={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleUpdate}
      />

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
        <DialogTitle>Delete announcement?</DialogTitle>
        <DialogContent>
          <Typography>
            “{deleting?.title}” will be permanently removed. This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleting(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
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
