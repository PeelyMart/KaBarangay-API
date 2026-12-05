import { Button, Card, CardContent, Container, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'

export default function HomePage() {
  const { staff } = useAuth()
  const navigate = useNavigate()

  return (
    <PageLayout>
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Welcome{staff ? `, ${staff.firstName}` : ''}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Use the navigation bar above to manage announcements. More sections
              (requests, complaints) will be added later.
            </Typography>
            <Stack direction="row" spacing={2}>
              <Button variant="contained" onClick={() => navigate('/announcements')}>
                Go to announcements
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </PageLayout>
  )
}
