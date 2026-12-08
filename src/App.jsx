import { useState, useEffect, useRef } from 'react'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import Togglable from './components/Togglable'
import blogService from './services/blogs'
import loginService from './services/login'

const STORAGE_KEY = 'loggedBlogappUser'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  // Inicialización perezosa: la sesión guardada se lee una sola vez, al crear el estado
  const [user, setUser] = useState(() => {
    const loggedUserJSON = window.localStorage.getItem(STORAGE_KEY)
    return loggedUserJSON ? JSON.parse(loggedUserJSON) : null
  })
  const [notification, setNotification] = useState(null)
  const notificationTimeout = useRef(null)
  const blogFormRef = useRef()

  useEffect(() => {
    const fetchBlogs = async () => {
      const initialBlogs = await blogService.getAll()
      setBlogs(initialBlogs)
    }
    fetchBlogs()
  }, [])

  // Mantiene el token del servicio de blogs al día con el usuario de la sesión
  useEffect(() => {
    blogService.setToken(user ? user.token : null)
  }, [user])

  const notify = (message, type = 'success') => {
    // Si ya había un mensaje, se cancela su temporizador para que el nuevo dure 5 segundos completos
    clearTimeout(notificationTimeout.current)
    setNotification({ message, type })
    notificationTimeout.current = setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const errorMessage = (error, fallback) =>
    error.response?.data?.error || fallback

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const loggedUser = await loginService.login({ username, password })
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedUser))
      setUser(loggedUser)
      setUsername('')
      setPassword('')
    } catch (error) {
      notify(errorMessage(error, 'wrong username or password'), 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  const createBlog = async (blogObject) => {
    try {
      const returnedBlog = await blogService.create(blogObject)
      blogFormRef.current.toggleVisibility()
      // El POST devuelve user como id; se completa con los datos del usuario que inició sesión
      const blogWithUser = {
        ...returnedBlog,
        user: { id: returnedBlog.user, username: user.username, name: user.name },
      }
      setBlogs(prevBlogs => prevBlogs.concat(blogWithUser))
      notify(`a new blog ${returnedBlog.title} by ${returnedBlog.author} added`)
      return true
    } catch (error) {
      notify(errorMessage(error, 'the blog could not be created'), 'error')
      return false
    }
  }

  const likeBlog = async (blog) => {
    // El backend espera user como id, no como el objeto completo
    const changedBlog = {
      title: blog.title,
      author: blog.author,
      url: blog.url,
      likes: blog.likes + 1,
      user: blog.user?.id,
    }

    try {
      const returnedBlog = await blogService.update(blog.id, changedBlog)
      // El PUT devuelve user sin populate; se conserva el usuario que ya estaba en el estado
      setBlogs(prevBlogs => prevBlogs.map(b => (b.id === blog.id ? { ...returnedBlog, user: blog.user } : b)))
    } catch (error) {
      notify(errorMessage(error, 'the like could not be saved'), 'error')
    }
  }

  const removeBlog = async (blog) => {
    if (!window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) {
      return
    }

    try {
      await blogService.remove(blog.id)
      setBlogs(prevBlogs => prevBlogs.filter(b => b.id !== blog.id))
      notify(`blog ${blog.title} by ${blog.author} removed`)
    } catch (error) {
      notify(errorMessage(error, 'the blog could not be removed'), 'error')
    }
  }

  // Se ordena una copia para no mutar el estado
  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  if (user === null) {
    return (
      <div>
        <h2>log in to application</h2>
        <Notification notification={notification} />
        <LoginForm
          username={username}
          password={password}
          onUsernameChange={({ target }) => setUsername(target.value)}
          onPasswordChange={({ target }) => setPassword(target.value)}
          onSubmit={handleLogin}
        />
      </div>
    )
  }

  return (
    <div>
      <h2>blogs</h2>
      <Notification notification={notification} />
      <p>
        {user.name} logged in <button onClick={handleLogout}>logout</button>
      </p>
      <Togglable buttonLabel="create new blog" ref={blogFormRef}>
        <BlogForm createBlog={createBlog} />
      </Togglable>
      {sortedBlogs.map(blog => (
        <Blog
          key={blog.id}
          blog={blog}
          likeBlog={likeBlog}
          removeBlog={removeBlog}
          currentUser={user}
        />
      ))}
    </div>
  )
}

export default App
