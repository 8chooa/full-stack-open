const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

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

  describe('login', () => {
    test('succeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'root', 'sekret')

      const headerBlog = page.getByRole('heading', { level: 2, name: 'Blogs' })
      await expect(headerBlog).toBeVisible()
      await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
    })

    test('fails with wrong credentials', async({ page }) => {
      await loginWith(page, 'wrongUsername', 'wrongPassword')

      await expect(page.getByText("username or password wrong")).toBeVisible()
      await expect(page.getByRole('button', { name: 'logout' })).not.toBeVisible()
    })
  })

  describe('when logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'root', 'sekret')
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, 'Blog created by playwright', 'admin', 'http://localhost:1234/hello')

      await expect(page.getByText('Blog created by playwright by admin')).toBeVisible()
    })

    describe('when a blog exists', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, 'new blog with playwright', 'admin', 'http://localhost:1234/xyz')
      })

      test('can be like it', async ({ page }) => {
        await page.getByRole('link', { name: 'new blog with playwright by admin' }).click()

        const containerBlog = page.locator('#base-view')

        const numLikes = containerBlog.getByRole('button', { name: 'like' }).locator('..')
        await expect(numLikes).toContainText("0")

        await containerBlog.getByRole('button', { name: 'like' }).click()
        await expect(numLikes).toContainText("1")
      })

      test('user that create a blog can deleted', async ({ page }) => {
        await page.getByRole('link', { name: 'new blog with playwright by admin' }).click()

        const containerBlog = page.locator("#base-view")

        const dialogPromise = page.waitForEvent('dialog')

        const removePromise = containerBlog.getByRole("button", { name: "remove" }).click()

        const dialog = await dialogPromise

        expect(dialog.type()).toBe('confirm')
        expect(dialog.message()).toBe('Remove new blog with playwright by admin')

        await dialog.accept()
        await removePromise

        await expect(containerBlog).not.toBeVisible()
        await expect(page.getByRole('heading', { level: 2, name: 'Blogs' })).toBeVisible()
      })

      test('only the blog owner can delete', async ({ page, request }) => {
        await request.post('http://localhost:3003/api/users', {
          data: {
            username: 'luisfe',
            name: 'Luis',
            password: '1234'
          }
        })
        
        await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
        await page.getByRole('link', { name: 'new blog with playwright by admin' }).click()

        const blogContainer = page.locator('#base-view')
        await expect(blogContainer.getByRole('button', { name: 'remove' })).toBeVisible()

        await page.getByRole('button', { name: 'logout' }).click()

        await loginWith(page, 'luisfe', '1234')
        await page.getByRole('link', { name: 'new blog with playwright by admin' }).click()

        await expect(blogContainer.getByRole('button', { name: 'remove' })).not.toBeVisible()
      })
    })
  })
})