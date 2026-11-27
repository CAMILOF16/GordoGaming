// Catálogo recibido de Django y SQLite.
        const gamesData = JSON.parse(document.getElementById("juegos-data").textContent);
        function escapeHTML(value) {
            return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"})[ch]);
        }

        // Estado de la aplicación
        let currentGenre = "Todos";
        let searchQuery = "";
        let cart = [];

        // Referencias DOM
        const gamesGrid = document.getElementById("games-grid");
        const emptyState = document.getElementById("empty-state");
        const gamesCount = document.getElementById("games-count");
        const searchInput = document.getElementById("search-input");
        const genreButtons = document.querySelectorAll(".genre-btn");

        // Renderizar tarjetas de videojuegos
        function renderGames() {
            const filtered = gamesData.filter(game => {
                const matchesGenre = currentGenre === "Todos" || game.genre === currentGenre;
                const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                      game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                      game.genre.toLowerCase().includes(searchQuery.toLowerCase());
                return matchesGenre && matchesSearch;
            });

            gamesCount.textContent = filtered.length;

            if (filtered.length === 0) {
                gamesGrid.innerHTML = "";
                emptyState.classList.remove("hidden");
                return;
            }

            emptyState.classList.add("hidden");

            gamesGrid.innerHTML = filtered.map(game => `
                <article class="bg-steam-card hover:bg-steam-cardHover border border-slate-800/90 hover:border-cyan-500/40 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-lg group">
                    <div>
                        <!-- Portada Estilizada -->
                        <div class="relative h-40 bg-gradient-to-br ${escapeHTML(game.gradient)} p-5 flex flex-col items-center justify-center overflow-hidden">
                            ${game.cover ? `<img src="${escapeHTML(game.cover)}" alt="${escapeHTML(game.title)}" class="absolute inset-0 w-full h-full object-cover" loading="lazy">` : ''}
                            <div class="absolute inset-0 bg-black/20 group-hover:bg-transparent transition"></div>
                            <!-- Etiqueta Género -->
                            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md border border-white/10 text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
                                ${escapeHTML(game.genre)}
                            </span>
                            <!-- Etiqueta Descuento -->
                            <span class="absolute top-3 right-3 px-2 py-0.5 rounded-lg bg-steam-greenBg text-steam-green font-gamer font-bold text-sm border border-lime-500/30">
                                -${game.discount}%
                            </span>
                            <!-- Icono Temático -->
                            <div class="${game.cover ? 'hidden' : ''} w-16 h-16 rounded-2xl bg-slate-950/50 backdrop-blur-sm border border-white/15 flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform duration-300">
                                <i data-lucide="${escapeHTML(game.icon)}" class="w-8 h-8"></i>
                            </div>
                        </div>

                        <!-- Contenido de la Tarjeta -->
                        <div class="p-5">
                            <div class="mb-1">
                                <span class="text-[11px] font-semibold uppercase tracking-widest text-purple-400">Edición Parodia</span>
                                <h3 class="font-gamer text-2xl font-bold text-white group-hover:text-cyan-400 transition-colors leading-tight">
                                    ${escapeHTML(game.title)}
                                </h3>
                            </div>
                            <p class="text-slate-400 text-xs sm:text-sm leading-relaxed mt-2 line-clamp-3">
                                ${escapeHTML(game.description)}
                            </p>
                        </div>
                    </div>

                    <!-- Footer con Precio y Botón -->
                    <div class="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-slate-800/60 mt-auto">
                        <div>
                            <span class="block text-[11px] text-slate-500 line-through">$${game.originalPrice.toFixed(2)} USD</span>
                            <span class="text-base font-extrabold ${game.price === 0 ? 'text-emerald-400' : 'text-white'}">
                                ${game.price === 0 ? 'GRATIS' : '$' + game.price.toFixed(2) + ' USD'}
                            </span>
                        </div>

                        <button onclick="addToCart(${game.id})" class="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-gradient-to-r hover:from-cyan-500 hover:to-purple-600 text-cyan-300 hover:text-white border border-cyan-500/30 hover:border-transparent font-bold text-xs transition-all active:scale-95">
                            <i data-lucide="plus" class="w-4 h-4"></i>
                            <span>Añadir al carrito</span>
                        </button>
                    </div>
                </article>
            `).join("");

            // Re-inicializar iconos de Lucide
            if (window.lucide) lucide.createIcons();
        }

        // Eventos de Filtro por Género
        genreButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                genreButtons.forEach(b => {
                    b.classList.remove("bg-cyan-500", "text-slate-950", "shadow-md", "shadow-cyan-500/20");
                    b.classList.add("bg-slate-800/80", "text-slate-300", "border", "border-slate-700/70");
                });
                btn.classList.remove("bg-slate-800/80", "text-slate-300", "border", "border-slate-700/70");
                btn.classList.add("bg-cyan-500", "text-slate-950", "shadow-md", "shadow-cyan-500/20");

                currentGenre = btn.getAttribute("data-genre");
                renderGames();
            });
        });

        // Evento de Búsqueda en Tiempo Real
        searchInput.addEventListener("input", (e) => {
            searchQuery = e.target.value;
            renderGames();
        });

        // Resetear filtros
        function resetFilters() {
            currentGenre = "Todos";
            searchQuery = "";
            searchInput.value = "";
            genreButtons.forEach(b => {
                if (b.getAttribute("data-genre") === "Todos") {
                    b.click();
                }
            });
            renderGames();
        }

        // ==================== FUNCIONES DEL CARRITO ====================

        function toggleCart() {
            const drawer = document.getElementById("cart-drawer");
            const backdrop = document.getElementById("cart-backdrop");
            const isClosed = drawer.classList.contains("translate-x-full");

            if (isClosed) {
                drawer.classList.remove("translate-x-full");
                backdrop.classList.remove("hidden");
            } else {
                drawer.classList.add("translate-x-full");
                backdrop.classList.add("hidden");
            }
        }

        function addToCart(gameId) {
            const game = gamesData.find(g => g.id === gameId);
            if (!game) return;

            const existingItem = cart.find(item => item.id === gameId);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ ...game, quantity: 1 });
            }

            updateCartUI();
            showToast(game.title);
        }

        function updateQuantity(gameId, delta) {
            const itemIndex = cart.findIndex(item => item.id === gameId);
            if (itemIndex === -1) return;

            cart[itemIndex].quantity += delta;
            if (cart[itemIndex].quantity <= 0) {
                cart.splice(itemIndex, 1);
            }
            updateCartUI();
        }

        function removeFromCart(gameId) {
            cart = cart.filter(item => item.id !== gameId);
            updateCartUI();
        }

        function updateCartUI() {
            const container = document.getElementById("cart-items-container");
            const badgeDesktop = document.getElementById("cart-badge-desktop");
            const badgeMobile = document.getElementById("cart-badge-mobile");
            const subtotalEl = document.getElementById("cart-subtotal");
            const totalEl = document.getElementById("cart-total");
            const checkoutBtn = document.getElementById("checkout-btn");

            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

            badgeDesktop.textContent = totalItems;
            badgeMobile.textContent = totalItems;
            subtotalEl.textContent = `$${totalAmount.toFixed(2)} USD`;
            totalEl.textContent = `$${totalAmount.toFixed(2)} USD`;

            if (cart.length === 0) {
                checkoutBtn.disabled = true;
                container.innerHTML = `
                    <div class="h-full flex flex-col items-center justify-center text-center py-12">
                        <div class="w-16 h-16 rounded-2xl bg-slate-800/80 flex items-center justify-center text-slate-500 mb-3">
                            <i data-lucide="shopping-bag" class="w-8 h-8"></i>
                        </div>
                        <p class="font-bold text-slate-300">Tu carrito está más vacío que tu billetera</p>
                        <p class="text-xs text-slate-500 mt-1 max-w-xs">Explora el catálogo y añade tus juegos parodia favoritos.</p>
                    </div>
                `;
                if (window.lucide) lucide.createIcons();
                return;
            }

            checkoutBtn.disabled = false;

            container.innerHTML = cart.map(item => `
                <div class="bg-slate-800/70 border border-slate-700/70 rounded-xl p-3.5 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                        <div class="w-11 h-11 rounded-lg bg-gradient-to-br ${escapeHTML(item.gradient)} flex items-center justify-center text-white shrink-0">
                            <i data-lucide="${escapeHTML(item.icon)}" class="w-5 h-5"></i>
                        </div>
                        <div class="truncate">
                            <h4 class="font-bold text-sm text-white truncate">${escapeHTML(item.title)}</h4>
                            <p class="text-xs text-cyan-400 font-semibold">
                                ${item.price === 0 ? 'GRATIS' : '$' + (item.price * item.quantity).toFixed(2) + ' USD'}
                            </p>
                        </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                        <div class="flex items-center bg-slate-900 rounded-lg border border-slate-700">
                            <button onclick="updateQuantity(${item.id}, -1)" class="px-2 py-1 text-slate-400 hover:text-white text-xs font-bold">-</button>
                            <span class="px-2 text-xs font-bold text-white">${item.quantity}</span>
                            <button onclick="updateQuantity(${item.id}, 1)" class="px-2 py-1 text-slate-400 hover:text-white text-xs font-bold">+</button>
                        </div>
                        <button onclick="removeFromCart(${item.id})" class="p-1.5 text-slate-400 hover:text-rose-400 transition" title="Eliminar">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>
            `).join("");

            if (window.lucide) lucide.createIcons();
        }

        // Toast Notification
        let toastTimeout;
        function showToast(gameTitle) {
            const toast = document.getElementById("toast");
            const toastText = document.getElementById("toast-text");
            toastText.textContent = `"${gameTitle}" se agregó a tu carrito.`;

            toast.classList.remove("translate-y-20", "opacity-0");
            clearTimeout(toastTimeout);
            toastTimeout = setTimeout(() => {
                toast.classList.add("translate-y-20", "opacity-0");
            }, 2500);
        }

        // Simular Checkout
        function processCheckout() {
            if (cart.length === 0) return;
            const totalGames = cart.reduce((sum, item) => sum + item.quantity, 0);
            const modal = document.getElementById("success-modal");
            const msg = document.getElementById("success-message");

            msg.innerHTML = `Has adquirido <span class="text-cyan-400 font-bold">${totalGames} copia(s)</span> de joyas parodia. Ya puedes instalarlas en tu disco duro imaginario y perder todas tus rankeds con estilo.`;

            toggleCart();
            cart = [];
            updateCartUI();

            modal.classList.remove("hidden");
            modal.classList.add("flex");
        }

        function closeSuccessModal() {
            const modal = document.getElementById("success-modal");
            modal.classList.add("hidden");
            modal.classList.remove("flex");
        }

        // Inicialización
        window.addEventListener("DOMContentLoaded", () => {
            renderGames();
            updateCartUI();
            if (window.lucide) lucide.createIcons();
        });
