import { useState } from 'react'

import { TextField, Button } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [blogData, setBlogData] = useState({
    title: '',
    author: '',
    url: '',
  })

  const handleSubmitBlog = (event) => {
    event.preventDefault()
    createBlog(blogData)
    setBlogData({
      title: '',
      author: '',
      url: '',
    })
  }

  const style = {
    width: 400
  }

  return (
    <div>
      <h2>create new</h2>
      <form onSubmit={handleSubmitBlog}>
        <div>
          <TextField sx={style} size='small' margin='dense' label='title' type="text" value={blogData.title} onChange={(event) => setBlogData({ ...blogData, title: event.target.value })} required/>
        </div>
        <div>
          <TextField sx={style} size='small' margin='dense' label='author' type="text" value={blogData.author} onChange={(event) => setBlogData({ ...blogData, author: event.target.value })}/>
        </div>
        <div>
          <TextField sx={style} size='small' margin='dense' label='url' type="text" value={blogData.url} onChange={(event) => setBlogData({ ...blogData, url: event.target.value })} required/>
        </div>
        <Button sx={{ marginTop: 1 }} variant='contained' type="submit">create</Button >
      </form>
    </div>
  )
}

export default BlogForm