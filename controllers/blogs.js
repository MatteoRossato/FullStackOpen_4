const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')

//manda richiesta per lista di tutti i blog
blogsRouter.get('/', async (request, response) => {
    const blogs = await Blog.find({}).populate('user', {username: 1, name: 1})
    response.json(blogs)
})

//richiesta di POST, crea nuovo blog e lo salvi nel database
blogsRouter.post('/', async (request, response) => {
    const user = await User.findOne({})
    if (!user) {
        return response.status(400).json({error: 'create a user first'})
    }

    const blog = new Blog({...request.body, user: user._id})
    const savedBlog = await blog.save()

    user.blogs = user.blogs.concat(savedBlog._id)
    await user.save()

    response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', async (request, response) => {
    await Blog.findByIdAndDelete(request.params.id)
    response.status(204).end()
})

//modifica un blog esistente
blogsRouter.put('/:id', async (request, response) => {
    const { title, author, url, likes } = request.body

    const blog = await Blog.findById(request.params.id)
    if (!blog) {
        return response.status(404).end()
    }

    blog.title = title
    blog.author = author
    blog.url = url
    blog.likes = likes

    const updatedBlog = await blog.save()
    response.json(updatedBlog)
})

module.exports = blogsRouter