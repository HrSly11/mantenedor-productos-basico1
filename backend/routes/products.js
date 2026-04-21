const express = require("express");
const controller = require("../controllers/productController");

const router = express.Router();

router.get("/stats", controller.getDashboardMetrics);
router.get("/categorias", controller.getCategoryList);
router.get("/", controller.getAllProducts);
router.get("/:id", controller.getProductById);
router.post("/", controller.createProduct);
router.put("/:id", controller.updateProduct);
router.delete("/:id", controller.deleteProduct);

module.exports = router;
