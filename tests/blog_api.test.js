const {test, after, beforeEach} = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const jwt = require('jsonwebtoken')
const helper = require('./test_helper')
const blog = require('../models/blog')

const api = supertest(app)
let token

beforeEach(async() => {
    await Blog.deleteMany({})
    await Blog.insertMany(helper.initialBlogs)

    await User.deleteMany({})
    const user = new User({ username: 'root', name: 'Admin', passwordHash: 'finto' })
    await user.save()

    token = jwt.sign({ username: user.username, id: user._id }, process.env.SECRET)
})

test('blogs are returned as json', async() => {
    await api
        .get('/api/blogs')
        .expect(200)
        .expect('Content-Type', /application\/json/)
})

test('all blogs are returned', async() => {
    const response  = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, helper.initialBlogs.length)
})

test('unique identifier property of blogs is named id', async() => {
    const response = await api.get('/api/blogs')

    for (const blog of response.body) {
        assert.ok(blog.id)
        assert.strictEqual(blog._id, undefined)
    }
})

test('a valid blog can be added', async() => {
    const newBlog = {
        title: 'Canonical string reduction',
        author: 'Edsger W. Dijkstra',
        url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
        likes: 12,
    }

    await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)
    
    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

    const titles = blogsAtEnd.map(blog => blog.title)
    assert(titles.includes('Canonical string reduction'))
})

test('if like is missing, it default to 0', async () => {
    const newBlog = {
    title: 'Type wars',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2016/05/01/TypeWars.html',
  }

  const response = await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.likes, 0)

})

test('blog without title is not added', async () => {
    const newBlog = {
        author: 'Robert C. Martin',
        url: 'http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.htmll',
        likes: 0,
    }

    await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(400)
    
    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
})

test('blog without url is not added', async () => {
    const newBlog = {
        title: 'TDD harms architecture',
        author: 'Robert C. Martin',
        likes: 0,
    }

    await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(400)
    
    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    
})

//crea un blog con il token di root e lo restituisce
const createBlog = async () => {
    const response = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Da cancellare', url: 'http://example.com' })
        .expect(201)

    return response.body
}

test('a blog can be deleted by its creator', async () => {
    const blogToDelete = await createBlog()

    await api
        .delete(`/api/blogs/${blogToDelete.id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(204)

    const blogsAtEnd = await helper.blogsInDb()
    const ids = blogsAtEnd.map(blog => blog.id)
    assert(!ids.includes(blogToDelete.id))
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
})

test('a blog cannot be deleted without token', async () => {
    const blogToDelete = await createBlog()

    await api
        .delete(`/api/blogs/${blogToDelete.id}`)
        .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)
})

test('a blog cannot be deleted by another user', async () => {
    const blogToDelete = await createBlog()

    const otherUser = new User({ username: 'altro', name: 'Altro', passwordHash: 'finto' })
    await otherUser.save()
    const otherToken = jwt.sign({ username: otherUser.username, id: otherUser._id }, process.env.SECRET)

    await api
        .delete(`/api/blogs/${blogToDelete.id}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(403)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)
})

test('deleting with malformated id', async () => {
    await api
        .delete('/api/blogs/ciao')
        .set('Authorization', `Bearer ${token}`)
        .expect(400)
    
    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
})

test('likes of a blog can be updated', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToUpdate = blogsAtStart[0]

    const response = await api
        .put(`/api/blogs/${blogToUpdate.id}`)
        .send({ ...blogToUpdate, likes: blogToUpdate.likes + 1 })
        .expect(200)
        .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.likes, blogToUpdate.likes + 1)

    const blogsAtEnd = await helper.blogsInDb()
    const updatedBlog = blogsAtEnd.find(blog => blog.id === blogToUpdate.id)
    assert.strictEqual(updatedBlog.likes, blogToUpdate.likes + 1)
})

test('updating a non-existing blog returns 404', async () => {
    const id = await helper.nonExistingId()

    await api
        .put(`/api/blogs/${id}`)
        .send({ title: 'non esiste', url: 'http://example.com', likes: 1 })
        .expect(404)
})

test('a new blog has a creator', async () => {
    // creo un blog
    await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Blog con creatore', url: 'http://example.com' })
        .expect(201)

    // nella lista dei blog c'è il creatore?
    const blogsResponse = await api.get('/api/blogs')
    const newBlog = blogsResponse.body.find(blog => blog.title === 'Blog con creatore')
    assert.strictEqual(newBlog.user.username, 'root')

    // nella lista degli utenti c'è il blog?
    const usersResponse = await api.get('/api/users')
    assert.strictEqual(usersResponse.body[0].blogs[0].title, 'Blog con creatore')
})

test('a blog without token is not added', async () => {
    await api
        .post('/api/blogs')
        .send({ title: 'Senza token', url: 'http://example.com' })
        .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
})

after(async() => {
    await mongoose.connection.close()
})