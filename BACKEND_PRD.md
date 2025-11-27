# Backend Product Requirements Document (PRD): NomadCart
**Target Platform:** Supabase (PostgreSQL, Auth, Storage, Edge Functions, Realtime, GraphQL)
**Frontend:** React (Mobile-First)

## 1. Project Overview
NomadCart is a Mongolian e-commerce platform. The backend must support high-concurrency inventory management, role-based access control (RBAC) for Admins vs. Customers, and dynamic content layouts.

**Core Architecture:**
*   **Database:** PostgreSQL (Primary source of truth).
*   **API:** `pg_graphql` for frontend data fetching; Edge Functions for AI and complex transactions.
*   **Auth:** Supabase Auth (Phone OTP).
*   **Images:** Supabase Storage.

---

## 2. Database Schema (PostgreSQL)

### 2.1. Enums & Custom Types
*   **Role:** `['USER', 'ADMIN']`
*   **OrderStatus:** `['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']`
*   **AttributeType:** `['TEXT', 'NUMBER', 'SELECT']`
*   **LayoutSlotType:** `['PRODUCT', 'TITLE']`

### 2.2. Tables

#### `profiles` (Extends `auth.users`)
*   `id` (uuid, PK, references `auth.users.id`)
*   `phone` (text, unique)
*   `full_name` (text)
*   `avatar_url` (text)
*   `role` (enum: Role, default: 'USER')
*   `sizes` (jsonb) - Stores user preferences e.g., `{ "shirt": "M", "shoe": "42" }`
*   `created_at` (timestamptz)

#### `addresses`
*   `id` (uuid, PK)
*   `user_id` (uuid, FK `profiles.id`)
*   `label` (text) - e.g., "Home"
*   `district` (text)
*   `address_line` (text)
*   `phone_contact` (text)

#### `categories` (Recursive Hierarchy)
*   `id` (uuid, PK)
*   `name` (text)
*   `parent_id` (uuid, FK `categories.id`, nullable)
*   `attribute_definitions` (jsonb)
    *   *Schema:* `[{ "name": "Size", "type": "SELECT", "options": ["S", "M"] }]`
    *   *Logic:* Child categories inherit these from parents in the frontend, but DB stores specific overrides or additions.

#### `products`
*   `id` (uuid, PK)
*   `sku` (text, unique)
*   `name` (text)
*   `description_html` (text) - Rich text from admin.
*   `price` (numeric)
*   `original_price` (numeric, nullable)
*   `stock` (int)
*   `category_id` (uuid, FK `categories.id`)
*   `image_url` (text) - Main image.
*   `gallery_urls` (text[]) - Array of additional images.
*   `specs` (jsonb) - Key-value pairs matching Category attributes. e.g., `{ "Size": "M", "Material": "Wool" }`
*   `is_featured` (boolean)
*   `is_trending` (boolean)
*   `is_new` (boolean)
*   `status` (text) - 'ACTIVE', 'DRAFT', 'ARCHIVED'
*   `rating` (numeric, default 0)
*   `review_count` (int, default 0)

#### `orders`
*   `id` (uuid, PK)
*   `user_id` (uuid, FK `profiles.id`)
*   `total_amount` (numeric)
*   `status` (enum: OrderStatus, default: 'PENDING')
*   `contact_phone` (text) - Snapshot at checkout time.
*   `created_at` (timestamptz)

#### `order_items`
*   `id` (uuid, PK)
*   `order_id` (uuid, FK `orders.id`)
*   `product_id` (uuid, FK `products.id`)
*   `quantity` (int)
*   `price_at_purchase` (numeric) - Snapshot price.
*   `selected_options` (jsonb) - e.g., `{ "Size": "L" }`.

#### `wishlists`
*   `user_id` (uuid, FK `profiles.id`)
*   `product_id` (uuid, FK `products.id`)
*   *Composite PK:* `(user_id, product_id)`

#### `site_layout` (Singleton or Versioned)
*   `id` (uuid, PK)
*   `is_active` (boolean)
*   `config` (jsonb)
    *   *Schema:* Array of `LayoutItem` from frontend PRD.
    *   `[{ "id": "slot_1", "type": "PRODUCT", "productId": "...", "colSpan": 2, "rowSpan": 2 }]`

---

## 3. Authentication & Security (RLS)

### 3.1. Auth Configuration
*   **Provider:** Phone (SMS).
*   **Settings:** Disable email confirmation (since using Phone).

### 3.2. Row Level Security (RLS) Policies

1.  **Public Read:**
    *   `products` (where status = 'ACTIVE')
    *   `categories`
    *   `site_layout` (where is_active = true)
2.  **Authenticated User Read/Write:**
    *   `profiles`: Read own, Update own.
    *   `addresses`: CRUD own.
    *   `wishlists`: CRUD own.
    *   `orders`: Read own.
3.  **Admin (Full Access):**
    *   Full CRUD on `products`, `categories`, `site_layout`, `orders`.
    *   Read all `profiles`.

*Note:* Use a helper function `is_admin()` in Postgres based on `profiles.role`.

---

## 4. GraphQL API (`pg_graphql`)

Supabase exposes `pg_graphql` automatically. The schema will mirror the tables above.

**Key Query Requirements:**
*   **Homepage:** Fetch `site_layout` and referenced `products` in a single query if possible, or frontend will hydrate.
*   **Filtering:** Use GraphQL filtering for `products` (e.g., `where: { price: { lte: 50000 }, category_id: { eq: "..." } }`).
*   **JSONB Filtering:** Ensure `pg_graphql` config allows filtering on `specs` JSONB column (requires specific GIN indexes).

---

## 5. Storage Buckets

1.  **`catalog-images`**
    *   **Public:** True.
    *   **Policies:**
        *   Read: Public.
        *   Upload/Delete: Admin only.
2.  **`avatars`**
    *   **Public:** True.
    *   **Policies:**
        *   Read: Public.
        *   Upload: Authenticated users (folder `/{user_id}/*`).

---

## 6. Edge Functions (Deno/TypeScript)

### 6.1. `generate-product-pitch`
*   **Trigger:** REST API (Called from Admin Dashboard Product Detail).
*   **Input:** `product_name`, `description`, `category`.
*   **Process:**
    1.  Check Admin Auth.
    2.  Initialize `@google/genai`.
    3.  Send prompt to Gemini Flash 2.5.
*   **Output:** JSON `{ pitch: string }`.

### 6.2. `place-order` (Transactional)
*   **Trigger:** REST API (Checkout "Pay" button).
*   **Input:** `user_id`, `items: [{ product_id, quantity }]`.
*   **Process:**
    1.  Start Database Transaction.
    2.  Check stock for all items. Throw error if insufficient.
    3.  Decrement stock for all items.
    4.  Create `orders` record.
    5.  Create `order_items` records.
    6.  (Optional) Send SMS notification via Twilio (Placeholder).
*   **Output:** `{ order_id: uuid, status: 'CONFIRMED' }`.

### 6.3. `search-products` (Optional - if SQL ILIKE is too slow)
*   Not required for MVP. Use PostgreSQL `websearch_to_tsquery` on `products` table for text search on name/description.

---

## 7. Clarifications & Questions for Implementation
1.  **Phone Provider:** Do you have a Twilio or Vonage account for the Supabase Auth SMS setup? *Assumption: We will set up the config in Supabase, but you need to provide keys.*
2.  **Payment Gateway:** Since QPay/Card is mocked on the frontend, the backend `place-order` function will assume payment was successful client-side or simply record it as 'PENDING' until a real payment webhook is integrated.
3.  **Realtime:** Do you need Admin dashboard to update live (e.g., new orders pop up)?
    *   *Requirement:* Enable Realtime on `orders` table for Admin usage.

---

## 8. Implementation Steps for Agent
1.  **Init:** Initialize Supabase project.
2.  **Migrations:** Create SQL migrations for tables, enums, and indexes.
3.  **RLS:** Apply RLS policies to all tables.
4.  **Functions:** Deploy `generate-product-pitch` and `place-order`.
5.  **Seed:** Create a `seed.sql` file that matches the `constants.ts` mock data from the frontend (converted to SQL `INSERT` statements).
