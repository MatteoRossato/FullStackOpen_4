const Blog = require('../models/blog')
const User = require('../models/user')
const initialBlogs = [
    {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7,
  },
  {
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
    likes: 5,
  },
]

const blogsInDb = async() => {
    const blogs = await Blog.find({})
    return blogs.map(blog => blog.toJSON())
}

const nonExistingId = async() => {
    const blog = new Blog({ title: 'willremovethissoon', url: 'http://example.com' })
    await blog.save()
    await blog.deleteOne()

    return blog._id.toString()
}

const userInDb = async() => {
  const user = await User.find({})
  return user.map(user => user.toJSON())
}

module.exports = {initialBlogs, blogsInDb, nonExistingId, userInDb}