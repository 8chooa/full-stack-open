import { Alert } from '@mui/material'

const Notification = ({ notification, handleClose }) => {
  if (!notification) {
    return null
  }

  return (
    <Alert severity={notification.type} onClose={handleClose}>{notification.text}</Alert>
  )
}

export default Notification