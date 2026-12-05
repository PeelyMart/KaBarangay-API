import { Button, Card, CardContent, Container, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function HomePage() {
  const { staff, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Welcome{staff ? `, ${staff.firstName}` : ''}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            You are signed in to the staff dashboard. Dashboard features (requests,
            complaints, announcements) will be built next.
          </Typography>
          <Stack direction="row" spacing={2}>
            <Button variant="outlined" onClick={handleLogout}>
              Sign out
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  )
}
