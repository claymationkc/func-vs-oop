/**
 * ============================================================================
 * EXAMPLE 5: SIDE EFFECTS & PURITY — The Hidden Landmines
 * ============================================================================
 *
 * A "pure" function:
 *   1. Given the same inputs, ALWAYS returns the same output.
 *   2. Has NO side effects (doesn't change anything outside itself).
 *
 * A "side effect" is anything that interacts with the outside world:
 *   - Writing to a database
 *   - Logging to the console
 *   - Modifying a global variable
 *   - Reading the current time
 *   - Making an HTTP request
 *
 * OOP doesn't distinguish — methods freely mix computation with side effects.
 * FP obsesses over this distinction because it's the key to testable,
 * predictable, debuggable code.
 * ============================================================================
 */

console.log("=== EXAMPLE 5: SIDE EFFECTS & PURITY ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// THE PROBLEM: Hidden side effects in OOP
// ─────────────────────────────────────────────────────────────────────────────

// Simulated "database" — a global mutable array (the side-effect target)
let database = [];
let emailsSent = [];

class OrderProcessor {
  processOrder(order) {
    // This method does FIVE things. Can you spot them all?
    // 1. Validates (pure — good)
    if (!order.items.length) throw new Error("Empty order");

    // 2. Calculates total (pure — good)
    const total = order.items.reduce((sum, i) => sum + i.price * i.qty, 0);

    // 3. Saves to database (SIDE EFFECT — writes to external state)
    const record = { id: database.length + 1, ...order, total };
    database.push(record);

    // 4. Sends email (SIDE EFFECT — interacts with outside world)
    emailsSent.push(`Order confirmation for ${order.customer}: $${total}`);

    // 5. Logs (SIDE EFFECT — writes to console)
    console.log(`  [OOP] Processed order for ${order.customer}: $${total}`);

    return record;
  }
}

/*
 * PROBLEMS WITH THIS CODE:
 *
 * ❌ You can't test the CALCULATION without also hitting the "database"
 *    and "sending emails". The pure logic is entangled with side effects.
 *
 * ❌ You can't call processOrder twice with the same input and get the
 *    same result — the database ID increments. It's not deterministic.
 *
 * ❌ Want to calculate the total for a preview? Too bad, it also saves
 *    and emails. You'd need a separate method.
 *
 * ❌ Debugging: "Why was this email sent?" requires tracing through the
 *    entire method to understand what triggered what.
 */

console.log("[OOP] Side effects mixed into business logic:");
const processor = new OrderProcessor();
processor.processOrder({
  customer: "Clayton",
  items: [
    { name: "Widget", price: 10, qty: 3 },
    { name: "Gadget", price: 25, qty: 1 },
  ],
});
console.log(`  Database records: ${database.length}`);
console.log(`  Emails sent: ${emailsSent.length}`);

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// FP APPROACH: Separate pure logic from side effects
// ─────────────────────────────────────────────────────────────────────────────

/*
 * THE FP STRATEGY: "Functional core, imperative shell"
 *
 * 1. CORE (pure):   All business logic, calculations, decisions.
 *                    No side effects. Trivially testable.
 *
 * 2. SHELL (impure): The thin outer layer that DOES the side effects.
 *                    As dumb as possible — just executes the plan.
 *
 * The core DECIDES what should happen.
 * The shell DOES what the core decided.
 */

// ── THE PURE CORE ──────────────────────────────────────────────────────────

// Pure: same input → same output. No database, no emails, no side effects.
const validateOrder = (order) => {
  if (!order.items.length) return { ok: false, error: "Empty order" };
  return { ok: true, value: order };
};

// Pure: just math. Call it a million times, it's always the same.
const calculateTotal = (items) =>
  items.reduce((sum, i) => sum + i.price * i.qty, 0);

// Pure: DESCRIBES what should happen, doesn't DO it.
// Returns a list of "effects" — instructions for the shell to execute.
const planOrder = (order) => {
  const validation = validateOrder(order);
  if (!validation.ok) return { ok: false, error: validation.error };

  const total = calculateTotal(order.items);

  // This is the key insight: we return DESCRIPTIONS of side effects,
  // not the side effects themselves. This is like writing a recipe
  // vs actually cooking.
  return {
    ok: true,
    value: {
      record: { customer: order.customer, items: order.items, total },
      effects: [
        { type: "SAVE_TO_DB", data: { customer: order.customer, items: order.items, total } },
        { type: "SEND_EMAIL", data: { to: order.customer, subject: "Order Confirmation", total } },
        { type: "LOG", data: `Processed order for ${order.customer}: $${total}` },
      ],
    },
  };
};

// ── THE IMPURE SHELL ───────────────────────────────────────────────────────

// The shell is deliberately simple. It just pattern-matches on effect types
// and executes them. All the "thinking" was done in the pure core.
let fpDatabase = [];
let fpEmailsSent = [];

const executeEffect = (effect) => {
  switch (effect.type) {
    case "SAVE_TO_DB":
      fpDatabase.push({ id: fpDatabase.length + 1, ...effect.data });
      break;
    case "SEND_EMAIL":
      fpEmailsSent.push(`Order confirmation for ${effect.data.to}: $${effect.data.total}`);
      break;
    case "LOG":
      console.log(`  [FP] ${effect.data}`);
      break;
  }
};

// Orchestrator: runs the pure plan, then executes the effects
const processOrderFP = (order) => {
  const plan = planOrder(order); // Pure — no side effects happen here

  if (!plan.ok) {
    console.log(`  [FP] Error: ${plan.error}`);
    return;
  }

  // NOW we do the side effects, in a controlled, visible way
  plan.value.effects.forEach(executeEffect);
  return plan.value.record;
};

console.log("[FP] Pure core + impure shell:");
processOrderFP({
  customer: "Clayton",
  items: [
    { name: "Widget", price: 10, qty: 3 },
    { name: "Gadget", price: 25, qty: 1 },
  ],
});
console.log(`  Database records: ${fpDatabase.length}`);
console.log(`  Emails sent: ${fpEmailsSent.length}`);

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// WHY THIS MATTERS: Testing
// ─────────────────────────────────────────────────────────────────────────────

console.log("--- Why purity matters: testing ---\n");

// TESTING THE FP WAY — no mocks needed!
// The pure core is just data-in, data-out. Test it like simple math.

const testOrder = {
  customer: "Test",
  items: [
    { name: "A", price: 10, qty: 2 },
    { name: "B", price: 5, qty: 1 },
  ],
};

// Test calculateTotal — pure function, trivially testable
const total = calculateTotal(testOrder.items);
console.log(`  calculateTotal test: ${total === 25 ? "✅ PASS" : "❌ FAIL"} (got ${total})`);

// Test planOrder — pure function, returns a plan we can inspect
const plan = planOrder(testOrder);
console.log(`  planOrder produces correct total: ${plan.value.record.total === 25 ? "✅ PASS" : "❌ FAIL"}`);
console.log(`  planOrder produces 3 effects: ${plan.value.effects.length === 3 ? "✅ PASS" : "❌ FAIL"}`);
console.log(`  First effect is SAVE_TO_DB: ${plan.value.effects[0].type === "SAVE_TO_DB" ? "✅ PASS" : "❌ FAIL"}`);

// We can verify the PLAN without executing any effects!
// No database was touched. No email was sent. No console.log.
// We tested the LOGIC, not the infrastructure.

/*
 * TESTING COMPARISON:
 *
 * OOP approach to testing processOrder():
 *   1. Mock the database connection
 *   2. Mock the email service
 *   3. Mock console.log
 *   4. Call processOrder()
 *   5. Assert the mocks were called correctly
 *   → 5 steps, 3 mocks, fragile and slow
 *
 * FP approach to testing planOrder():
 *   1. Call planOrder(testData)
 *   2. Assert the returned plan is correct
 *   → 2 steps, 0 mocks, fast and rock-solid
 */

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// HIGHER ORDER FUNCTIONS: Functions that operate on functions
// ─────────────────────────────────────────────────────────────────────────────

console.log("--- Higher-order functions: FP's secret weapon ---\n");

// A higher-order function either:
//   1. Takes a function as an argument, OR
//   2. Returns a function as its result
// OOP has no equivalent concept — this is uniquely FP.

// Example: creating specialized validators from a generic one.
// Instead of a class hierarchy, we use a factory function.

const createValidator = (name, predicateFn) => (value) =>
  predicateFn(value) ? { ok: true, value } : { ok: false, error: `Failed: ${name}` };

// Now create specific validators by passing different predicates:
const isPositive = createValidator("isPositive", (n) => n > 0);
const isEven = createValidator("isEven", (n) => n % 2 === 0);
const isInRange = (min, max) =>
  createValidator(`between ${min}-${max}`, (n) => n >= min && n <= max);

console.log("  Higher-order validators:");
console.log(`    isPositive(5):  ${JSON.stringify(isPositive(5))}`);
console.log(`    isPositive(-1): ${JSON.stringify(isPositive(-1))}`);
console.log(`    isEven(4):      ${JSON.stringify(isEven(4))}`);
console.log(`    isInRange(1,10)(5): ${JSON.stringify(isInRange(1, 10)(5))}`);

// Compose validators: run ALL checks, collect ALL errors
const validateAll =
  (...validators) =>
  (value) => {
    const errors = validators
      .map((v) => v(value))
      .filter((r) => !r.ok)
      .map((r) => r.error);
    return errors.length === 0
      ? { ok: true, value }
      : { ok: false, errors };
  };

const validateAge = validateAll(isPositive, isInRange(0, 150));
console.log(`    validateAge(25):  ${JSON.stringify(validateAge(25))}`);
console.log(`    validateAge(-5):  ${JSON.stringify(validateAge(-5))}`);

/*
 * HIGHER-ORDER FUNCTION PROS:
 *   ✅ Extreme reusability — createValidator is infinitely flexible
 *   ✅ No class hierarchy needed — just functions and composition
 *   ✅ Each piece is independently testable
 *   ✅ New validators = one line of code, no new classes
 *
 * In OOP, you'd have:
 *   class Validator { validate() {} }
 *   class PositiveValidator extends Validator { ... }
 *   class RangeValidator extends Validator { ... }
 *   class CompositeValidator extends Validator { ... }
 *   → More code, more files, more ceremony, same result.
 */

console.log();
console.log("==============================================");
console.log("  WHEN TO USE WHICH?");
console.log("==============================================");
console.log(`
  USE OOP WHEN:
    • Modeling real-world entities with clear identity (User, Order, Car)
    • You need strict encapsulation (libraries, public APIs)
    • Your team is more familiar with OOP patterns
    • Working with frameworks that expect classes (Angular, Java Spring)
    • Modeling stateful systems (game characters, UI components)

  USE FP WHEN:
    • Data transformation is the core task (ETL, APIs, pipelines)
    • You need reliable, testable business logic
    • Concurrent or async code is important
    • You want easy undo/redo or time-travel debugging
    • Working with React/Redux (FP-first ecosystem)
    • Building compilers, parsers, or data processors

  THE TRUTH:
    • Most real codebases use BOTH. That's not just okay, it's ideal.
    • Use OOP for the system architecture (classes, modules, boundaries).
    • Use FP for the business logic INSIDE those boundaries.
    • React is the perfect example: classes define components (OOP),
      but hooks and state management are pure functions (FP).
    • The goal isn't purity — it's picking the right tool for each job.
`);
