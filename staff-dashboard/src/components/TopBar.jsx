import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function TopBar() {
  const navigate = useNavigate()
  const { staff, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <AppBar position="static" color="primary">
      <Toolbar>
        <Typography variant="h6" sx={{ mr: 4 }}>
          KaBarangay Staff
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexGrow: 1 }}>
          <Button color="inherit" onClick={() => navigate('/')}>
            Home
          </Button>
          <Button color="inherit" onClick={() => navigate('/announcements')}>
            Announcements
          </Button>
          <Button color="inherit" onClick={() => navigate('/complaints')}>
            Complaints
          </Button>
          <Button color="inherit" onClick={() => navigate('/equipment-requests')}>
            Equipment Requests
          </Button>
          <Button color="inherit" onClick={() => navigate('/document-requests')}>
            Document Requests
          </Button>
          <Button color="inherit" onClick={() => navigate('/citizens')}>
            Citizens
          </Button>
        </Box>
        <Typography variant="body2" sx={{ mr: 2 }}>
          {staff ? `${staff.firstName} ${staff.lastName}` : ''}
        </Typography>
        <Button color="inherit" onClick={handleLogout}>
          Sign out
        </Button>
      </Toolbar>
    </AppBar>
  )
}
