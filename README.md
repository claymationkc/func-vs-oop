# Functional vs Object-Oriented Programming

A deep-dive comparison of the two major programming paradigms, with heavily commented side-by-side examples.

## Quick Start

```bash
# Run all examples
npm run all

# Run individual examples
npm run ex1   # State & Data Management
npm run ex2   # Composition vs Inheritance
npm run ex3   # Error Handling
npm run ex4   # Real-World Shopping Cart
npm run ex5   # Side Effects & Purity
```

No dependencies required — just Node.js 18+.

## The Examples

### 01 — State & Data Management
The **core philosophical divide**. OOP bundles data and behavior together inside mutable objects. FP separates them — data is plain values, functions transform data into new data. Shows why immutability matters for async safety and debugging.

### 02 — Composition vs Inheritance
How each paradigm reuses code. OOP uses class hierarchies (IS-A relationships), which break down when capabilities don't fit a tree. FP uses function composition (HAS-A / USES), which stays flat and flexible. Includes the pipe/pipeline pattern.

### 03 — Error Handling
OOP throws exceptions (invisible control flow). FP returns Result types (explicit, forced handling). Shows how Result-based pipelines are more composable and safer than try/catch. Includes a full validation pipeline example.

### 04 — Real-World Shopping Cart
The same feature built both ways. Shows where each paradigm shines and struggles in practice. Highlights FP's killer features: free undo/redo and scenario comparison without mutation.

### 05 — Side Effects & Purity
The "functional core, imperative shell" pattern. Shows why mixing pure logic with side effects makes code untestable, and how separating them lets you test business logic with zero mocks. Includes higher-order functions.

## The TL;DR

| Aspect | OOP | FP |
|---|---|---|
| **Core unit** | Objects (data + behavior) | Functions (data in → data out) |
| **State** | Mutable, encapsulated | Immutable, transparent |
| **Reuse** | Inheritance (IS-A) | Composition (pipe/combine) |
| **Errors** | Exceptions (throw/catch) | Result types (Ok/Err) |
| **Side effects** | Mixed into methods | Isolated at the edges |
| **Testing** | Requires mocks & setup | Pure input → output |
| **Best for** | Entities, UI, frameworks | Pipelines, logic, transforms |

**The truth:** Most production codebases use both. Use OOP for system architecture and boundaries. Use FP for the business logic inside those boundaries.
