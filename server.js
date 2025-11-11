const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const PORT = 3000;

app.use(bodyParser.json());

// Rutas
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
app.use('/menu', menuRoutes);
app.use('/orders', orderRoutes);

// Servidor
app.listen(PORT, () => {
    console.log(`API de Cavosh Café corriendo en http://localhost:${PORT}`);
});
