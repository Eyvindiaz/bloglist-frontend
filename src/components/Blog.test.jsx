import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    id: '123',
    title: 'Component testing is done with react-testing-library',
    author: 'Matti Luukkainen',
    url: 'https://fullstackopen.com/en/part5',
    likes: 7,
    user: { id: '456', username: 'mluukkai', name: 'Matti Luukkainen' },
  }

  const renderBlog = (likeBlog = vi.fn()) => {
    const { container } = render(
      <Blog blog={blog} likeBlog={likeBlog} removeBlog={vi.fn()} currentUser={null} />
    )
    return container
  }

  // 5.13
  test('renders title and author, but not url or likes by default', () => {
    const container = renderBlog()

    const summary = container.querySelector('.blog-summary')
    expect(summary).toHaveTextContent(blog.title)
    expect(summary).toHaveTextContent(blog.author)

    expect(container.querySelector('.blog-details')).toBeNull()
    expect(screen.queryByText(blog.url)).toBeNull()
    expect(screen.queryByText(`likes ${blog.likes}`, { exact: false })).toBeNull()
  })

  // 5.14
  test('shows url and likes after clicking the view button', async () => {
    const container = renderBlog()

    const user = userEvent.setup()
    await user.click(screen.getByText('view'))

    expect(container.querySelector('.blog-url')).toHaveTextContent(blog.url)
    expect(container.querySelector('.blog-likes')).toHaveTextContent(`likes ${blog.likes}`)
  })

  // 5.15
  test('clicking the like button twice calls the event handler twice', async () => {
    const likeBlog = vi.fn()
    renderBlog(likeBlog)

    const user = userEvent.setup()
    await user.click(screen.getByText('view'))

    const likeButton = screen.getByText('like')
    await user.click(likeButton)
    await user.click(likeButton)

    expect(likeBlog).toHaveBeenCalledTimes(2)
  })
})
