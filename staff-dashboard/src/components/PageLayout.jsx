import { Box } from '@mui/material'
import TopBar from './TopBar'

export default function PageLayout({ children }) {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <TopBar />
      <Box sx={{ p: 3 }}>{children}</Box>
    </Box>
  )
}
