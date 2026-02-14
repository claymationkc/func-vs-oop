/**
 * ============================================================================
 * EXAMPLE 1: STATE & DATA — The Core Philosophical Divide
 * ============================================================================
 *
 * This is THE fundamental difference. Everything else flows from this.
 *
 * OOP says: "Data and behavior live TOGETHER inside objects. Objects own
 *            their state and control who can touch it."
 *
 * FP says:  "Data and behavior are SEPARATE. Data is just data — plain
 *            values. Functions transform data into new data."
 *
 * Think of it like this:
 *   OOP  = A smart robot that knows how to update itself
 *   FP   = A factory assembly line — raw materials in, finished product out
 * ============================================================================
 */

console.log("=== EXAMPLE 1: STATE & DATA MANAGEMENT ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// OOP APPROACH: The BankAccount "knows" its own balance and guards it
// ─────────────────────────────────────────────────────────────────────────────

class BankAccount {
  // Private field — nobody outside this class can touch it directly.
  // This is "encapsulation" — one of OOP's biggest selling points.
  #balance;
  #history;

  constructor(owner, initialBalance) {
    this.owner = owner;
    this.#balance = initialBalance;
    this.#history = [{ type: "open", amount: initialBalance }];
  }

  // The object controls HOW its state changes. You can't just set
  // balance to whatever you want — you must go through these methods.
  // This is powerful: validation logic lives RIGHT NEXT to the data.
  deposit(amount) {
    if (amount <= 0) throw new Error("Deposit must be positive");
    this.#balance += amount; // <-- MUTATION: we change the existing object
    this.#history.push({ type: "deposit", amount });
    return this; // Return `this` for method chaining (OOP pattern)
  }

  withdraw(amount) {
    if (amount <= 0) throw new Error("Withdrawal must be positive");
    if (amount > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amount; // <-- MUTATION again
    this.#history.push({ type: "withdrawal", amount });
    return this;
  }

  getBalance() {
    return this.#balance;
  }

  getHistory() {
    // Return a copy so outsiders can't mutate our internal history
    return [...this.#history];
  }
}

// Usage: create an object, then MUTATE it over time
const account = new BankAccount("Clayton", 100);
account.deposit(50).withdraw(30); // Method chaining — reads nicely

console.log("[OOP] BankAccount");
console.log(`  Balance: $${account.getBalance()}`); // 120
console.log(`  History:`, account.getHistory());

/*
 * OOP PROS here:
 *   ✅ Encapsulation — #balance can't be messed with from outside
 *   ✅ Validation is co-located with data — deposit() guards itself
 *   ✅ Method chaining reads like English: account.deposit(50).withdraw(30)
 *   ✅ Easy mental model: "I have an account, I do things to it"
 *
 * OOP CONS here:
 *   ❌ The object is MUTABLE. After withdraw(), the old state is gone forever.
 *      Want to compare before/after? Too bad, you didn't save it.
 *   ❌ Shared mutable state is a nightmare in concurrent/async code.
 *      If two async operations both call withdraw(), you get race conditions.
 *   ❌ Testing is harder — you need to set up the object to the right state
 *      before testing each method.
 */

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// FP APPROACH: Data is plain objects. Functions produce NEW data.
// ─────────────────────────────────────────────────────────────────────────────

// Data is just a plain object. No methods, no hiding, no ceremony.
// It's "dumb" on purpose — it's just facts, like a row in a database.
const createAccount = (owner, balance) => ({
  owner,
  balance,
  history: [{ type: "open", amount: balance }],
});

// Functions take data in, return NEW data out. The original is NEVER touched.
// This is "immutability" — FP's biggest selling point.
const deposit = (account, amount) => {
  if (amount <= 0) throw new Error("Deposit must be positive");
  return {
    ...account, // spread: copy everything from the old account
    balance: account.balance + amount, // override balance with new value
    history: [...account.history, { type: "deposit", amount }],
  };
  // ☝️ The original `account` is completely untouched. We made a brand new one.
};

const withdraw = (account, amount) => {
  if (amount <= 0) throw new Error("Withdrawal must be positive");
  if (amount > account.balance) throw new Error("Insufficient funds");
  return {
    ...account,
    balance: account.balance - amount,
    history: [...account.history, { type: "withdrawal", amount }],
  };
};

// Usage: each operation returns a NEW account — old ones still exist
const acct0 = createAccount("Clayton", 100);
const acct1 = deposit(acct0, 50);
const acct2 = withdraw(acct1, 30);

console.log("[FP] Bank Account");
console.log(`  Balance: $${acct2.balance}`); // 120
console.log(`  History:`, acct2.history);

// HERE'S THE MAGIC: all previous states are still alive and accessible!
console.log(`  Original balance still exists: $${acct0.balance}`); // 100
console.log(`  After deposit still exists: $${acct1.balance}`); // 150

/*
 * FP PROS here:
 *   ✅ Immutability — old states are preserved. Undo/redo is trivial.
 *   ✅ No race conditions — nothing is mutated, so sharing is safe.
 *   ✅ Testing is dead simple: f(input) === expectedOutput. No setup needed.
 *   ✅ Time-travel debugging: you can inspect ANY historical state.
 *   ✅ Functions are reusable on ANY data, not locked inside a class.
 *
 * FP CONS here:
 *   ❌ More memory used — every operation creates new objects.
 *      (Mitigated by structural sharing in real FP languages/libraries)
 *   ❌ No encapsulation — anyone can write { ...acct, balance: 999999 }.
 *      You have to trust developers (or use TypeScript/linting).
 *   ❌ Chaining operations is less fluent without piping/composition.
 *   ❌ Can feel unfamiliar if you're used to "things that change"
 */

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// THE "AHA" MOMENT: Why immutability matters in async code
// ─────────────────────────────────────────────────────────────────────────────

console.log("--- Why immutability matters (async safety) ---\n");

// OOP DANGER: Two async operations fighting over the same mutable object
const sharedAccount = new BankAccount("Shared", 100);

// Imagine these happen concurrently (simulated):
// Both read balance as 100, both think they can withdraw 80
// In real async code, this creates nasty, hard-to-reproduce bugs.
console.log("[OOP] Both operations see balance:", sharedAccount.getBalance());
// First one succeeds...
sharedAccount.withdraw(80);
console.log("[OOP] After first withdraw:", sharedAccount.getBalance()); // 20
// Second one would fail — but only because we're sequential here.
// In truly concurrent code, both might succeed, leaving negative balance.

// FP SAFETY: Each operation works with its own snapshot
const shared = createAccount("Shared", 100);
const branch1 = withdraw(shared, 80); // Works with snapshot
const branch2 = withdraw(shared, 60); // Also works with same snapshot
// No conflict! The original `shared` was never modified.
// You decide later which branch to keep. Both are valid computations.
console.log("[FP] Branch 1 balance:", branch1.balance); // 20
console.log("[FP] Branch 2 balance:", branch2.balance); // 40
console.log("[FP] Original still untouched:", shared.balance); // 100
