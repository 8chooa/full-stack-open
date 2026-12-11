import axios from 'axios'
const baseURL = 'http://localhost:3003/api/users'

const getUsers = () => {
  const request = axios.get(baseURL)
  return request.then(users => users.data)
}

export default { getUsers }