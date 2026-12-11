import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import LoginForm from './components/LoginForm'
import blogService from './services/blogs'
import loginService from './services/login'
import BlogForm from './components/BlogForm'
import Togglabel from './components/Togglabel'
import userService from './services/users'
import BlogList from './components/BlogList'

import { Routes, Route, Link, useNavigate, useMatch } from 'react-router-dom'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)

  const [notification, setNotification] = useState({
    message: '',
    type: '',
    styles: {},
  })

  const navigate = useNavigate()

  const match = useMatch('/blogs/:id')
  const blog = match ? blogs.find(b => b.id === match.params.id) : null
  useEffect(() => {
    blogService.getAll().then(blogs =>
      setBlogs(blogs)
    )
  }, [])

  useEffect(() => {
    const userStorage = localStorage.getItem('loggedUser')

    if (userStorage) {

      userService.getUsers().then((users) => {
        const idUserStorage = JSON.parse(userStorage).id
        const objToArr = Object.values(users)
        const isInDb = objToArr.some((elem) => elem.id === idUserStorage)

        if (!isInDb) {
          localStorage.removeItem('loggedUser')
        } else {
          const user = JSON.parse(userStorage)

          setUser(user)
          blogService.setToken(user.token)
        }

      })
      
    }
  }, [])

  const handleSubmit = async (event, data) => {
    event.preventDefault()
    try {
      const user = await loginService.login(data)
      localStorage.setItem('loggedUser', JSON.stringify(user))
      blogService.setToken(user.token)
      setUser(user)
      navigate('/')
      return true
    } catch {
      setNotification({
        message: 'username or password wrong',
        type: 'error',
        styles: { background: '#f09f9f', padding: '5px', border: '2px solid red', borderColor: 'red', color: 'red' }
      })
      setTimeout(() => {
        setNotification({ message: '', type: '', styles: {} })
      }, 3000)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('loggedUser')
    setUser(null)
    navigate('/')
  }

  const handleSubmitBlog = (blogData) => {
    blogService
      .create(blogData)
      .then((returnedBlog) => {
        setBlogs(blogs.concat(returnedBlog))
        setNotification({
          message: `a new blog ${returnedBlog.title} by ${returnedBlog.author} added`,
          type: 'success',
          styles: { background: '#73ca8c', padding: '5px', border: '1px solid green', color: 'green' }
        })
        setTimeout(() => {
          setNotification({ message: '', type: '', styles: {} })
        }, 3000)
        navigate('/')
      }).catch((err) => {
        console.log(err)
        setNotification({
          message: 'error in to add a blog',
          type: 'error',
          styles: { background: '#f09f9f', padding: '5px', border: '2px solid red', borderColor: 'red', color: 'red' }
        })
        setTimeout(() => {
          setNotification({ message: '', type: '', styles: {} })
        }, 3000)
      })
  }

  const blogForm = () => (
    <Togglabel>
      <BlogForm createBlog={handleSubmitBlog}/>
    </Togglabel>
  )

  const increaseLikes = (id) => {
    if (!user) {
      return
    }

    const blogToUpdate = blogs.find(blog => blog.id === id)
    const bodyBlog = {
      title: blogToUpdate.title,
      author: blogToUpdate.author,
      url: blogToUpdate.url,
      likes: blogToUpdate.likes + 1,
      user: blogToUpdate.user.id,
    }
    blogService
      .update(id, bodyBlog)
      .then((updatedBlog) => {
        setBlogs(blogs.map(blog => blog.id !== id ? blog : updatedBlog))
      })
  }

  const sortedBlogs = Array.isArray(blogs) ? [...blogs].sort((a,b) => b.likes - a.likes) : []

  const deleteBlog = (id) => {
    const blogToDelete = blogs.find(blog => blog.id === id)
    if (window.confirm(`Remove ${blogToDelete.title} by ${blogToDelete.author}`)) {
      blogService
        .deleteBlog(id)
        .then(() => {
          setBlogs(blogs.filter(blog => blog.id !== id ))
          navigate('/')
          setNotification({ message: `blog ${blogToDelete.title} removed!`, type: 'success', styles: { background: '#73ca8c', padding: '5px', border: '1px solid green', color: 'green' } })
          setTimeout(() => setNotification({ message: '', type: '', styles: {} }), 3000)
        })
        .catch((err) => {
          console.log(err)
          setNotification({ message: `error can't remove blog: ${err?.response?.data?.error}`, type: 'error', styles: { background: '#f09f9f', padding: '5px', border: '2px solid red', borderColor: 'red', color: 'red' } })
          setTimeout(() => setNotification({ message: '', type: '', styles: {} }), 3000)
        })
    }
  }

  const space = {
    padding: 5
  }

  return (
    <div>
      <nav>
        <Link style={space} to='/'>blogs</Link>
        {user && (
          <Link style={space} to='/create'>new blog</Link>
        )}
        {user ? (
          <button onClick={handleLogout}>logout</button>
        ) : (
          <Link style={space} to='/login'>login</Link>
        )}
      </nav>

      <Routes>
        <Route path='/' element={
          <BlogList blogs={sortedBlogs} increaseLikes={increaseLikes} deleteBlog={deleteBlog} currentUserId={user ? user.id : null} />
        } />
        <Route path='/login' element={
          <LoginForm handleSubmit={handleSubmit} notification={notification}/>
        }/>
        <Route path='/blogs/:id' element={
          <Blog blog={blog} increaseLikes={increaseLikes} deleteBlog={deleteBlog} currentUserId={user?.id}/>
        } />
        <Route path='/create' element={
          <BlogForm createBlog={handleSubmitBlog}/>
        }/>
      </Routes>
    </div>
  )
}

export default App