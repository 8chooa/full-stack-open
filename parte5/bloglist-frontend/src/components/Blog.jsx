import { useState } from 'react'

import { Card, CardActions, Button, CardContent, Typography } from '@mui/material'

const Blog = ({ blog, increaseLikes, deleteBlog, currentUserId }) => {
  const [viewDetails, setViewDetails] = useState(false)

  const showView = { display: viewDetails ? '' : 'none' }

  const toggleView = () => {
    setViewDetails(!viewDetails)
  }

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5
  }

  
  if (!blog) {
    return null
  }

  return (
    <Card id='base-view'>
      <CardContent>
        <Typography gutterBottom variant='h5'>{blog.title}</Typography>
        <Typography variant='body1' sx={{ color: 'text.secondary' }}>by {blog.author}</Typography>
        <Typography><a href={blog.url}>{blog.url}</a></Typography>  
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>Added by {blog.user.name}</Typography>
        <CardActions sx={{ px: 0 }}>
          <Typography>{blog.likes} likes</Typography>
          { currentUserId ? (
            <Button size='small' onClick={() => increaseLikes(blog.id)} variant='outlined'>like</Button>
          ) : (
            null
          )}
          
          {currentUserId !== blog.user.id ? null : (
            <Button size='small' variant='outlined' color='error' onClick={() => deleteBlog(blog.id)}>remove</Button>
          )}
        </CardActions>
        
      </CardContent>
    </Card>
  )
}

export default Blog