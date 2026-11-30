const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog, likeBlog } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: {
        username: 'root',
        name: 'admin',
        password: 'sekret'
      }
    })
    await page.goto('http://localhost:5173')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
  })

  describe('login', () => {
    test('succeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'root', 'sekret')
      await expect(page.getByText('admin logged in')).toBeVisible()

    })

    test('fails with wrong credentials', async({ page }) => {
      await loginWith(page, 'wrongUsername', 'wrongPassword')

      await expect(page.getByText("username or password wrong")).toBeVisible()
    })
  })

  describe('when logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'root', 'sekret')
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, 'Blog created by playwright', 'admin', 'http://localhost:1234/hello')
      await expect(page.getByText('Blog created by playwright admin')).toBeVisible()
    })

    describe('when a blog exists', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, 'new blog with playwright', 'admin', 'http://localhost:1234/xyz')
      })

      test('can be edited', async ({ page }) => {
        const containerBlog = page.locator('#base-view').filter({ has: page.getByText('new blog with playwright')})

        await containerBlog.getByRole('button', { name: 'view' }).click()

        const numLikes = containerBlog.getByRole('button', { name: 'like' }).locator('..')
        await expect(numLikes).toContainText("0")

        await containerBlog.getByRole('button', { name: 'like' }).click()
        await expect(numLikes).toContainText("1")
      })

      test('user that create a blog can deleted', async ({ page }) => {
        const containerBlog = page.locator("#base-view").filter({ has: page.getByText("new blog with playwright") });
        await containerBlog.getByRole("button", { name: "view" }).click()

        const dialogPromise = page.waitForEvent('dialog')

        const removePromise = containerBlog.getByRole("button", { name: "remove" }).click()

        const dialog = await dialogPromise

        expect(dialog.type()).toBe('confirm')
        expect(dialog.message()).toBe('Remove new blog with playwright by admin')

        await dialog.accept()
        await removePromise

        await expect(containerBlog).not.toBeVisible()
      })

      test('only the blog owner can delete', async ({ page, request }) => {
        await request.post('http://localhost:3003/api/users', {
          data: {
            username: 'luisfe',
            name: 'Luis',
            password: '1234'
          }
        })
        await expect(page.getByText('admin logged in')).toBeVisible()

        const blogContainer = page.locator('#base-view').filter({ has: page.getByText('new blog with playwright') })
        await blogContainer.getByRole('button', { name: 'view' }).click()
        await expect(blogContainer.getByRole('button', { name: 'remove' })).toBeVisible()

        await page.getByRole('button', { name: 'logout' }).click()

        await loginWith(page, 'luisfe', '1234')
        await blogContainer.getByRole('button', { name: 'view' }).click()
        await expect(blogContainer.getByRole('button', { name: 'remove' })).not.toBeVisible()
      })
    })
    describe('when there are several blogs', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, 'blog1', 'author1', 'http://example1.com')
        await likeBlog(page, 'blog1', 3)

        await page.getByRole('button', { name: 'cancel' }).click()
        await createBlog(page, 'blog2', 'author2', 'http://example2.com')
        await likeBlog(page, 'blog2', 2)

        await page.getByRole('button', { name: 'cancel' }).click()
        await createBlog(page, 'blog3', 'author3', 'http://example3.com')
        await likeBlog(page, 'blog3', 1)
      })

      test('likes are ok', async ({ page }) => {
        const blogContainer1 = page.locator('#base-view').first()
        const numLikes1 = await blogContainer1.getByRole('button', { name: 'like' }).locator('..').innerText()
        const nameBlog1 = blogContainer1.getByText('blog1')
        await expect(nameBlog1).toBeVisible()
        await expect(parseInt(numLikes1, 10)).toBe(3)

        const blogContainer2 = page.locator('#base-view').nth(1)
        const numLikes2 = await blogContainer2.getByRole('button', { name: 'like' }).locator('..').innerText()
        const nameBlog2 = blogContainer2.getByText('blog2')
        await expect(nameBlog2).toBeVisible()
        await expect(parseInt(numLikes2, 10)).toBe(2)

        const blogContainer3 = page.locator('#base-view').nth(2)
        const numLikes3 = await blogContainer3.getByRole('button', { name: 'like' }).locator('..').innerText()
        const nameBlog3 = blogContainer3.getByText('blog3')
        await expect(nameBlog3).toBeVisible()
        await expect(parseInt(numLikes3, 10)).toBe(1)
      })
    })
  })
})