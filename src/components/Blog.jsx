import { useState } from 'react'

const blogStyle = {
  paddingTop: 10,
  paddingLeft: 2,
  border: 'solid',
  borderWidth: 1,
  marginBottom: 5,
}

const Blog = ({ blog, likeBlog, removeBlog, currentUser }) => {
  const [showDetails, setShowDetails] = useState(false)

  // Solo quien agregó el blog ve el botón remove
  const isOwner = blog.user && currentUser && blog.user.username === currentUser.username

  return (
    <div style={blogStyle}>
      <div>
        {blog.title} {blog.author}{' '}
        <button onClick={() => setShowDetails(!showDetails)}>
          {showDetails ? 'hide' : 'view'}
        </button>
      </div>
      {showDetails && (
        <div>
          <div>{blog.url}</div>
          <div>
            likes {blog.likes} <button onClick={() => likeBlog(blog)}>like</button>
          </div>
          <div>{blog.user?.name}</div>
          {isOwner && <button onClick={() => removeBlog(blog)}>remove</button>}
        </div>
      )}
    </div>
  )
}

export default Blog
