const loginWith = async (page, username, password) => {
  await page.getByRole('link', { name: 'login' }).click()
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('link', { name: 'new blog' }).click()
  await page.getByLabel('title').fill(title)
  await page.getByLabel('author').fill(author)
  await page.getByLabel('url').fill(url)
  await page.getByRole('button', { name: 'create' }).click()
}

const likeBlog = async (page, title, cantLikes) => {
  const blogContainer = page.locator('#base-view').filter({ hasText: title })
  await blogContainer.getByRole('button', { name: 'view' }).click()

  const likeButton = blogContainer.getByRole('button', { name: 'like' })
  const textLikes = await likeButton.locator('..').innerText()
  const numLikesCurrent = parseInt(textLikes, 10)

  for (let i = 0; i < cantLikes; i++) {
    await likeButton.click()
    await blogContainer.locator('span', { hasText: `${numLikesCurrent + i + 1} like` }).waitFor()
  }
}

module.exports = { loginWith, createBlog, likeBlog }