import { screen, render } from '@testing-library/react'
import BlogForm from './BlogForm'
import userEvent from '@testing-library/user-event'
import { test, expect } from 'vitest'

describe('<BlogForm />', () => {
  test('the BlogForm calls to event handler', async () => {
    const user = userEvent.setup()
    const sendHandler = vi.fn()

    render(<BlogForm createBlog={sendHandler} />)

    const titleInput = screen.getByLabelText('title')
    const authorInput = screen.getByLabelText('author')
    const urlInput = screen.getByLabelText('url')
    const button = screen.getByText('create')

    await user.type(titleInput, 'testing <BlogForm />')
    await user.type(authorInput, 'Luis Ochoa')
    await user.type(urlInput, 'http://192.168.31.126:3003/blogs')

    await user.click(button)

    expect(sendHandler.mock.calls).toHaveLength(1)
  })
})