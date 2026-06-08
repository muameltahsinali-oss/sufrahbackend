# Mall Platform — Restaurant Discovery & Promotion Report

This report outlines the implementation details, database additions, ranking algorithm, operating status logic, brand customization rules, validation results, and future expansion opportunities for the **Restaurant Discovery & Promotion Sprint** on the Mall Platform.

---

## 1. Files Modified / Created

### Backend (Laravel API)
* **Migrations**:
  * [NEW] `2026_06_08_092108_create_mall_promotions_table.php` (Creates `mall_promotions` table).
* **Models**:
  * [NEW] [MallPromotion.php](file:///C:/Users/muame/Safrah/backend/app/Models/MallPromotion.php)
  * [MODIFY] [Mall.php](file:///C:/Users/muame/Safrah/backend/app/Models/Mall.php) (Adds `promotions` HasMany relation).
  * [MODIFY] [Menu.php](file:///C:/Users/muame/Safrah/backend/app/Models/Menu.php) (Adds `promotions` HasMany relation).
* **Controllers**:
  * [NEW] [MallPromotionController.php](file:///C:/Users/muame/Safrah/backend/app/Http/Controllers/Api/Mall/MallPromotionController.php) (Dashboard promotions CRUD).
  * [MODIFY] [PublicMallController.php](file:///C:/Users/muame/Safrah/backend/app/Http/Controllers/Api/Mall/PublicMallController.php) (Smart ranking, timezone operating status checks, public events endpoint).
* **Routes**:
  * [MODIFY] [api.php](file:///C:/Users/muame/Safrah/backend/routes/api.php) (Registers promotions CRUD resources and public events logging).

### Frontend (Next.js)
* **API bindings**:
  * [MODIFY] [menu.api.js](file:///C:/Users/muame/Safrah/features/menu/menu.api.js) (Binds promotions CRUD and analytics events).
* **Dashboard pages**:
  * [NEW] [page.jsx](file:///C:/Users/muame/Safrah/app/mall-dashboard/promotions/page.jsx) (Promotions management page for Mall Manager).
  * [MODIFY] [layout.jsx](file:///C:/Users/muame/Safrah/app/mall-dashboard/layout.jsx) (Adds sidebar promotions link).
  * [MODIFY] [page.jsx](file:///C:/Users/muame/Safrah/app/tenant-dashboard/menu/settings/page.jsx) (Supports brand settings, logos, and operating hours customization for tenants).
* **Public views**:
  * [MODIFY] [MallExperience.jsx](file:///C:/Users/muame/Safrah/components/mall/MallExperience.jsx) (Upgraded discovery layout, operating status badges, and clicks tracking).

---

## 2. Database Changes

Created `mall_promotions` table:
* `id` (unsigned big integer, auto increment)
* `mall_id` (unsigned big integer, foreign key referencing `malls.id`, cascade)
* `menu_id` (unsigned big integer, foreign key referencing `menus.id`, cascade)
* `type` (string: `featured` / `week` / `sponsored`)
* `title` (string)
* `description` (text, nullable)
* `position_weight` (integer, default 0, sponsored boost weight)
* `starts_at` (timestamp, nullable)
* `ends_at` (timestamp, nullable)
* `status` (string: `active` / `disabled`)
* `created_at` & `updated_at` (timestamps)

---

## 3. Promotion Architecture

The promotions architecture isolates Mall Manager controls from individual Tenant configurations:
1. **Mall Manager Controls**: Mall Managers create promotions scheduling individual restaurants (menus) inside the food court.
2. **Type Segregation**:
   * **Featured / Week**: Highlighted in a premium banner section at the very top of the public mall homepage.
   * **Sponsored**: Boosted in position and visually distinct with a "Sponsored" badge.
3. **Tenant Insulation**: Restaurants do not manage promotions directly. They cannot edit or override placements, ensuring the Mall Manager has final authority over discovery hierarchy.

---

## 4. Smart Ranking Formula

The ranking engine calculates a dynamic **Visibility Score** for each restaurant when loading the public mall catalog:

$$\text{Visibility Score} = \text{OpenNowWeight} + \text{FeaturedWeight} + \text{SponsoredWeight} + \text{PopularityScore} + \text{NewestScore}$$

### Weights breakdown:
* **OpenNowWeight**: $+1000$ points if the restaurant is currently open. $0$ points if closed. This guarantees that open restaurants always rank above closed ones.
* **FeaturedWeight**: $+500$ points if the restaurant is currently active as the Featured/Week promotion.
* **SponsoredWeight**: $+300 + \text{position\_weight}$ points if the restaurant has an active sponsored promotion.
* **PopularityScore**: Up to $+100$ points based on deterministic user interaction logs (views, clicks).
* **NewestScore**: A tiny decimal tie-breaker ($ID / 10000$) to rank newly joined restaurants higher when all other factors are equal.

---

## 5. Operating Status (Open Hours) Logic

Calculated dynamically in the backend (using `Asia/Baghdad` UTC+3 timezone):
1. Reads `settings.operating_hours` array from the restaurant settings.
2. Identifies current day (e.g. `monday`).
3. If marked as `closed`, returns `closed`.
4. Compares current time `HH:MM` against `open` and `close` times (supporting overnight shifts).
5. If open, calculates minutes left before closing:
   * If $\le 120$ minutes, returns status as `closing_soon` with a dynamic countdown (e.g., "Closes in 45m").
   * Else, returns `open_now` with a description (e.g., "Closes at 10:00 PM").
6. If closed, returns `closed` with next opening details (e.g., "Opens at 5:00 PM").

---

## 6. Restaurant Profile System

Tenants can customize their identity while keeping layout, routing, and promotions controlled by the mall:
* **Allowed Brand Customizations** (saved in `settings` JSON):
  * **Logo & Cover Image**: Custom asset URLs.
  * **Accent Color**: hex color code used for highlights in their menu page.
  * **Short Description**: Brand bio.
  * **Operating Hours**: Schedule grid per weekday.
  * **Contacts**: Phone, WhatsApp, Instagram, Website.
* **Restricted Controls**:
  * Cannot update page template (hard-locked to `mall-browse`).
  * Cannot access Mall Dashboard layout configurations or promotions scheduling.

---

## 7. Analytics Events Added

Integrated in both the frontend (click tracking) and backend (`MallEvent` model):
* **`featured_restaurant_click`**: Logged when a user clicks the Featured Restaurant card.
* **`sponsored_restaurant_click`**: Logged when a user clicks any Sponsored Restaurant card.
* **`restaurant_discovery_source`**: Tracks where the user navigated from (Featured Banner, Open Now, Sponsored grid, Categories).

Logged to the database with:
* `mall_id`
* `event_type`
* `payload` (contains `menu_id` and extra browser context)
* Client IP & User Agent.

---

## 8. Validation Results

A dedicated PHPUnit test file [MallPromotionTest.php](file:///C:/Users/muame/Safrah/backend/tests/Feature/MallPromotionTest.php) has been written and passes successfully:
* **`test_mall_owner_can_manage_promotions`**: Verifies CRUD actions, database storage, and active promotions retrievals.
* **`test_cannot_create_promotion_for_non_mall_restaurant`**: Assures that a restaurant must belong to the mall to be promoted.
* **`test_smart_ranking_and_operating_hours_on_public_mall_page`**: Validates timezone-aware status calculations (Open, Closed) and the priority weights of the smart ranking engine.
* **`test_can_log_analytics_events_publicly`**: Verifies that click events are successfully posted and stored.

Ran `php artisan test` and all 70 tests passed.

---

## 9. Remaining Opportunities

1. **Promotion Performance Reports**: Integrate event logs into the Mall Analytics Dashboard to show managers CTR (Click-Through Rate) and conversion graphs.
2. **Dynamic Sponsored Auctions**: Allow restaurant owners to bid for sponsored slots directly in their tenant dashboard, automating promotions approval.
3. **Geo-Location Sorting**: Add distance factors into the smart ranking visibility score for malls with multiple branches.
