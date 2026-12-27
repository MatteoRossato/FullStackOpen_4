const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const { userExtractor } = require('../utils/middleware')

//manda richiesta per lista di tutti i blog
blogsRouter.get('/', async (request, response) => {
    const blogs = await Blog.find({}).populate('user', {username: 1, name: 1})
    response.json(blogs)
})

//richiesta di POST, crea nuovo blog e lo salvi nel database
blogsRouter.post('/', userExtractor, async (request, response) => {
    const user = request.user

    const blog = new Blog({...request.body, user: user._id})
    const savedBlog = await blog.save()

    user.blogs = user.blogs.concat(savedBlog._id)
    await user.save()

    response.status(201).json(savedBlog)
})

//cancella un blog, solo se chi lo chiede è il creatore
blogsRouter.delete('/:id', userExtractor, async (request, response) => {
    const user = request.user

    const blog = await Blog.findById(request.params.id)
    if (!blog) {
        return response.status(404).end()
    }

    if (!blog.user || blog.user.toString() !== user._id.toString()) {
        return response.status(403).json({error: 'only the creator can delete a blog'})
    }

    await blog.deleteOne()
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