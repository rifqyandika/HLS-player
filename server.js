const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const port = 3000;
const indexRouter = require('./src/routes/index');
const path = require('path');

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use("/hls", express.static(path.join(__dirname, "storage/hls")));
app.use('/', indexRouter);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
