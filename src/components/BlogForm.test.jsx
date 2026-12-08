import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

describe('<BlogForm />', () => {
  // 5.16
  test('calls createBlog with the right details when a new blog is submitted', async () => {
    const createBlog = vi.fn()
    const user = userEvent.setup()

    render(<BlogForm createBlog={createBlog} />)

    await user.type(screen.getByLabelText('title:'), 'Testing React apps')
    await user.type(screen.getByLabelText('author:'), 'Kent C. Dodds')
    await user.type(screen.getByLabelText('url:'), 'https://testing-library.com')
    await user.click(screen.getByText('create'))

    expect(createBlog).toHaveBeenCalledTimes(1)
    expect(createBlog.mock.calls[0][0]).toEqual({
      title: 'Testing React apps',
      author: 'Kent C. Dodds',
      url: 'https://testing-library.com',
    })
  })
})
