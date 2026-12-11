const blogsRouter = require('express').Router();
const Blog = require('../models/blog.js');

const User = require('../models/user.js');
const jwt = require('jsonwebtoken');

blogsRouter.get('/', async (request, response, next) => {
  try {
    const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 });
    response.json(blogs);
  } catch (error) {
    next(error);
  }
});

blogsRouter.post('/', async (request, response) => {
  const body = request.body;
  const userByToken = request.user;

  if (!userByToken) {
    return response.status(401).json({ error: 'token missing' });
  }

  if (!userByToken.id) {
    return response.status(401).json({ error: 'token invalid' });
  }

  const user = await User.findById(userByToken.id); 
  if (!user) {
    console.log('el id enviado en el token no existe en la db!');
    return response.status(401).send({ error: 'user not found' });
  }

  const newBlog = {
    ...body,
    user: user._id,
  };

  const blog = new Blog(newBlog);

  const savedBlog = await blog.save();
  await savedBlog.populate('user', { username: 1, name: 1 });

  user.blogs = user.blogs.concat(savedBlog._id);
  await user.save();

  response.status(201).json(savedBlog);
});

blogsRouter.delete('/:id', async (request, response) => {
  const id = request.params.id;
  console.log(request.user);
  if (request.user === null) return response.status(401).json({ error: 'token missing!' });
  const userByToken = request.user;
  if (!userByToken.id) {
    return response.status(401).json({ error: 'token invalid' });
  }

  const user = await User.findById(userByToken.id); //usuario de la db que coincide con el token

  const blogToDelete = await Blog.findById(id); //blog de la db

  // para los casos en los que el blog no tiene dueño, lo borramos sin importar que usuario
  if (!blogToDelete.user) {
    await Blog.findByIdAndDelete(id);
    return response.status(204).end();
  }

  if (blogToDelete.user.toString() === user._id.toString()) {
    await Blog.findByIdAndDelete(id);
    response.status(204).end();
  } else {
    response.status(403).end();
  }

});

blogsRouter.put('/:id', async (request, response, next) => {
  const newBlog = {
    title: request.body.title,
    author: request.body.author,
    url: request.body.url,
    likes: request.body.likes,
    author: request.body.author,
  };

  try {
    const updatedBlog = await Blog.findByIdAndUpdate(request.params.id, newBlog, { returnDocument: 'after' }).populate('user', { username: 1, name: 1 });
    response.json(updatedBlog);
  } catch (error) {
    next(error);
  }
})

module.exports = blogsRouter;
