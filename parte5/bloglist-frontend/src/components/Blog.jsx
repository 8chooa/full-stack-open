import { useState } from 'react'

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
    <div id='base-view'>
      <div>
        <h2>{blog.author}: {blog.title}</h2>
      </div>
      <div id='change-view'>
        <span>{blog.url}</span> <br />
        <span>{blog.likes} {currentUserId ? (
          <button onClick={() => increaseLikes(blog.id)}>like</button>
        ) : null } </span> <br />
        <span>Added by {blog.user?.name}</span> <br />
        {currentUserId !== blog.user.id ? null : (
          <button onClick={() => deleteBlog(blog.id)}>remove</button>
        )}
      </div>
    </div>
  )
}

export default Blog