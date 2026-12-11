import { useState } from 'react'

const LoginForm = ({ handleSubmit, notification }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleLoginSubmit = async (event) => {
    if (await handleSubmit(event, { username, password })) {
      setUsername('')
      setPassword('')
    }
  }

  return (
    <div>
      <h2>log in to application</h2>
      {notification.message !== '' && ( <div style={notification.styles}>{notification.message}</div> )}
      <form onSubmit={handleLoginSubmit}>
        <div>
          <label>
            username
            <input required type="text" value={username} onChange={({ target }) => setUsername(target.value)} />
          </label>
        </div>
        <div>
          <label>
            password
            <input required type="password" value={password} onChange={({ target }) => setPassword(target.value)} />
          </label>
        </div>
        <button type="submit">login</button>
      </form>
    </div>
  )
}

export default LoginForm