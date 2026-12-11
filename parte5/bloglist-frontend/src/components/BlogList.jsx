import { Link } from "react-router-dom"
import Blog from "./Blog"

const BlogList = ({ blogs, increaseLikes, deleteBlog, currentUserId }) => {
  return (
    <div>
      <h2>Blogs</h2>
      <ul>
        { blogs.map(blog => (
          // <Blog key={blog.id} blog={blog} increaseLikes={increaseLikes} deleteBlog={deleteBlog} currentUserId={currentUserId}/>
          <li key={blog.id}>
            <Link to={`/blogs/${blog.id}`}> {`${blog.title} by ${blog.author}`}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default BlogList