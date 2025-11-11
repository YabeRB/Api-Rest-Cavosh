const fs = require('fs-extra');
const path = require('path');
const menuPath = path.join(__dirname, '../data/menu.json');
const orderPath = path.join(__dirname, '../data/orders.json');

exports.getOrders = async (req, res) => {
    const orders = await fs.readJson(orderPath);
    res.json(orders);
};

exports.getOrderById = async (req, res) => {
    const orders = await fs.readJson(orderPath);
    const order = orders.find(o => o.id === parseInt(req.params.id));
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado' });
    res.json(order);
};

exports.createOrder = async (req, res) => {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Debes enviar al menos un item válido en el pedido' });
    }

    const menu = await fs.readJson(menuPath);
    const orders = await fs.readJson(orderPath);

    const invalidItems = items.filter(i => !menu.some(d => d.id === i.drinkId));
    if (invalidItems.length > 0) {
    return res.status(400).json({
        error: 'Uno o más drinkId no existen en el menú',
        invalidDrinkIds: invalidItems.map(i => i.drinkId)
    });
    }

    const invalidQty = items.some(i => !i.quantity || i.quantity <= 0);
    if (invalidQty) {
    return res.status(400).json({
        error: 'Todos los items deben tener una cantidad mayor que 0'
    });
    }

    const newId = orders.length > 0
    ? Math.max(...orders.map(o => o.id)) + 1
    : 1;

    const order = {
    id: newId,
    status: 'Pendiente',
    items: items.map(item => {
        const drink = menu.find(d => d.id === item.drinkId);
        return {
            drinkId: item.drinkId,
            name: drink.name,quantity: item.quantity,
            customizations: item.customizations || [],
            price: drink.price * item.quantity
        };
    }),
    total: items.reduce((sum, item) => {
        const drink = menu.find(d => d.id === item.drinkId);
        return sum + (drink.price * item.quantity);
    }, 0)
    };

    orders.push(order);
    await fs.writeJson(orderPath, orders, { spaces: 2 });

    res.status(201).json({
    message: 'Pedido creado correctamente',
    order
    });

    orders.push(order);
    await fs.writeJson(orderPath, orders, { spaces: 2 });

    res.status(201).json({
    message: 'Pedido creado correctamente',
    order
    });
};


exports.updateOrder = async (req, res) => {
    const orders = await fs.readJson(orderPath);
    const order = orders.find(o => o.id === parseInt(req.params.id));
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado' });

    order.status = req.body.status || order.status;
    await fs.writeJson(orderPath, orders, { spaces: 2 });

    res.json(order);
};

exports.deleteOrder = async (req, res) => {
    let orders = await fs.readJson(orderPath);
    const orderId = parseInt(req.params.id);

    const index = orders.findIndex(o => o.id === orderId);
    if (index === -1) {
    return res.status(404).json({ error: `El pedido con ID ${orderId} no existe` });
    }

    const deletedOrder = orders.splice(index, 1)[0];
    await fs.writeJson(orderPath, orders, { spaces: 2 });

    res.json({
    message: `Pedido con ID ${orderId} eliminado correctamente`,
    deletedOrder
    });
};

