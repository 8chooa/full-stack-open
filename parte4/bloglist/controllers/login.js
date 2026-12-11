const loginRouter = require('express').Router();
const User = require('../models/user');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

loginRouter.post('/', async (request, response) => {
  const { username, password } = request.body;
  
  const user = await User.findOne({ username });
  const correctPassword = user === null ? false : await bcrypt.compare(password, user.passwordHash);
  //⬆️ evaluamos con null pq si un documento no existe mongoose devuelve null.
  
  if (!(correctPassword && user)) {
    return response.status(401).json({ error: 'invalid username or password' });
  }

  const userForToken = {
    username: user.username,
    id: user._id,
  };

  const token = jwt.sign(userForToken, process.env.SECRET);
  
  response.status(200).json({ token, username: user.username, name: user.name, id: user.id });
});

module.exports = loginRouter;