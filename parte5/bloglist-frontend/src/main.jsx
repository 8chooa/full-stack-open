import ReactDOM from 'react-dom/client'
import App from './App'
import { BrowserRouter, BrowserRouter as Router } from 'react-router-dom'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
)