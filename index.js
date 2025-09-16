require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dns = require("node:dns");
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

// Array to store urls
const urls = [];

// Check if url is valid
async function isValidUrl(url) {
  console.log(url);
  try {
    await lookup(url.hostname);
    return true;
  } catch {
    return false;
  }
}

// Post short url
app.post('/api/shorturl', bodyParser.urlencoded({extended: false}), (req,res) => {
  const url = new URL(req.body.url);
  if (isValidUrl(url) && (url.protocol == "http:" || url.protocol == "https:")) {
    res.json({original_url: url, short_url: urls.length});
    urls.push(url.toString());
  } else {
    res.json({error: 'invalid url'});
  }
});

// Get original url and redirect
app.get('/api/shorturl/:urlId', (req,res) => {
  const urlId = req.params.urlId;
  if (Number(urlId) < urls.length) {
    res.redirect(urls[urlId]);
  }
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
