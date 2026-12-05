import { Chip } from '@mui/material'

const STATUS_COLORS = {
  open: 'warning',
  processing: 'info',
  processed: 'success',
  closed: 'default',
  'for validation': 'warning',
  requesting: 'warning',
  borrowing: 'info',
  returned: 'success',
  rejected: 'error',
}

export default function StatusChip({ status }) {
  return (
    <Chip
      label={status}
      color={STATUS_COLORS[status] ?? 'default'}
      size="small"
    />
  )
}
