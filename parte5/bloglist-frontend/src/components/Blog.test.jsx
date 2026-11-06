import { render, screen } from '@testing-library/react'
import Blog from './Blog'
import { test, describe, expect } from 'vitest'
import userEvent from '@testing-library/user-event'

const blog = {
  id: 1,
  title: 'testing...',
  author: 'Luis',
  url: 'http://localhost:3003/blogs/testing.com',
  likes: 2,
  user: {
    id: 'xxx'
  }
}

describe('<Blog />', () => {
  test('show the tittle and the author but not url or likes', () => {
    const { container } = render(<Blog blog={blog} />)
    const divBase = container.querySelector('#base-view')

    const divNotView = container.querySelector('#change-view')

    expect(divBase).toHaveTextContent('testing... Luis')
    expect(divNotView).not.toBeVisible()

  })

  test('show the rest of data if the button is clicked', async () => {

    const user = userEvent.setup()

    const { container } = render(<Blog blog={blog} />)
    const div = container.querySelector('#base-view')

    const button = screen.getByText('view')
    await user.click(button)

    expect(div).toHaveTextContent('http://localhost:3003/blogs/testing.com')
    expect(div).toHaveTextContent('2')
  })

  test('two clicks in the button likes calls two times the event handler', async () => {
    const user = userEvent.setup()
    const likeHandler = vi.fn()

    render(<Blog blog={blog} increaseLikes={likeHandler} />)

    const buttonView = screen.getByText('view')
    await user.click(buttonView)

    const buttonLike = screen.getByText('like')
    await user.click(buttonLike)
    await user.click(buttonLike)

    expect(likeHandler.mock.calls).toHaveLength(2)
  })

})