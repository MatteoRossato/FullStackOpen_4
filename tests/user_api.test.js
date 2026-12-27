const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

beforeEach(async () => {
    await User.deleteMany({})

    const passwordHash = await bcrypt.hash('segreta', 10)
    const user = new User ({username: 'root', name: 'Admin', passwordHash})
    await user.save()
})

const checkInvalidUser = async (newUser, expectedError) => {
    const userAtStart = await helper.userInDb()

    const response = await api
        .post('/api/users')
        .send(newUser)
        .expect(400)
        .expect('Content-Type', /application\/json/)

    assert(response.body.error.includes(expectedError))

    const userAtEnd = await helper.userInDb()
    assert.strictEqual(userAtEnd.length, userAtStart.length)
}

test('a valid user is created', async() => {
    await api
        .post('/api/users')
        .send({username: 'matteo', name:'Matteo', password: 'segreta123'})
        .expect(201)

    const userAtEnd = await helper.userInDb()
    assert.strictEqual(userAtEnd.length, 2)
})

test('user without username is not created', async () => {
    await checkInvalidUser({ name: 'Matteo', password: 'segreta123' }, 'username is required')
})

test('user with short username is not created', async () => {
    await checkInvalidUser({ username: 'ma', password: 'segreta123' }, 'username must be at least 3')
})

test('user without password is not created', async () => {
    await checkInvalidUser({ username: 'matteo', name: 'Matteo' }, 'password must be at least 3')
})

test('user with short password is not created', async () => {
    await checkInvalidUser({ username: 'matteo', password: '12' }, 'password must be at least 3')
})

test('user with an existing username is not created', async () => {
    await checkInvalidUser({ username: 'root', password: 'segreta123' }, 'username must be unique')
})

after(async () => {
    await mongoose.connection.close()
})