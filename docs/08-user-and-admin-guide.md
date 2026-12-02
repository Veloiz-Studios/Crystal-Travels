# User & Administrator Guide

## 1. Customer Booking Guide
1. Browse services (`/services`), fleet categories (`/fleet`), and tour packages (`/packages`).
2. Open **Book a Ride** (`/book`), select a **Trip Type**, enter **Pickup** and **Destination** (pick suggestions when available to see an estimated route preview), choose **Pickup Date & Time (IST)** and **Passengers**, and enter your mobile number.
3. Submit your request to receive a unique **Booking Reference** (`CTT-XXXXXX`).
4. **Important:** Your booking is initially **PENDING**. Our team will call or WhatsApp you to confirm vehicle availability and agree on the INR fare before dispatch.

---

## 2. Administrator Operations Guide (`/admin`)
1. Sign in at `/admin/login` (accounts are created exclusively by the `OWNER` or via `scripts/bootstrap-owner.mjs`).
2. **Verify & Quote (`/admin/bookings/[id]`):**
   - Review trip details, estimated route map, and customer phone/WhatsApp links.
   - Call/message the customer manually, enter the **Quoted Fare (INR)** and internal notes, and update status `PENDING → CONTACTED → CONFIRMED`.
3. **Assign Driver & Vehicle:**
   - On a `CONFIRMED` booking, select an active driver, available vehicle, and assignment time window.
   - Overlapping schedules are automatically blocked by PostgreSQL exclusion constraints; only `ADMIN` or `OWNER` can override with a documented reason.
4. **Complete & Record Manual Payment:**
   - Transition `ASSIGNED → COMPLETED` after the trip finishes and log cash/UPI/bank payments under **Manual Payment Tracking** (non-gateway ledger).
5. **Website CMS (`/admin/content`) & Owner Settings (`/admin/settings`):**
   - `ADMIN`/`OWNER` publish services, destinations, packages, gallery photos, and verified testimonials.
   - `OWNER` manages business contact details, office map coordinates, brand colors, and staff accounts.
