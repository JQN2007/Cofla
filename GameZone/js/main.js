  /* ══════════════════════════════════════════════
       BASE DE DATOS LOCAL DE JUEGOS
       Estructura espeja la tabla `juego` de MySQL:
         id_juego, nombre, categoria, precio, stock
    ══════════════════════════════════════════════ */
    const JUEGOS = [
      {
        id_juego: 1,
        nombre: "Minecraft",
        categoria: "Aventura",
        precio: 20000,
        stock: 50,
        emoji: "⛏️",
        badge: "Bestseller",
        desc: "Construí, explorá y sobrevivé en un mundo infinito de bloques. Multijugador incluido.",
        colorClass: "card-cyan",
        catClass: "cat-cyan",
        priceColor: "var(--neon-cyan)",
        btnClass: "btn-cyan",
        imgBg: "#1a1a2e"
      },
      {
        id_juego: 2,
        nombre: "FIFA 26",
        categoria: "Deportes",
        precio: 35000,
        stock: 30,
        emoji: "⚽",
        badge: "Nuevo 2026",
        desc: "El fútbol más realista del mercado. Modo carrera, Ultimate Team y ligas globales.",
        colorClass: "card-pink",
        catClass: "cat-pink",
        priceColor: "var(--neon-pink)",
        btnClass: "btn-pink",
        imgBg: "linear-gradient(135deg,#1a0a1a,#2d0d1a)"
      },
      {
        id_juego: 3,
        nombre: "GTA V",
        categoria: "Acción",
        precio: 28000,
        stock: 3,
        emoji: "🚗",
        badge: "Online",
        desc: "Los Ángeles en toda su gloria. Historia épica y modo online con millones de jugadores.",
        colorClass: "card-green",
        catClass: "cat-green",
        priceColor: "var(--neon-green)",
        btnClass: "btn-green",
        imgBg: "linear-gradient(135deg,#0a1a0a,#0d2d10)"
      },
      {
        id_juego: 4,
        nombre: "Elden Ring",
        categoria: "RPG",
        precio: 42000,
        stock: 15,
        emoji: "⚔️",
        badge: "Game of the Year",
        desc: "Explorá Las Tierras Intermedias en el RPG de acción más premiado de los últimos años.",
        colorClass: "card-purple",
        catClass: "cat-purple",
        priceColor: "var(--neon-purple)",
        btnClass: "btn-purple",
        imgBg: "linear-gradient(135deg,#0f0a1a,#1a0d2d)"
      }
    ];

    /* ══════════════════════════════════════════════
       RENDERIZAR CARDS
    ══════════════════════════════════════════════ */
    function renderCards() {
      const grid = document.getElementById('cards-grid');
      grid.innerHTML = JUEGOS.map(j => {
        const stockLabel = j.stock === 0
          ? '<span class="card-stock low">Sin stock</span>'
          : j.stock <= 5
            ? `<span class="card-stock low">⚠ Solo ${j.stock} disponibles</span>`
            : `<span class="card-stock">✔ En stock (${j.stock})</span>`;
        return `
          <div class="card ${j.colorClass}">
            <div class="card-glow"></div>
            <div class="card-img-wrap" style="background:${j.imgBg}">
              <div class="card-img-placeholder">${j.emoji}</div>
              <div class="card-badge">${j.badge}</div>
            </div>
            <div class="card-body">
              <div class="card-category ${j.catClass}">${j.categoria}</div>
              <div class="card-title">${j.nombre}</div>
              <p class="card-desc">${j.desc}</p>
              ${stockLabel}
              <div class="card-footer">
                <div class="card-price" style="color:${j.priceColor}">$${j.precio.toLocaleString('es-AR')}</div>
                <button class="${'btn-buy ' + j.btnClass}"
                  onclick="addToCart(${j.id_juego})"
                  ${j.stock === 0 ? 'disabled' : ''}>
                  ${j.stock === 0 ? 'Sin stock' : 'Comprar'}
                </button>
              </div>
            </div>
          </div>`;
      }).join('');
    }

    /* ══════════════════════════════════════════════
       CARRITO — localStorage
       Estructura del ítem:
         { id_juego, nombre, precio, cantidad, subtotal }
       Esto mapea directo a la tabla `detalle_compra`
    ══════════════════════════════════════════════ */
    function getCart() {
      try { return JSON.parse(localStorage.getItem('gz_cart')) || []; }
      catch { return []; }
    }
    function saveCart(cart) {
      localStorage.setItem('gz_cart', JSON.stringify(cart));
    }

    function addToCart(id_juego) {
      const juego = JUEGOS.find(j => j.id_juego === id_juego);
      if (!juego || juego.stock === 0) return;
      let cart = getCart();
      const idx = cart.findIndex(i => i.id_juego === id_juego);
      if (idx >= 0) {
        if (cart[idx].cantidad >= juego.stock) {
          showToast('⚠ No hay más stock disponible');
          return;
        }
        cart[idx].cantidad++;
        cart[idx].subtotal = cart[idx].cantidad * cart[idx].precio;
      } else {
        cart.push({
          id_juego: juego.id_juego,
          nombre: juego.nombre,
          precio: juego.precio,
          cantidad: 1,
          subtotal: juego.precio,
          emoji: juego.emoji,
          categoria: juego.categoria
        });
      }
      saveCart(cart);
      updateCartUI();
      showToast(`✔ ${juego.nombre} agregado al carrito`);
    }

    function removeFromCart(id_juego) {
      let cart = getCart().filter(i => i.id_juego !== id_juego);
      saveCart(cart);
      updateCartUI();
      renderCartDrawer();
    }

    function changeQty(id_juego, delta) {
      const juego = JUEGOS.find(j => j.id_juego === id_juego);
      let cart = getCart();
      const idx = cart.findIndex(i => i.id_juego === id_juego);
      if (idx < 0) return;
      cart[idx].cantidad += delta;
      if (cart[idx].cantidad <= 0) { cart.splice(idx, 1); }
      else {
        if (juego && cart[idx].cantidad > juego.stock) {
          cart[idx].cantidad = juego.stock;
          showToast('⚠ Límite de stock alcanzado');
        }
        cart[idx].subtotal = cart[idx].cantidad * cart[idx].precio;
      }
      saveCart(cart);
      updateCartUI();
      renderCartDrawer();
    }

    function clearCart() {
      saveCart([]);
      updateCartUI();
      renderCartDrawer();
      showToast('🗑 Carrito vaciado');
    }

    function updateCartUI() {
      const cart = getCart();
      const total = cart.reduce((s, i) => s + i.cantidad, 0);
      const countEl = document.getElementById('cart-count');
      countEl.textContent = total;
      countEl.classList.toggle('visible', total > 0);
    }

    function renderCartDrawer() {
      const cart = getCart();
      const listEl = document.getElementById('cart-items-list');
      const footerEl = document.getElementById('cart-footer');
      const totalEl = document.getElementById('cart-total');

      if (cart.length === 0) {
        listEl.innerHTML = `
          <div class="cart-empty">
            <div class="cart-empty-icon">🛒</div>
            <p>Tu carrito está vacío.<br>¡Agregá algunos juegos!</p>
          </div>`;
        footerEl.style.display = 'none';
        return;
      }

      listEl.innerHTML = cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-icon">${item.emoji}</div>
          <div class="cart-item-info">
            <div class="cart-item-name">${item.nombre}</div>
            <div class="cart-item-cat">${item.categoria}</div>
            <div class="cart-item-price">$${item.subtotal.toLocaleString('es-AR')}</div>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="changeQty(${item.id_juego},-1)">−</button>
            <span class="qty-num">${item.cantidad}</span>
            <button class="qty-btn" onclick="changeQty(${item.id_juego},1)">+</button>
            <button class="remove-btn" onclick="removeFromCart(${item.id_juego})" title="Quitar">✕</button>
          </div>
        </div>`).join('');

      const total = cart.reduce((s, i) => s + i.subtotal, 0);
      totalEl.textContent = '$' + total.toLocaleString('es-AR');
      footerEl.style.display = 'block';
    }

    /* ══════════════════════════════════════════════
       CHECKOUT — preparar payload para PHP
       Estructura lista para INSERT en detalle_compra
    ══════════════════════════════════════════════ */
    function checkout() {
      const cart = getCart();
      if (cart.length === 0) return;

      /* Payload que iría al servidor PHP:
         POST /api/compra.php
         {
           id_usuario: <session>,
           fecha: "2026-06-25",
           total: 83000,
           detalle: [
             { id_juego: 1, cantidad: 2, subtotal: 40000 },
             { id_juego: 4, cantidad: 1, subtotal: 42000 }
           ]
         }
      */
      const total = cart.reduce((s, i) => s + i.subtotal, 0);
      const payload = {
        id_usuario: null, // se completará con la sesión PHP
        fecha: new Date().toISOString().split('T')[0],
        total: total,
        detalle: cart.map(i => ({
          id_juego: i.id_juego,
          cantidad: i.cantidad,
          subtotal: i.subtotal
        }))
      };

      console.log('[GameZone] Payload para PHP → /api/compra.php:', JSON.stringify(payload, null, 2));
      showToast('✔ Orden lista — conectá con PHP para confirmar');
      // Cuando tengas el backend:
      // fetch('/api/compra.php', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) })
    }

    /* ══════════════════════════════════════════════
       CARRITO DRAWER OPEN/CLOSE
    ══════════════════════════════════════════════ */
    function openCart() {
      renderCartDrawer();
      document.getElementById('cart-overlay').classList.add('open');
      document.getElementById('cart-drawer').classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeCart() {
      document.getElementById('cart-overlay').classList.remove('open');
      document.getElementById('cart-drawer').classList.remove('open');
      document.body.style.overflow = '';
    }

    /* ══════════════════════════════════════════════
       NAVEGACIÓN JS CON SCROLL SUAVE
    ══════════════════════════════════════════════ */
    function scrollToSection(id) {
      const el = document.getElementById(id);
      if (!el) return;
      const headerH = document.querySelector('header').offsetHeight;
      const top = el.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    function navClick(e, id) {
      e.preventDefault();
      scrollToSection(id);
    }
    function mobileNavClick(e, id) {
      e.preventDefault();
      closeMobileMenu();
      setTimeout(() => scrollToSection(id), 260);
    }

    /* ══════════════════════════════════════════════
       HAMBURGER
    ══════════════════════════════════════════════ */
    const hamburgerBtn = document.getElementById('hamburger');
    const navMobile    = document.getElementById('nav-mobile');
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = navMobile.classList.toggle('open');
      hamburgerBtn.classList.toggle('open', isOpen);
      hamburgerBtn.setAttribute('aria-expanded', isOpen);
      navMobile.setAttribute('aria-hidden', !isOpen);
    });
    function closeMobileMenu() {
      navMobile.classList.remove('open');
      hamburgerBtn.classList.remove('open');
      hamburgerBtn.setAttribute('aria-expanded', false);
      navMobile.setAttribute('aria-hidden', true);
    }

    /* ══════════════════════════════════════════════
       FAQ ACCORDION
    ══════════════════════════════════════════════ */
    function toggleFaq(btn) {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    }

    /* ══════════════════════════════════════════════
       TOAST
    ══════════════════════════════════════════════ */
    let toastTimer;
    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
    }

    /* ══════════════════════════════════════════════
       INIT
    ══════════════════════════════════════════════ */
    renderCards();
    updateCartUI();