// Data kelas online Microsoft Office.
const products = [
    {
        id: 1,
        name: "Microsoft Word: Dokumen Profesional",
        category: "word",
        label: "MICROSOFT WORD",
        description: "Pelajari cara membuat, mengatur, dan memformat dokumen yang rapi untuk tugas maupun kebutuhan kerja.",
        duration: "4 jam belajar",
        level: "Pemula",
        price: 99000,
        image: "assets/images/kelas-word.jpg"
    },
    {
        id: 2,
        name: "Microsoft Excel: Olah Data Praktis",
        category: "excel",
        label: "MICROSOFT EXCEL",
        description: "Kenali rumus dasar, fungsi penting, tabel, dan visualisasi data agar pekerjaan lebih efisien.",
        duration: "6 jam belajar",
        level: "Dasar–Menengah",
        price: 129000,
        image: "assets/images/kelas-excel.jpg"
    },
    {
        id: 3,
        name: "Microsoft PowerPoint: Presentasi Menarik",
        category: "powerpoint",
        label: "MICROSOFT POWERPOINT",
        description: "Susun slide yang komunikatif, gunakan tata letak yang tepat, dan sampaikan ide dengan percaya diri.",
        duration: "3 jam belajar",
        level: "Pemula",
        price: 89000,
        image: "assets/images/kelas-powerpoint.jpg"
    }
];

// Keranjang disimpan di browser agar tetap ada saat halaman berpindah.
let cart = JSON.parse(localStorage.getItem("uts_cart")) || [];

function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(amount);
}

function saveCart() {
    localStorage.setItem("uts_cart", JSON.stringify(cart));
    updateCartBadge();
    renderCart();
}

function renderProducts(data) {
    const productList = document.getElementById("product-list");
    if (!productList) return;

    productList.innerHTML = "";
    if (data.length === 0) {
        productList.innerHTML = '<p class="empty-result">Kelas tidak ditemukan. Coba kata kunci lainnya.</p>';
        return;
    }

    data.forEach((item) => {
        const card = document.createElement("article");
        card.className = "product-card";
        card.innerHTML = `
            <img class="course-image" src="${item.image}" alt="${item.label} — suasana belajar menggunakan laptop" loading="lazy">
            <div class="course-content">
                <span class="course-tag">${item.label}</span>
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="course-meta"><span>◷ ${item.duration}</span><span>◎ ${item.level}</span></div>
                <div class="course-bottom">
                    <strong class="course-price">${formatRupiah(item.price)}</strong>
                    <button class="btn-primary" type="button" onclick="addToCart(${item.id})">Pilih kelas <span>+</span></button>
                </div>
            </div>`;
        productList.appendChild(card);
    });
}

function addToCart(productId) {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    const existingItem = cart.find((item) => item.id === productId);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    saveCart();
    alert(`${product.name} berhasil ditambahkan ke daftar kelas pilihan.`);
}

function updateCartBadge() {
    const badge = document.getElementById("cart-count");
    if (badge) {
        const totalQuantity = cart.reduce((total, item) => total + item.qty, 0);
        badge.textContent = totalQuantity;
    }
}

const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");

function filterProducts() {
    if (!searchInput || !categoryFilter) return;
    const keyword = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const filteredData = products.filter((item) => {
        const matchesKeyword = `${item.name} ${item.description} ${item.label}`.toLowerCase().includes(keyword);
        const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
        return matchesKeyword && matchesCategory;
    });
    renderProducts(filteredData);
}

if (searchInput && categoryFilter) {
    searchInput.addEventListener("input", filterProducts);
    categoryFilter.addEventListener("change", filterProducts);
}

function changeQuantity(productId, change) {
    const item = cart.find((product) => product.id === productId);
    if (!item) return;
    item.qty += change;
    if (item.qty <= 0) {
        cart = cart.filter((product) => product.id !== productId);
    }
    saveCart();
}

function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
}

function renderCart() {
    const cartContainer = document.getElementById("cart-items-container");
    if (!cartContainer) return;

    const subtotalElement = document.getElementById("cart-subtotal");
    const discountElement = document.getElementById("cart-discount");
    const totalElement = document.getElementById("cart-total");

    if (cart.length === 0) {
        cartContainer.innerHTML = '<p class="empty-cart">Belum ada kelas yang dipilih. Silakan pilih kelas dari halaman Beranda.</p>';
        subtotalElement.textContent = formatRupiah(0);
        discountElement.textContent = formatRupiah(0);
        totalElement.textContent = formatRupiah(0);
        return;
    }

    cartContainer.innerHTML = "";
    cart.forEach((item) => {
        const row = document.createElement("article");
        row.className = "cart-item";
        row.innerHTML = `
            <div><h4>${item.name}</h4><small>${formatRupiah(item.price)} · ${item.qty} kelas</small></div>
            <div class="cart-item-actions">
                <button class="qty-btn" type="button" aria-label="Kurangi jumlah" onclick="changeQuantity(${item.id}, -1)">−</button>
                <strong>${item.qty}</strong>
                <button class="qty-btn" type="button" aria-label="Tambah jumlah" onclick="changeQuantity(${item.id}, 1)">+</button>
                <button class="remove-btn" type="button" onclick="removeFromCart(${item.id})">Hapus</button>
            </div>`;
        cartContainer.appendChild(row);
    });

    const subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);
    const discount = subtotal >= 250000 ? subtotal * 0.1 : 0;
    subtotalElement.textContent = formatRupiah(subtotal);
    discountElement.textContent = formatRupiah(discount);
    totalElement.textContent = formatRupiah(subtotal - discount);
}

const checkoutForm = document.getElementById("checkout-form");
if (checkoutForm) {
    checkoutForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = document.getElementById("customer-name").value.trim();
        const email = document.getElementById("customer-email").value.trim();
        const phone = document.getElementById("customer-phone").value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneDigits = phone.replace(/\D/g, "");

        document.getElementById("error-name").textContent = name ? "" : "Nama lengkap wajib diisi.";
        document.getElementById("error-email").textContent = emailPattern.test(email) ? "" : "Masukkan alamat email yang valid.";
        document.getElementById("error-phone").textContent = phoneDigits.length >= 10 ? "" : "Nomor WhatsApp minimal 10 angka.";
        document.getElementById("error-address").textContent = "";

        if (cart.length === 0) {
            alert("Pilih minimal satu kelas sebelum mengirim pendaftaran.");
            return;
        }

        if (!name || !emailPattern.test(email) || phoneDigits.length < 10) return;

        alert(`Terima kasih, ${name}! Pendaftaran kelas berhasil disimpan pada simulasi website ini. Konfirmasi dapat dilakukan melalui email ${email}.`);
        cart = [];
        localStorage.removeItem("uts_cart");
        checkoutForm.reset();
        updateCartBadge();
        renderCart();
    });
}

document.addEventListener("DOMContentLoaded", () => {
    renderProducts(products);
    renderCart();
    updateCartBadge();
});
