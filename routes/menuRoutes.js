const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');

router.get('/', menuController.getMenu);
router.get('/:id', menuController.getDrinkById);
router.post('/', menuController.addDrink);
router.delete('/:id', menuController.deleteDrink);


module.exports = router;
