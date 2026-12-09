const { expect } = require('@playwright/test')

const BACKEND_URL = 'http://localhost:3003'

// Vacía la base de pruebas. Si el backend no está en modo test, el endpoint no existe
// (404) y la prueba falla aquí, antes de crear o borrar cualquier cosa.
const resetDatabase = async (request) => {
  const response = await request.post(`${BACKEND_URL}/api/testing/reset`)
  expect(response.status(), 'el backend debe correr con npm run start:test').toBe(204)
}

const createUser = async (request, user) => {
  const response = await request.post(`${BACKEND_URL}/api/users`, { data: user })
  expect(response.status()).toBe(201)
}

const loginWith = async (page, username, password) => {
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const blogByTitle = (page, title) =>
  page.locator('.blog').filter({ hasText: title })

const createBlog = async (page, { title, author, url }) => {
  await page.getByRole('button', { name: 'create new blog' }).click()
  await page.getByLabel('title:').fill(title)
  await page.getByLabel('author:').fill(author)
  await page.getByLabel('url:').fill(url)
  await page.getByRole('button', { name: 'create' }).click()
  // Espera a que el blog aparezca en la lista antes de seguir
  await expect(blogByTitle(page, title)).toBeVisible()
}

const likeBlog = async (page, title, times) => {
  const blog = blogByTitle(page, title)
  if (await blog.getByRole('button', { name: 'view' }).isVisible()) {
    await blog.getByRole('button', { name: 'view' }).click()
  }
  const likes = blog.locator('.blog-likes')
  const start = Number((await likes.textContent()).match(/likes (\d+)/)[1])

  for (let i = 1; i <= times; i++) {
    await blog.getByRole('button', { name: 'like' }).click()
    // Espera a que el backend responda antes del siguiente clic
    await expect(likes).toContainText(`likes ${start + i}`)
  }
}

module.exports = { resetDatabase, createUser, loginWith, createBlog, blogByTitle, likeBlog }
