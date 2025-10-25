const params = new URLSearchParams(window.location.search);
const category = params.get("category");

const categoryTitle = document.getElementById("category-title");
if (category && categoryTitle) {
  categoryTitle.innerText = `${category.toUpperCase()} PRODUCTS`;
}

const container = document.getElementById("product-container");

fetch("./data/products.json")
  .then(response => response.json())
  .then(productsData => {
    if (category && productsData[category]) {
      const products = productsData[category];
      container.innerHTML = products.map((p, index) => {
        const defaultPrice = p.variants[0].price;
        const options = p.variants
          .map(v => `<option value="${v.price}">${v.size} - ₹${v.price}</option>`)
          .join("");

        const isFinolex = category.toLowerCase() === "finolex";

        return `
          <div class="product-card">
            <img src="${p.image}" alt="${p.name}">
            <h3>${p.name}</h3>

            <label>Size:</label>
            <select id="size-${index}" class="size-select" onchange="updatePrice(${index}, this.value, ${isFinolex})">
              ${options}
            </select>

            ${isFinolex
              ? `
                <div class="discount-section">
                  <label>Discount %:</label>
                  <input id="discount-${index}" type="number" value="0" min="0" max="100" style="width:60px;" onchange="updatePrice(${index}, document.getElementById('size-${index}').value, true)">
                </div>
              `
              : ""
            }

            <p id="price-${index}" class="price-display">Price: ₹${defaultPrice}</p>

            <div>
              <label>Qty:</label>
              <input id="qty-${index}" type="number" value="1" min="1" max="20" style="width:60px;">
            </div>

            <button onclick="addToCart(${index})">Add to Cart</button>
          </div>
        `;
      }).join("");
    } else {
      container.innerHTML = `<h2 style="text-align:center;">No products found for this category.</h2>`;
    }
  })
  .catch(error => {
    console.error("Error loading products:", error);
    container.innerHTML = `<h2 style="text-align:center;">Failed to load products.</h2>`;
  });

// Update price when size or discount is changed
function updatePrice(index, newPrice, isFinolex = false) {
  const priceElement = document.getElementById(`price-${index}`);
  let finalPrice = parseFloat(newPrice);

  if (isFinolex) {
    const discountInput = document.getElementById(`discount-${index}`);
    const discount = parseFloat(discountInput.value) || 0;
    finalPrice = finalPrice - (finalPrice * discount) / 100;
  }

  priceElement.innerText = `Price: ₹${finalPrice.toFixed(2)}`;
}

// Add to Cart
function addToCart(index) {
  const card = document.querySelectorAll(".product-card")[index];
  const name = card.querySelector("h3").innerText;
  const select = card.querySelector("select");
  const selectedText = select.options[select.selectedIndex].text;
  const selectedPrice = parseFloat(select.value);
  const qty = parseInt(document.getElementById(`qty-${index}`).value);
  const category = params.get("category");

  if (qty <= 0) {
    alert("Please enter a valid quantity.");
    return;
  }

  let finalPrice = selectedPrice;

  if (category.toLowerCase() === "finolex") {
    const discount = parseFloat(document.getElementById(`discount-${index}`).value) || 0;
    finalPrice = selectedPrice - (selectedPrice * discount) / 100;
  }

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const item = {
    name: name,
    size: selectedText,
    price: finalPrice,
    quantity: qty
  };

  const existing = cart.find(p => p.name === item.name && p.size === item.size);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push(item);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert(`${name} (${selectedText}) added to cart!`);
}