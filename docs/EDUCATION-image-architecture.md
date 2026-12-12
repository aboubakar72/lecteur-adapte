# EDUCATION Platform — Microsoft Foundry Image Architecture & "Prepare & Memorize" Spec

**Mission:** « Permettre à chaque enfant d'apprendre selon ses capacités, son rythme et son profil cognitif grâce à une plateforme inclusive, personnalisée et assistée par l'IA. »
**Slogan:** « Adapter l'apprentissage à l'enfant, jamais l'enfant à l'apprentissage. »
**Signature:** « Apprendre autrement, réussir autrement... mais comme tout le monde. »
**Target Module:** *Lecteur illustré* (`monecole.aisol.buzz/illustre.html`)[cite: 10]

---

## 1. Selected Models on Microsoft Foundry

* **Bulk Story Generation (Pages 1–4 — *"Refaire l'image"*):** **`MAI-Image 2.7 Flash`** (`~$0.010 / image` at 1K)
  * Fast, watermark-free, natively governed by Entra ID and Azure AI Content Safety (essential for children and specialized schools), and accepts up to 2 reference image URLs at no extra per-image surcharge.
* **Targeted Visual Corrections (*"Corriger l'image → Redessiner"*):** **`GPT-Image-2.5 Flare`** (`~$0.042 / edit` including 1 reference image)
  * Used when a teacher requests surgical edits (e.g., changing a boat's color or fixing a prop while keeping the child's face, pose, and shoreline intact)[cite: 10].
* **Character Trait Extraction (Optional Pre-Pass):** **`Phi-4-mini`** (`$0.075 / 1M input tokens`, `~$0.00005 / story`)
  * Reads the 4-page French story text and extracts a deterministic `character_lock` visual description string.

---

## 2. Character Consistency Pipeline (Anchor-Image Method)

To prevent character or prop drift across a 4-page lesson (e.g., *Le bateau de Paul*)[cite: 10]:

1. **Generate Master Anchor (Page 1):** Generate Page 1 with a clean, full-visibility prompt and save it as `courses/{course_id}/page_1.png`.
2. **Anchor Pages 2–4 to Page 1 (Never Chain):** Always pass `page_1.png` as the reference input when generating Pages 2, 3, and 4—never pass Page 2 into Page 3, or drift compounds.
3. **Append Static `character_lock` Clause:** Concatenate the exact same visual trait lock after every page's action prompt:
   > `"[Page X action]. Keep the exact same boy, messy dark hair, faded yellow t-shirt, dark shorts, and weathered blue wooden rowboat from the reference image, watercolor storybook style, clear uncluttered background, no text, no watermarks."`
4. **Route Corrections to Edit Mode:** When the teacher clicks **Redessiner**, pass the **current page's image** + the delta instruction to `GPT-Image-2.5 Flare` (`/v1/images/edits`).

---

## 3. "Prepare & Memorize" Architecture & Role-Based UI

Instead of generating images dynamically during student reading sessions, images are generated once during lesson creation and memorized in Azure Blob Storage:

* **Step 1 — Teacher Preparation (`role = teacher`):**
  * Teacher writes/edits the 4-page text (*Modifier le texte*), generates Pages 1–4 (*Refaire l'image*), refines any visual detail (*Corriger l'image → Redessiner*), and publishes the lesson[cite: 10].
  * Backend saves `page_1.png` through `page_4.png` in **Azure Blob Storage** and records their permanent URLs in PostgreSQL alongside the lesson JSON.
* **Step 2 — Student Delivery (`role = student`):**
  * Uses the **exact same web app (`illustre.html`)** with authoring controls (`.teacher-only`: *Modifier le texte*, *Refaire l'image*, *Corriger l'image*) hidden in the UI and blocked on the backend via Entra ID RBAC.
  * Student retains full access to inclusive reading tools (*Lire*, *Lexend* font, text/letter/line spacing, *Syllabes: Couleurs / Arcs*) while images load instantaneously from Blob Storage[cite: 10].

---

## 4. Unit Economics & Azure Cost Summary

| Cost Item | Rate / Calculation | Cost per 4-Page Course | Monthly Cost (1,000 Courses) |
| :--- | :--- | :--- | :--- |
| **4× Page Generations (`MAI-Image 2.7 Flash`)** | 4 × `$0.010` (includes Page 1 anchor ref) | **$0.040** | **$40.00** |
| **1× Teacher Correction (`GPT-Image-2.5 Flare`)** | 1 × `$0.042` (base + ref image tokens) | **$0.042** | **$42.00** |
| **Python Orchestration Worker** | Azure Container Apps (`minReplicas: 0` scale-to-zero; covered by 180k free vCPU-s/mo) | **$0.000** | **$0.00** |
| **Azure Blob Storage & Delivery** | ~2 GB Hot LRS (`$0.018/GB`) + 100k reads + first 100 GB egress free | **~$0.0001** | **~$0.08** |
| **Student Re-Reads (Unlimited)** | Served directly from memorized Blob URLs | **$0.000** | **$0.00** |
| **Total** | | **~$0.082** (~Rs 3.75 MUR) | **~$82.08** (~Rs 3,775 MUR) |