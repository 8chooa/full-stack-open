import { useState } from 'react'

import { TextField, Button, Stack } from '@mui/material'

const LoginForm = ({ handleSubmit }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleLoginSubmit = async (event) => {
    if (await handleSubmit(event, { username, password })) {
      setUsername('')
      setPassword('')
    }
  }

  const space = {
    marginTop: 10
  }

  return (
    <div>
      <h2>Log in to application</h2>
      <form onSubmit={handleLoginSubmit}>
        <div>
          <TextField variant='standard' label='username' type="text" value={username} onChange={({ target }) => setUsername(target.value)} />
        </div>
        <div>
          <TextField variant='standard' label='password' type="password" value={password} onChange={({ target }) => setPassword(target.value)} />
        </div>
        <Button style={space} variant='contained' type="submit">login</Button>
      </form>
    </div>
  )
}

export default LoginForm