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

import { Container, AppBar, Toolbar, Typography, Button } from '@mui/material'
import Notification from './components/Notification'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)

  const [notification, setNotification] = useState(null)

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
        text: 'username or password wrong',
        type: 'error',
      })
      setTimeout(() => {
        setNotification(null)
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
          text: `a new blog ${returnedBlog.title} by ${returnedBlog.author} added`,
          type: 'success',
        })
        setTimeout(() => {
          setNotification(null)
        }, 3000)
        navigate('/')
      }).catch((err) => {
        console.log(err)
        setNotification({
          message: 'error in to add a blog',
          type: 'error',
        })
        setTimeout(() => {
          setNotification(null)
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
          setNotification({ text: `blog ${blogToDelete.title} removed!`, type: 'success'})
          setTimeout(() => setNotification(null), 3000)
        })
        .catch((err) => {
          console.log(err)
          setNotification({ text: `error can't remove blog: ${err?.response?.data?.error ?? ''}`, type: 'error' })
          setTimeout(() => setNotification(null), 3000)
        })
    }
  }

  const space = {
    padding: 5
  }

  return (
    <Container>
      <AppBar sx={{ marginBottom: 2 }} position='static'>
        <Toolbar>
          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }}
          >Blog app</Typography>
          <div>
            <Button style={space} component={Link} to='/' color='inherit'>blogs</Button>
            {user && (
              <Button component={Link} to='/create' color='inherit'>new blog</Button>
            )}
            {user ? (
              <Button onClick={handleLogout} color='inherit'>logout</Button>
            ) : (
              <Button component={Link} to='/login' color='inherit'>login</Button>
            )}
          </div>
        </Toolbar>
      </AppBar>

      <Notification notification={notification} handleClose={() => setNotification(null)}/>

      <Routes>
        <Route path='/' element={
          <BlogList blogs={sortedBlogs} increaseLikes={increaseLikes} deleteBlog={deleteBlog} currentUserId={user ? user.id : null} />
        } />
        <Route path='/login' element={
          <LoginForm handleSubmit={handleSubmit}/>
        }/>
        <Route path='/blogs/:id' element={
          <Blog blog={blog} increaseLikes={increaseLikes} deleteBlog={deleteBlog} currentUserId={user?.id}/>
        } />
        <Route path='/create' element={
          <BlogForm createBlog={handleSubmitBlog}/>
        }/>
      </Routes>
    </Container>
  )
}

export default App