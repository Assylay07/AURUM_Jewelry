const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, index: true }, // Индекс для поиска [cite: 35]
    price: { type: Number, required: true },
    category: String, // Кольца, Серьги и т.д.
    stock: { type: Number, default: 10 },
    // Вложенная модель (Embedded Data Model) 
    specs: {
        metal: String,
        stone: String,
        weight: Number
    },
    reviews: [{ user: String, comment: String, rating: Number }]
});

// Составной индекс для оптимизации фильтрации [cite: 35]
productSchema.index({ category: 1, price: 1 });

module.exports = mongoose.model('Product', productSchema);