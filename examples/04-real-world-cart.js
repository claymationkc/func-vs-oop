/**
 * ============================================================================
 * EXAMPLE 4: REAL-WORLD SCENARIO — Shopping Cart
 * ============================================================================
 *
 * Let's build the same feature both ways and see where each shines.
 * A shopping cart is perfect because it has:
 *   - State that changes over time (items added/removed)
 *   - Business rules (discounts, tax, limits)
 *   - Multiple operations that interact
 *
 * Pay attention to how each approach handles CHANGE and TESTING.
 * ============================================================================
 */

console.log("=== EXAMPLE 4: REAL-WORLD SHOPPING CART ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// OOP: Cart as a stateful object
// ─────────────────────────────────────────────────────────────────────────────

class Product {
  constructor(id, name, price) {
    this.id = id;
    this.name = name;
    this.price = price;
  }
}

class ShoppingCart {
  #items; // Map<productId, { product, quantity }>
  #discountCode;
  #discountRate;

  constructor() {
    this.#items = new Map();
    this.#discountCode = null;
    this.#discountRate = 0;
  }

  addItem(product, quantity = 1) {
    // Business logic lives INSIDE the object.
    // Good: validation is right here. Bad: tightly coupled.
    if (quantity <= 0) throw new Error("Quantity must be positive");
    if (quantity > 10) throw new Error("Max 10 per item");

    const existing = this.#items.get(product.id);
    if (existing) {
      existing.quantity += quantity; // MUTATION
      if (existing.quantity > 10) {
        existing.quantity -= quantity; // Rollback! Awkward.
        throw new Error("Max 10 per item");
      }
    } else {
      this.#items.set(product.id, { product, quantity }); // MUTATION
    }
    return this;
  }

  removeItem(productId) {
    if (!this.#items.has(productId)) {
      throw new Error("Item not in cart");
    }
    this.#items.delete(productId); // MUTATION
    return this;
  }

  applyDiscount(code) {
    const discounts = { SAVE10: 0.1, SAVE20: 0.2, HALF: 0.5 };
    if (!discounts[code]) throw new Error("Invalid discount code");
    this.#discountCode = code; // MUTATION
    this.#discountRate = discounts[code];
    return this;
  }

  getSubtotal() {
    let total = 0;
    for (const { product, quantity } of this.#items.values()) {
      total += product.price * quantity;
    }
    return total;
  }

  getTotal() {
    const subtotal = this.getSubtotal();
    const discount = this.#discountCode
      ? subtotal * this.#discountRate
      : 0;
    const afterDiscount = subtotal - discount;
    const tax = afterDiscount * 0.08; // 8% tax
    return Number((afterDiscount + tax).toFixed(2));
  }

  getItemCount() {
    let count = 0;
    for (const { quantity } of this.#items.values()) {
      count += quantity;
    }
    return count;
  }

  getSummary() {
    const items = [];
    for (const { product, quantity } of this.#items.values()) {
      items.push(`  ${product.name} x${quantity} = $${(product.price * quantity).toFixed(2)}`);
    }
    return [
      ...items,
      `  ---`,
      `  Subtotal: $${this.getSubtotal().toFixed(2)}`,
      this.#discountCode ? `  Discount (${this.#discountCode}): -${(this.#discountRate * 100)}%` : null,
      `  Total (with 8% tax): $${this.getTotal()}`,
    ].filter(Boolean).join("\n");
  }
}

// Usage
const cart = new ShoppingCart();
const laptop = new Product(1, "Laptop", 999.99);
const mouse = new Product(2, "Mouse", 29.99);

cart.addItem(laptop, 1).addItem(mouse, 2).applyDiscount("SAVE10");

console.log("[OOP] Shopping Cart:");
console.log(cart.getSummary());

/*
 * OOP OBSERVATIONS:
 *   ✅ Fluent API — reads like English: cart.addItem(x).applyDiscount(y)
 *   ✅ Encapsulation — can't bypass business rules
 *   ✅ Familiar mental model — "I have a cart, I add stuff to it"
 *
 *   ❌ Testing getTotal() requires setting up the entire cart first.
 *      You can't just test the tax calculation in isolation.
 *   ❌ Rollback logic is manual and error-prone (see addItem rollback).
 *   ❌ Want to compare "cart with discount" vs "cart without"?
 *      You'd need to clone the whole object or undo the discount.
 *   ❌ Adding a new feature (e.g., gift wrapping) means modifying this class.
 *      Open/Closed Principle says that's bad, but OOP makes it tempting.
 */

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// FP: Cart as data + pure functions
// ─────────────────────────────────────────────────────────────────────────────

// Cart is plain data. No methods, no class, no hiding.
const createCart = () => ({
  items: [],        // [{ id, name, price, quantity }]
  discountCode: null,
});

// Each function takes a cart, returns a NEW cart. Pure transformation.
// The original cart is never touched.

const addItem = (cart, product, quantity = 1) => {
  if (quantity <= 0) return { error: "Quantity must be positive" };
  if (quantity > 10) return { error: "Max 10 per item" };

  const existingIndex = cart.items.findIndex((i) => i.id === product.id);

  if (existingIndex >= 0) {
    const existing = cart.items[existingIndex];
    if (existing.quantity + quantity > 10) {
      return { error: "Max 10 per item" };
    }
    // Create new items array with updated quantity
    const newItems = cart.items.map((item, i) =>
      i === existingIndex
        ? { ...item, quantity: item.quantity + quantity }
        : item
    );
    return { ...cart, items: newItems };
  }

  return {
    ...cart,
    items: [...cart.items, { ...product, quantity }],
  };
};

const removeItem = (cart, productId) => ({
  ...cart,
  items: cart.items.filter((i) => i.id !== productId),
});

const applyDiscount = (cart, code) => {
  const discounts = { SAVE10: 0.1, SAVE20: 0.2, HALF: 0.5 };
  if (!discounts[code]) return { error: "Invalid discount code" };
  return { ...cart, discountCode: code };
};

// These are PURE calculations. They take data, return data.
// You can test these with ANY data — no setup required.

const calcSubtotal = (cart) =>
  cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

const getDiscountRate = (code) => {
  const discounts = { SAVE10: 0.1, SAVE20: 0.2, HALF: 0.5 };
  return discounts[code] || 0;
};

const calcTotal = (cart) => {
  const subtotal = calcSubtotal(cart);
  const discount = subtotal * getDiscountRate(cart.discountCode);
  const afterDiscount = subtotal - discount;
  const tax = afterDiscount * 0.08;
  return Number((afterDiscount + tax).toFixed(2));
};

const cartSummary = (cart) => {
  const lines = cart.items.map(
    (i) => `  ${i.name} x${i.quantity} = $${(i.price * i.quantity).toFixed(2)}`
  );
  return [
    ...lines,
    `  ---`,
    `  Subtotal: $${calcSubtotal(cart).toFixed(2)}`,
    cart.discountCode
      ? `  Discount (${cart.discountCode}): -${getDiscountRate(cart.discountCode) * 100}%`
      : null,
    `  Total (with 8% tax): $${calcTotal(cart)}`,
  ].filter(Boolean).join("\n");
};

// Usage: each step returns a NEW cart
const cart0 = createCart();
const cart1 = addItem(cart0, { id: 1, name: "Laptop", price: 999.99 }, 1);
const cart2 = addItem(cart1, { id: 2, name: "Mouse", price: 29.99 }, 2);
const cart3 = applyDiscount(cart2, "SAVE10");

console.log("[FP] Shopping Cart:");
console.log(cartSummary(cart3));

/*
 * FP OBSERVATIONS:
 *   ✅ Testing is trivial — calcTotal({ items: [...], discountCode: "SAVE10" })
 *      No setup, no constructing objects, just call with data.
 *   ✅ Every intermediate state is preserved — easy undo/redo.
 *   ✅ Functions are reusable anywhere — calcSubtotal works on ANY data
 *      that has an items array. Not locked to a class.
 *   ✅ Adding features = adding functions. Existing code is untouched.
 *
 *   ❌ No method chaining (though pipe() can solve this).
 *   ❌ No encapsulation — you could construct invalid cart data.
 *   ❌ More objects in memory (though JS engines optimize this well).
 */

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// THE KILLER FEATURE: Compare scenarios without mutation
// ─────────────────────────────────────────────────────────────────────────────

console.log("--- FP Killer Feature: scenario comparison ---\n");

// "What would the total be with vs without the discount?"
// In FP, this is trivial — just compute both:
const withDiscount = applyDiscount(cart2, "SAVE10");
const withBigDiscount = applyDiscount(cart2, "HALF");
const noDiscount = cart2; // Original is still there!

console.log(`  No discount:  $${calcTotal(noDiscount)}`);
console.log(`  10% off:      $${calcTotal(withDiscount)}`);
console.log(`  50% off:      $${calcTotal(withBigDiscount)}`);

// In OOP, you'd need to:
//   1. Clone the cart (deep clone! nested objects!)
//   2. Apply discount to the clone
//   3. Compare
//   4. Maybe undo... but you already mutated
// This is genuinely harder and more error-prone.

console.log();
console.log("--- FP Killer Feature: undo is free ---\n");

// "Oops, I didn't mean to add that mouse"
// In FP: just use the previous cart. It still exists!
console.log(`  Cart with mouse:    ${cart2.items.length} items, $${calcTotal(cart2)}`);
console.log(`  Cart without mouse: ${cart1.items.length} item,  $${calcTotal(cart1)}`);
// cart1 is the cart before we added the mouse. Undo = go back to old ref.
