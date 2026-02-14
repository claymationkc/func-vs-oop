/**
 * ============================================================================
 * EXAMPLE 2: COMPOSITION vs INHERITANCE — How You Reuse Code
 * ============================================================================
 *
 * OOP's classic answer to code reuse: INHERITANCE
 *   "A Dog IS-A Animal, so it inherits Animal's behavior."
 *
 * FP's answer: COMPOSITION
 *   "Build small functions, then snap them together like Lego bricks."
 *
 * Modern OOP also favors composition (Gang of Four said so in 1994!),
 * but inheritance is still deeply baked into OOP's DNA.
 *
 * This example shows WHY inheritance breaks down and how composition
 * avoids those problems entirely.
 * ============================================================================
 */

console.log("=== EXAMPLE 2: COMPOSITION VS INHERITANCE ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// OOP: Inheritance — starts clean, gets messy
// ─────────────────────────────────────────────────────────────────────────────

// Level 1: Looks great! Clean hierarchy.
class Animal {
  constructor(name) {
    this.name = name;
  }

  eat() {
    return `${this.name} is eating`;
  }
}

class Dog extends Animal {
  bark() {
    return `${this.name} says WOOF!`;
  }
}

class Cat extends Animal {
  meow() {
    return `${this.name} says MEOW!`;
  }
}

const dog = new Dog("Rex");
console.log("[OOP] Inheritance — Level 1 (clean)");
console.log(`  ${dog.eat()}`);
console.log(`  ${dog.bark()}`);

/*
 * Level 2: Now it gets awkward. Welcome to the "diamond problem."
 *
 * New requirement: Some animals can swim, some can fly.
 *   - Duck: can swim AND fly
 *   - Penguin: can swim but NOT fly
 *   - Eagle: can fly but NOT swim
 *
 * Where do you put swim()? Where do you put fly()?
 * JavaScript only has single inheritance — you can't do:
 *   class Duck extends SwimmingAnimal, FlyingAnimal  ❌ NOT ALLOWED
 *
 * Your options are all bad:
 *   1. Put everything in Animal → bloated base class, penguins have fly()
 *   2. Deep hierarchy → Animal > FlyingAnimal > SwimmingFlyingAnimal 🤮
 *   3. Mixins → works but you're basically doing composition with extra steps
 */

// Option 1: The "God class" anti-pattern — everything in the base
class AnimalV2 {
  constructor(name, canSwim, canFly) {
    this.name = name;
    this.canSwim = canSwim;
    this.canFly = canFly;
  }

  eat() {
    return `${this.name} is eating`;
  }

  swim() {
    // Now EVERY animal has swim(), even ones that can't swim.
    // We're forced to add runtime checks for what should be a
    // compile-time/structural guarantee.
    if (!this.canSwim) throw new Error(`${this.name} can't swim!`);
    return `${this.name} is swimming`;
  }

  fly() {
    if (!this.canFly) throw new Error(`${this.name} can't fly!`);
    return `${this.name} is flying`;
  }
}

const duck = new AnimalV2("Donald", true, true);
const penguin = new AnimalV2("Tux", true, false);

console.log("\n[OOP] Inheritance — Level 2 (getting messy)");
console.log(`  ${duck.swim()}`);
console.log(`  ${duck.fly()}`);
console.log(`  ${penguin.swim()}`);
try {
  penguin.fly(); // Runtime error! The TYPE system didn't save us.
} catch (e) {
  console.log(`  ${e.message}`); // "Tux can't fly!"
}

/*
 * THE INHERITANCE PROBLEM IN A NUTSHELL:
 *   Inheritance forces you to organize code into a TREE.
 *   But real-world capabilities don't form trees — they form webs.
 *   Swim + Fly + Eat are independent capabilities that can be mixed freely.
 *   A rigid tree can't model that without ugly workarounds.
 */

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// FP: Composition — Small functions snapped together
// ─────────────────────────────────────────────────────────────────────────────

// Instead of a hierarchy, we define independent BEHAVIORS as functions.
// Each one is tiny, testable, and completely independent.

const canEat = (name) => ({
  eat: () => `${name} is eating`,
});

const canSwim = (name) => ({
  swim: () => `${name} is swimming`,
});

const canFly = (name) => ({
  fly: () => `${name} is flying`,
});

const canBark = (name) => ({
  bark: () => `${name} says WOOF!`,
});

// Now we COMPOSE creatures by mixing behaviors — no hierarchy needed.
// This is like picking toppings for a pizza vs being locked into a "meat
// lovers" or "veggie" preset.

const createDuck = (name) => ({
  name,
  ...canEat(name),
  ...canSwim(name),
  ...canFly(name),
});

const createPenguin = (name) => ({
  name,
  ...canEat(name),
  ...canSwim(name),
  // No canFly — penguins simply don't HAVE a fly function.
  // Not a runtime error, a structural absence. Much safer.
});

const createDog = (name) => ({
  name,
  ...canEat(name),
  ...canSwim(name),
  ...canBark(name),
});

const fpDuck = createDuck("Donald");
const fpPenguin = createPenguin("Tux");
const fpDog = createDog("Rex");

console.log("[FP] Composition — Mix and match freely");
console.log(`  ${fpDuck.eat()}`);
console.log(`  ${fpDuck.swim()}`);
console.log(`  ${fpDuck.fly()}`);
console.log(`  ${fpPenguin.swim()}`);
console.log(`  penguin.fly is undefined:`, fpPenguin.fly === undefined); // true!
console.log(`  ${fpDog.bark()}`);
console.log(`  ${fpDog.swim()}`);

/*
 * FP COMPOSITION PROS:
 *   ✅ Flat, not hierarchical — no fragile tree structure.
 *   ✅ Each behavior is independent — test canSwim() alone, it works everywhere.
 *   ✅ Adding new behaviors never breaks existing ones.
 *   ✅ If it doesn't have fly(), it physically CAN'T fly. No runtime surprises.
 *   ✅ Easy to create weird combos: a flying dog? Just add canFly. No refactoring.
 *
 * FP COMPOSITION CONS:
 *   ❌ No built-in `instanceof` checks — you can't ask "is this a Dog?"
 *      (But "duck typing" — if it quacks, it's a duck — is often better anyway)
 *   ❌ No private state — all behaviors are visible. Must use closures for privacy.
 *   ❌ Doesn't map to how we naturally categorize ("a dog IS-A animal")
 */

console.log();

// ─────────────────────────────────────────────────────────────────────────────
// DEEPER: Function Composition — The real power of FP
// ─────────────────────────────────────────────────────────────────────────────

console.log("--- Function composition: building pipelines ---\n");

// The compose/pipe pattern: chain small functions into a pipeline.
// Each function does ONE thing. The pipeline does the complex thing.

// pipe: runs functions left to right. Data flows through like water.
const pipe =
  (...fns) =>
  (input) =>
    fns.reduce((value, fn) => fn(value), input);

// Small, focused functions — each one is trivially testable
const trim = (str) => str.trim();
const toLower = (str) => str.toLowerCase();
const replaceSpaces = (str) => str.replace(/\s+/g, "-");
const removeSpecialChars = (str) => str.replace(/[^a-z0-9-]/g, "");

// Compose them into a slug maker — no class needed, no inheritance needed.
// Read this like a recipe: trim → lowercase → replace spaces → remove specials
const slugify = pipe(trim, toLower, replaceSpaces, removeSpecialChars);

console.log("[FP] Pipeline composition:");
console.log(`  "  Hello World! "  →  "${slugify("  Hello World! ")}"`);
console.log(`  "FP vs OOP: A Guide" →  "${slugify("FP vs OOP: A Guide")}"`);

// In OOP, you'd probably make a StringUtils class with these methods.
// But then you can't easily reorder them, skip steps, or add new ones
// without modifying the class. With pipe(), you just rearrange functions.

// Want a different pipeline? Just compose differently:
const screamify = pipe(trim, (s) => s.toUpperCase(), (s) => s + "!!!");
console.log(`  "  hello  "  →  "${screamify("  hello  ")}"`);

/*
 * THE BIG PICTURE:
 *
 * OOP reuses code through INHERITANCE: "I am a subtype of X"
 *   → Rigid, hierarchical, couples you to parent class decisions
 *
 * FP reuses code through COMPOSITION: "I use functions X, Y, and Z"
 *   → Flexible, flat, each piece is independent
 *
 * Modern consensus (even in OOP circles):
 *   "Prefer composition over inheritance" — Gang of Four (1994)
 *   The industry has been slowly learning this lesson for 30 years.
 */
