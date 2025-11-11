const fs = require('fs-extra');
const path = require('path');
const menuPath = path.join(__dirname, '../data/menu.json');

exports.getMenu = async (req, res) => {
    const menu = await fs.readJson(menuPath);
    res.json(menu);
};

exports.getDrinkById = async (req, res) => {
    const menu = await fs.readJson(menuPath);
    const drink = menu.find(d => d.id === parseInt(req.params.id));
    if (!drink) return res.status(404).json({ error: 'Bebida no encontrada' });
    res.json(drink);
};

exports.addDrink = async (req, res) => {
    const { name, price, customizations } = req.body;

    if (!name || !price) {
    return res.status(400).json({ error: 'El nombre y el precio son obligatorios' });
    }

    const menu = await fs.readJson(menuPath);

    const exists = menu.some(d => d.name.toLowerCase() === name.toLowerCase());
    if (exists) {
        return res.status(400).json({ error: 'Esta bebida ya existe en el menú' });
    }

    const newId = menu.length > 0 ? menu[menu.length - 1].id + 1 : 1;

    const newDrink = {
    id: newId,
    name,
    price,
    customizations: customizations || []
    };

    menu.push(newDrink);
    await fs.writeJson(menuPath, menu, { spaces: 2 });

    res.status(201).json({ message: 'Nueva bebida agregada correctamente', drink: newDrink });
};

exports.deleteDrink = async (req, res) => {
    let menu = await fs.readJson(menuPath);
    const drinkId = parseInt(req.params.id);

    const index = menu.findIndex(d => d.id === drinkId);
    if (index === -1) {
    return res.status(404).json({ error: `La bebida con ID ${drinkId} no existe` });
    }

    const deletedDrink = menu.splice(index, 1)[0];
    await fs.writeJson(menuPath, menu, { spaces: 2 });

    res.json({
    message: `Bebida con ID ${drinkId} eliminada correctamente`,
    deletedDrink
    });
};

