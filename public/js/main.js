const app = {
    // 1. Каталог товаров (shop.html)
    loadCatalog: async () => {
        const searchInput = document.getElementById('search');
        
        if (searchInput && !searchInput.dataset.listened) {
            searchInput.addEventListener('input', () => app.loadCatalog());
            searchInput.dataset.listened = "true";
        }

        const query = searchInput && searchInput.value ? `?name=${searchInput.value}` : '';
        const res = await fetch(`/api/products${query}`);
        const data = await res.json();
        const grid = document.getElementById('product-grid');
        
        if (grid) {
            grid.innerHTML = data.map(p => `
                <div class="card" style="display: flex; flex-direction: column; gap: 15px; padding: 20px; border: 1px solid #eee; border-radius: 12px; transition: transform 0.2s;">
                    <h3 style="color: #333; margin: 0; font-family: 'Playfair Display', serif;">${p.name}</h3>
                    <p class="price" style="color: #C5A059; font-weight: bold; font-size: 1.3rem; margin: 5px 0;">$${p.price}</p>
                    
                    <div style="display: flex; gap: 10px; width: 100%;">
                        <button class="btn-gold" onclick="app.addToWishlist('${p._id}')" 
                            style="flex: 1; padding: 12px 0; cursor: pointer; border-radius: 4px; font-size: 0.9rem;">
                            ❤ Wishlist
                        </button>
                        
                        <a href="product.html?id=${p._id}" class="btn-gold" 
                            style="flex: 1; background: black; color: white; text-align: center; text-decoration: none; padding: 12px 0; border-radius: 4px; font-size: 0.9rem;">
                            Details
                        </a>
                    </div>
                </div>
            `).join('');
        }
    },

    // 2. Добавление в Wishlist
    addToWishlist: async (id) => {
        const res = await fetch(`/api/wishlist/${id}`, { method: 'POST' });
        if (res.ok) alert("Added to MongoDB Wishlist!");
    },

    // 3. Оформление заказа (cart.html)
    checkout: async () => {
        const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ totalAmount: 2000 }) 
        });
        if (res.ok) {
            alert("Order placed successfully!");
            location.href = 'profile.html';
        }
    },

    // 4. Добавление товара (Admin)
    addItem: async () => {
        const name = document.getElementById('new-name').value;
        const price = document.getElementById('new-price').value;
        if(!name || !price) return alert("Fill all fields");

        const res = await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                name, 
                price: Number(price), 
                category: "Luxury", 
                stock: 10,
                specs: {metal: "Gold", stone: "Diamond"} 
            })
        });
        if (res.ok) {
            alert("Product added to Database!");
            location.reload();
        }
    },

    // 5. Загрузка статистики (admin.html)
    loadAdminStats: async () => {
        const resStats = await fetch('/api/stats/categories');
        const stats = await resStats.json();
        const statsContainer = document.getElementById('agg-stats');
        if (statsContainer) {
            statsContainer.innerHTML = stats.map(s => 
                `<div class="stats-item" style="color: #fcfcfc;">${s._id}: Avg $${Math.round(s.avgPrice)}</div>`
            ).join('');
        }

        const resRev = await fetch('/api/stats/revenue');
        const rev = await resRev.json();
        const revContainer = document.getElementById('revenue-stats');
        if (revContainer) {
            revContainer.innerHTML = `
                <div class="stat-card" style="background:#C5A059; color:black; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                    <h3>Total Revenue: $${rev.totalRevenue}</h3>
                    <p>Orders count: ${rev.count}</p>
                </div>
            `;
        }
    },

    // 6. Загрузка профиля (profile.html)
    loadProfile: async () => {
        const res = await fetch('/api/user/me');
        const user = await res.json();
        const profileContainer = document.getElementById('profile-data');
        if (profileContainer) {
            profileContainer.innerHTML = `
                <div class="profile-box" style="color: #333;">
                    <h2>${user.username}'s Collection</h2>
                    <div class="grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; margin-top:20px;">
                        ${user.wishlist.map(i => `
                            <div class="card" style="border: 1px solid #ddd; padding: 15px; border-radius: 8px;">
                                <h4 style="margin: 0;">${i.name}</h4>
                                <p style="color: #C5A059; font-weight: bold;">$${i.price}</p>
                            </div>
                        `).join('') || '<p>Wishlist is empty</p>'}
                    </div>
                </div>
            `;
        }
    },

    // 7. Детали товара (product.html)
    loadProductDetail: async () => {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        if (!id) return;

        try {
            const res = await fetch(`/api/products/${id}`);
            const p = await res.json();
            
            const metal = (p.specs && p.specs.metal) ? p.specs.metal : "Gold";
            const stone = (p.specs && p.specs.stone) ? p.specs.stone : "Diamond";

            const detailContainer = document.getElementById('product-detail-view');
            if (detailContainer) {
                detailContainer.innerHTML = `
                    <div class="card" style="text-align: center; padding: 40px; background: white; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                        <h1 style="color: #222; margin-bottom: 10px;">${p.name}</h1>
                        <p class="price" style="font-size: 28px; color: #C5A059; font-weight: bold;">$${p.price}</p>
                        
                        <div style="text-align: left; margin: 30px 0; padding: 20px; background: #fdfdfd; border: 1px solid #eee; border-radius: 8px; color: #444;">
                            <p style="margin: 8px 0;"><strong>Metal:</strong> ${metal}</p>
                            <p style="margin: 8px 0;"><strong>Stone:</strong> ${stone}</p>
                            <p style="margin: 8px 0;"><strong>Stock Available:</strong> ${p.stock} units</p>
                        </div>
                        
                        <button class="btn-gold" style="width: 100%; padding: 18px; font-size: 1.1rem; cursor: pointer;" onclick="app.buyProduct('${p._id}')">Place Order Now</button>
                    </div>
                `;
            }
        } catch (err) { console.error(err); }
    },

    // 8. Покупка
    buyProduct: async (id) => {
        const res = await fetch(`/api/products/${id}/buy`, { method: 'PATCH' });
        if(res.ok) {
            await fetch('/api/orders', { method: 'POST' }); 
            alert("Success! Order placed.");
            location.href = 'admin.html';
        }
    }
};