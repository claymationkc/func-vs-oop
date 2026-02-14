/**
 * ============================================================================
 * EXAMPLE 3: ERROR HANDLING — Exceptions vs Explicit Results
 * ============================================================================
 *
 * OOP traditionally uses EXCEPTIONS (try/catch):
 *   "If something goes wrong, THROW an error. Someone up the call stack
 *    will catch it... hopefully."
 *
 * FP prefers EXPLICIT RESULT TYPES:
 *   "A function that can fail returns EITHER a success value OR an error.
 *    The caller MUST handle both cases. No surprises."
 *
 * This is one of the areas where FP genuinely shines. Exceptions are an
 * invisible control flow — they're basically a hidden GOTO statement.
 * ============================================================================
 */

console.log("=== EXAMPLE 3: ERROR HANDLING ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// OOP: Exception-based error handling
// ─────────────────────────────────────────────────────────────────────────────

class UserService {
  #users;

  constructor() {
    this.#users = [
      { id: 1, name: "Alice", email: "alice@test.com", age: 30 },
      { id: 2, name: "Bob", email: "bob@test.com", age: 17 },
    ];
  }

  // This method can throw. But you can't tell by looking at the signature.
  // In Java you'd have `throws UserNotFoundError` — JS has no such thing.
  // So you just... have to know. Or read the implementation. Or find out
  // the hard way when your app crashes in production.
  findUser(id) {
    const user = this.#users.find((u) => u.id === id);
    if (!user) {
      throw new Error(`User ${id} not found`);
    }
    return user;
  }

  validateAge(user) {
    if (user.age < 18) {
      throw new Error(`${user.name} is underage`);
    }
    return user;
  }

  // The caller has to wrap EVERYTHING in try/catch, even though
  // only some operations can actually fail. This makes it unclear
  // which line threw the error.
  processUser(id) {
    try {
      const user = this.findUser(id);    // Can throw: not found
      this.validateAge(user);             // Can throw: underage
      return `✅ ${user.name} processed successfully`;
    } catch (error) {
      // Which operation failed? findUser? validateAge? Both?
      // We just get a generic error. We lose context.
      return `❌ Error: ${error.message}`;
    }
  }
}

const service = new UserService();
console.log("[OOP] Exception-based error handling:");
console.log(`  User 1: ${service.processUser(1)}`);
console.log(`  User 2: ${service.processUser(2)}`);  // underage
console.log(`  User 3: ${service.processUser(3)}`);  // not found

/*
 * EXCEPTION PROBLEMS:
 *   ❌ Invisible control flow — errors jump up the stack like a GOTO.
 *   ❌ No type safety — nothing forces you to handle errors.
 *      Forget a try/catch? Your app crashes. JS won't warn you.
 *   ❌ Hard to compose — try/catch blocks don't chain well.
 *   ❌ "Pokemon exception handling" — catch (e) {} catches EVERYTHING,
 *      even bugs you didn't mean to swallow.
 *   ❌ Performance hit — throwing is 10-100x slower than returning a value.
 */

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// FP: Result type — make errors VISIBLE in the return type
// ─────────────────────────────────────────────────────────────────────────────

// A Result is either { ok: true, value } or { ok: false, error }.
// This is inspired by Rust's Result<T, E> and Haskell's Either.
// The key insight: failure is a NORMAL outcome, not an exception.
const Ok = (value) => ({ ok: true, value });
const Err = (error) => ({ ok: false, error });

// Helper: chain operations that might fail. If any step fails,
// skip all remaining steps and carry the error forward.
// This is like a railway track — success goes straight, errors divert.
const andThen = (result, fn) => (result.ok ? fn(result.value) : result);

// Same operations, but now the TYPES tell you they can fail.
// No hidden throws. The signature IS the documentation.
const users = [
  { id: 1, name: "Alice", email: "alice@test.com", age: 30 },
  { id: 2, name: "Bob", email: "bob@test.com", age: 17 },
];

// Returns Result<User, string> — you KNOW this might fail just by looking.
const findUser = (id) => {
  const user = users.find((u) => u.id === id);
  return user ? Ok(user) : Err(`User ${id} not found`);
};

const validateAge = (user) => {
  return user.age >= 18 ? Ok(user) : Err(`${user.name} is underage`);
};

// Chain operations with andThen — like a pipeline that short-circuits on error.
// No try/catch needed. Errors are values, not explosions.
const processUser = (id) => {
  const result = andThen(findUser(id), validateAge);

  // You MUST handle both cases. The data structure forces it.
  return result.ok
    ? `✅ ${result.value.name} processed successfully`
    : `❌ Error: ${result.error}`;
};

console.log("[FP] Result-based error handling:");
console.log(`  User 1: ${processUser(1)}`);
console.log(`  User 2: ${processUser(2)}`);
console.log(`  User 3: ${processUser(3)}`);

/*
 * RESULT TYPE PROS:
 *   ✅ Errors are VISIBLE — you can see a function can fail by its return type.
 *   ✅ Forced handling — you must check .ok before accessing .value.
 *   ✅ Composable — andThen chains operations cleanly, like a pipeline.
 *   ✅ No hidden control flow — execution is linear, predictable.
 *   ✅ Different error types stay separate — no "catch everything" problem.
 *
 * RESULT TYPE CONS:
 *   ❌ More verbose in simple cases — Ok() and Err() wrapping everywhere.
 *   ❌ JavaScript doesn't enforce checking .ok (TypeScript does though).
 *   ❌ Unfamiliar to most JS developers — steeper learning curve.
 *   ❌ Library ecosystem uses exceptions — you'll need wrappers.
 */

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// DEEPER: Building a real pipeline with Results
// ─────────────────────────────────────────────────────────────────────────────

console.log("--- Real pipeline: user registration ---\n");

// Each step is a pure function that returns a Result.
// Each step does ONE validation. Easy to test, easy to reorder.

const validateEmail = (data) => {
  return data.email.includes("@")
    ? Ok(data)
    : Err("Invalid email format");
};

const validatePassword = (data) => {
  return data.password.length >= 8
    ? Ok(data)
    : Err("Password must be at least 8 characters");
};

const validateUsername = (data) => {
  return data.username.length >= 3
    ? Ok(data)
    : Err("Username must be at least 3 characters");
};

const checkNotBanned = (data) => {
  const banned = ["admin", "root"];
  return banned.includes(data.username.toLowerCase())
    ? Err("Username is banned")
    : Ok(data);
};

// Compose all validations into a single pipeline.
// If ANY step fails, the pipeline stops and returns that error.
// If ALL steps pass, we get the validated data.
const validateRegistration = (data) => {
  let result = Ok(data);
  result = andThen(result, validateEmail);
  result = andThen(result, validatePassword);
  result = andThen(result, validateUsername);
  result = andThen(result, checkNotBanned);
  return result;
};

// Test cases
const testCases = [
  { username: "clayton", email: "clayton@dev.com", password: "secure123" },
  { username: "ab", email: "bad@dev.com", password: "secure123" },
  { username: "admin", email: "admin@dev.com", password: "secure123" },
  { username: "hacker", email: "nope", password: "12" },
];

for (const data of testCases) {
  const result = validateRegistration(data);
  if (result.ok) {
    console.log(`  ✅ ${data.username}: Registration valid`);
  } else {
    console.log(`  ❌ ${data.username}: ${result.error}`);
  }
}

/*
 * NOTICE:
 * - Each validation function is independently testable
 * - The pipeline is declarative — you can READ the validation rules
 * - Adding a new rule = writing one function + adding one andThen call
 * - Removing a rule = delete one line. Nothing else changes.
 *
 * Compare to the OOP approach where you'd have a UserValidator class
 * with all rules crammed into one validate() method, or worse,
 * a hierarchy of validators inheriting from each other.
 */
