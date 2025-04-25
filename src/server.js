import express from 'express';
import webpack from 'webpack'; 
import webpackDevMiddleware from 'webpack-dev-middleware';
import webpackConfig from '../webpack.config';

// initialzing packages
const app = express();

// settings
const PORT = process.env.PORT || 3000;

// middlewares
app.use(webpackDevMiddleware(webpack(webpackConfig)));

// routes
app.get('/', (req, res) => {
     res.send('Hello word')
}); 

app.get('/api', (req, res) => {
    res.json({ api: 'Works!' });
});

// start the server
app.listen(PORT, () => {
  console.log('Server on port', PORT);
});