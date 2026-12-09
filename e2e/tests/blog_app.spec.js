const { test, expect, describe, beforeEach } = require('@playwright/test')
const { resetDatabase, createUser, loginWith, createBlog, blogByTitle, likeBlog } = require('./helper')

// Datos falsos y fijos; solo existen en la base bloglisttest
const testUser = { username: 'tester', name: 'Test User', password: 'salainen' }
const otherUser = { username: 'other', name: 'Other User', password: 'salainen' }

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await resetDatabase(request)
    await createUser(request, testUser)
    await page.goto('/')
  })

  // 5.17
  test('login form is shown', async ({ page }) => {
    await expect(page.getByText('log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  // 5.18
  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, testUser.username, testUser.password)
      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, testUser.username, 'wrong')

      const errorDiv = page.locator('.error')
      await expect(errorDiv).toContainText('invalid username or password')
      await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(errorDiv).toHaveCSS('border-style', 'solid')

      await expect(page.getByText('Test User logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    const blog = {
      title: 'End to end testing with Playwright',
      author: 'Test Author',
      url: 'https://playwright.dev',
    }

    beforeEach(async ({ page }) => {
      await loginWith(page, testUser.username, testUser.password)
      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    // 5.19
    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, blog)
      await expect(blogByTitle(page, blog.title)).toContainText(blog.author)
    })

    describe('and a blog exists', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, blog)
      })

      // 5.20
      test('the blog can be liked', async ({ page }) => {
        const blogElement = blogByTitle(page, blog.title)
        await blogElement.getByRole('button', { name: 'view' }).click()
        await expect(blogElement.locator('.blog-likes')).toContainText('likes 0')

        await blogElement.getByRole('button', { name: 'like' }).click()
        await expect(blogElement.locator('.blog-likes')).toContainText('likes 1')
      })

      // 5.21
      test('the creator can delete the blog', async ({ page }) => {
        let dialogMessage = null
        page.on('dialog', async (dialog) => {
          dialogMessage = dialog.message()
          await dialog.accept()
        })

        const blogElement = blogByTitle(page, blog.title)
        await blogElement.getByRole('button', { name: 'view' }).click()
        await blogElement.getByRole('button', { name: 'remove' }).click()

        await expect(blogByTitle(page, blog.title)).toHaveCount(0)
        expect(dialogMessage).toBe(`Remove blog ${blog.title} by ${blog.author}?`)
      })

      // 5.22
      test('only the creator sees the remove button', async ({ page, request }) => {
        const ownBlog = blogByTitle(page, blog.title)
        await ownBlog.getByRole('button', { name: 'view' }).click()
        await expect(ownBlog.getByRole('button', { name: 'remove' })).toBeVisible()

        await createUser(request, otherUser)
        await page.getByRole('button', { name: 'logout' }).click()
        await loginWith(page, otherUser.username, otherUser.password)
        await expect(page.getByText('Other User logged in')).toBeVisible()

        const otherView = blogByTitle(page, blog.title)
        await otherView.getByRole('button', { name: 'view' }).click()
        await expect(otherView.locator('.blog-likes')).toBeVisible()
        await expect(otherView.getByRole('button', { name: 'remove' })).toHaveCount(0)
      })
    })

    // 5.23
    test('blogs are ordered by likes, most liked first', async ({ page }) => {
      const blogs = [
        { title: 'First blog', author: 'Author A', url: 'https://example.com/1' },
        { title: 'Second blog', author: 'Author B', url: 'https://example.com/2' },
        { title: 'Third blog', author: 'Author C', url: 'https://example.com/3' },
      ]
      for (const b of blogs) {
        await createBlog(page, b)
      }

      // Likes distintos: el tercero queda primero y el primero de último
      await likeBlog(page, 'Second blog', 2)
      await likeBlog(page, 'Third blog', 3)
      await likeBlog(page, 'First blog', 1)

      const titles = page.locator('.blog .blog-summary')
      await expect(titles).toHaveCount(3)
      await expect(titles.nth(0)).toContainText('Third blog')
      await expect(titles.nth(1)).toContainText('Second blog')
      await expect(titles.nth(2)).toContainText('First blog')
    })
  })
})
