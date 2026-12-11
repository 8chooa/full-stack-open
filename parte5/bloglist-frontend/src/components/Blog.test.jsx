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
    id: '123',
    name: 'Pepe'
  }
}

const user = {
  id: '125'
}

const userOwner = {
  id: '123'
}

describe('<Blog />', () => {
  test('displays the information but not the like button', () => {

    render(<Blog blog={blog}/>)
    const divHeader = screen.getByText('Luis: testing...')
    const cantLikes = screen.getByText('2', { selector: 'span' })
    const likeButton = screen.queryByText('like')
    const removeButton = screen.queryByText('remove')

    expect(divHeader).toBeVisible()
    expect(screen.getByText('http://localhost:3003/blogs/testing.com')).toBeVisible()
    expect(cantLikes).toBeVisible()
    expect(screen.getByText('Added by Pepe')).toBeVisible()
    expect(likeButton).toBeNull()
    expect(removeButton).toBeNull()

  })

  test('The likes button is only shown to an authenticated user', async () => {
    render(<Blog blog={blog} currentUserId={user.id} />)

    const likeButton = screen.getByText('like', { selector: 'button' })
    const removeButton = screen.queryByText('remove', { selector: 'button' })

    expect(likeButton).toBeVisible()
    expect(removeButton).toBeNull()
  })

  test('two clicks in the button likes calls two times the event handler', async () => {
    const actor = userEvent.setup()
    const likeHandler = vi.fn()

    render(<Blog blog={blog} increaseLikes={likeHandler} currentUserId={user.id} />)

    const buttonLike = screen.getByText('like', { selector: 'button' })
    await actor.click(buttonLike)
    await actor.click(buttonLike)

    expect(likeHandler.mock.calls).toHaveLength(2)
  })

  test('remove button is displayed to the blog creator', () => {
    render(<Blog blog={blog} currentUserId={userOwner.id} />)

    const removeButton = screen.getByText('remove', { selector: 'button' })
    const likeButton = screen.getByText('like', { selector: 'button' })

    expect(removeButton).toBeVisible()
    expect(likeButton).toBeVisible()
  })

})