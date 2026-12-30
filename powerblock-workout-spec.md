# PowerBlock "Zero-Fuss" Full-Body Workout Specification

## 1. Overview & User Goals

* **Primary Goal:** General fitness, longevity, structural strength, and time efficiency (not hypertrophy/bodybuilding).
* **Equipment:** Adjustable **PowerBlock** dumbbells.
* **Key Constraint:** Adjusting PowerBlock selector pins between sets is tedious. The workout must minimize weight adjustments while still providing a balanced, full-body stimulus.

---

## 2. Core Design Principles

* **Paired Supersets ("Same-Weight" Pairing):** Exercises are grouped into 2-exercise blocks where both movements share the exact same weight setup (either dual-dumbbell or single-dumbbell).
* **Minimal Pin Changes:** Only **2 total weight adjustments** occur across the entire workout (`Heavy Dual` $\rightarrow$ `Moderate Dual` $\rightarrow$ `Single Weight`).
* **Cadence Over Pin Changes:** If an exercise within a pair feels slightly too light, users should slow down the eccentric (lowering) phase to \~3 seconds rather than adjusting the pin.
* **Auto-Correcting Imbalances:** For unilateral/staggered variations, always start on the weaker (left) side and cap the stronger side at the exact same rep count.

---

## 3. Workout Structure

### Block 1: Heavy Dual Dumbbells (2–3 Rounds)

* **Setup:** 2 Heavy Dumbbells (Set PowerBlocks once).
* **Focus:** Posterior Chain (Hinge) & Upper Back (Pull).

| Order | Exercise | Target Reps | Muscle Groups | Rest After |
| :--- | :--- | :--- | :--- | :--- |
| **1A** | **Romanian Deadlift (RDL)** *(Two-Leg or Kickstand)* | 8–10 reps *(per side if Kickstand)* | Hamstrings, Glutes | 60 sec |
| **1B** | **Two-Arm Bent-Over Row** | 8–10 reps | Upper Back, Lats, Biceps | 60–90 sec |

> **RDL Implementation Note:** Standard variation is **Two-Legged (Bilateral)**. For addressing left/right leg imbalances without lowering the weight, offer a toggle to **Kickstand (B-Stance) RDL**: back toe rests on the floor 2–3 inches behind for stability (10–20% load), front leg takes 80–90% of the load.

---

### Transition 1

* **Action Required:** Lower weight on both PowerBlocks by 5–10 lbs.

---

### Block 2: Moderate Dual Dumbbells (2–3 Rounds)

* **Setup:** 2 Moderate Dumbbells.
* **Focus:** Horizontal & Vertical Push.

| Order | Exercise | Target Reps | Muscle Groups | Rest After |
| :--- | :--- | :--- | :--- | :--- |
| **2A** | **Dumbbell Floor Press** | 10–12 reps | Chest, Triceps | 60 sec |
| **2B** | **Dumbbell Overhead Press** *(or Push Press)* | 10–12 reps | Shoulders, Triceps | 60–90 sec |

---

### Transition 2

* **Action Required:** Set one PowerBlock aside; use a **Single Dumbbell** (moderate-heavy).

---

### Block 3: Single Dumbbell Finisher (2–3 Rounds)

* **Setup:** 1 Dumbbell.
* **Focus:** Anterior Chain (Squat) & Core/Grip (Carry).

| Order | Exercise | Target Reps / Duration | Muscle Groups | Rest After |
| :--- | :--- | :--- | :--- | :--- |
| **3A** | **Goblet Squat** | 10–12 reps | Quads, Glutes, Core | 45 sec |
| **3B** | **Suitcase Carry** | 30–40 steps per side | Core, Obliques, Grip | 60 sec |

---

## 4. App Functional Requirements (For Implementation)

* **Guided Block Flow:** Step the user through Block 1 $\rightarrow$ Transition Prompt 1 $\rightarrow$ Block 2 $\rightarrow$ Transition Prompt 2 $\rightarrow$ Block 3.
* **PowerBlock Weight Memory:** Store the user's preferred weight setting for each of the 3 blocks (`Heavy Dual`, `Moderate Dual`, `Single Weight`) and display it clearly during transitions.
* **Built-In Rest Timers:** Auto-trigger countdown timers (45s, 60s, or 90s) immediately after completing a set.
* **RDL Mode Toggle:** Allow toggling between `Two-Leg RDL` and `Kickstand RDL` with reminders to start on the left leg and match reps on the right.
* **Tempo Cueing:** Optional visual/audio reminder for a 3-second lowering phase if the user flags an exercise as "too easy" at the paired weight.