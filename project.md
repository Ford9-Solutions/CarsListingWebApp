cat > PROJECT.md <<'EOF'
# World Motor Company Ltd. Japan
## Website Project Documentation

## 1. Project Overview

We are building a professional, responsive vehicle-export website for:

**World Motor Company Ltd. Japan**

- Business: Used Car and Truck Exporter
- Established: 2012
- Market: International vehicle buyers
- Website type: Responsive business and vehicle marketplace website

Our competitor and primary reference website is:

https://www.sbtjapan.com/

We want to build a simpler version of the same type of website, using the important marketplace features and user flows as inspiration.

SBT Japan is a reference only. We must use our own company identity, content, branding, and design.

---

## 2. Main Objective

Build a proper professional website that works on:

- Desktop
- Laptop
- Tablet
- Mobile

This is NOT a mobile-app-style website.

The mobile version must be a responsive version of the website, not a separate app interface.

The website should allow customers to:

1. Browse available vehicles.
2. Search vehicles by different criteria.
3. Apply multiple filters.
4. View vehicle details and images.
5. Save favourite vehicles (if enabled).
6. Contact the company about a vehicle.
7. Learn about World Motor and its export services.

---

## 3. Company Branding

### Company name
World Motor Company Ltd. Japan

### Logo
Use the existing company logo:

`src/appassets/logos/Glossy World Motor Chrome Badge.png`

Do not replace it with another logo.

### Brand colours

| Colour | Hex | Usage |
|---|---|---|
| Deep Navy | #0B1F3A | Primary brand colour |
| Racing Red | #D7192D | Buttons and important actions |
| Metallic Silver | #C7CDD4 | Borders and secondary details |
| Off White | #F5F6F7 | Backgrounds |
| Charcoal | #171C25 | Main text |
| White | #FFFFFF | Cards and sections |

### Design direction

- Modern automotive business appearance.
- Professional and trustworthy.
- Clean layouts.
- Strong vehicle photography.
- Clear typography.
- Easy navigation.
- Consistent spacing.
- Red should be used selectively for important actions.

---

## 4. Competitor Reference: SBT Japan

Website: https://www.sbtjapan.com/

We want to study and use the following general website features as inspiration:

- Header and navigation.
- Vehicle search system.
- Make and model selection.
- Body-type filters.
- Price filters.
- Year and mileage filters.
- Vehicle listing cards.
- Vehicle detail pages.
- Advanced search.
- Customer enquiry flow.
- Company information.
- Export-related information.

### Important

We are not copying SBT Japan's branding, logo, text, images, or exact design.

We are building our own simpler website with similar core functionality.

---

## 5. Website Structure

### A. Homepage

The homepage should include:

1. Website header.
2. Company logo.
3. Navigation menu.
4. Hero section.
5. Main vehicle search panel.
6. Browse by vehicle category.
7. Browse by manufacturer.
8. Featured vehicles.
9. About World Motor section.
10. Export/service information.
11. Contact call to action.
12. Footer.

Featured vehicles must use actual client-approved inventory when available.

### B. Vehicle Search Page

A dedicated page showing:

- Search results.
- Filter controls.
- Sorting options.
- Vehicle cards.
- Pagination or load more.
- Active filter information.
- Empty results state.

### C. Vehicle Details Page

Each vehicle should have:

- Vehicle image gallery.
- Make and model.
- Manufacturing year.
- Stock ID.
- Price, when supplied.
- Mileage.
- Fuel type.
- Transmission.
- Engine information.
- Other available specifications.
- Vehicle description.
- Enquiry button/form.
- Related vehicles, if available.

### D. About Us Page

Include approved company information:

- Company introduction.
- Established in 2012.
- Business overview.
- Company history.
- Company photographs, if provided.

### E. Export/Services Page

Explain the company's actual export services and process.

Do not invent shipping costs, destinations, delivery timelines, or guarantees.

### F. Contact Page

Include verified:

- Email address.
- Telephone number.
- Fax number, if required.
- Office address.
- Contact form.

Company contact details must be confirmed before production.

---

## 6. Main Vehicle Search System

The search system is one of the most important parts of the website.

The main search should contain:

1. Make & Model
2. Body Type
3. Vehicle Price
4. Year
5. Mileage
6. Stock ID / Keywords

Each filter should have a clear selection indicator, such as a plus icon.

When the user clicks a filter, its selection interface should open.

### A. Make & Model

When clicked:

- Open a dedicated selection modal or screen.
- Show a searchable manufacturer list.
- Allow users to search manually.
- Display manufacturer logos only when genuine assets are available.
- Let users select a manufacturer.
- After selecting a manufacturer, show its available models.
- Allow users to search models.
- Allow users to go back without losing their selection.
- Provide an Apply button.

Example manufacturers:

- Toyota
- Honda
- Nissan
- Suzuki
- Mazda
- Mitsubishi
- Subaru
- Lexus
- Daihatsu
- Isuzu
- Hino
- BMW
- Mercedes-Benz
- Audi

These are example options, not a confirmed inventory list.

Do not invent vehicle counts.

### B. Body Type

Initial options:

- SUV
- Sedan
- Hatchback
- Wagon
- Van
- Truck
- Coupe
- Convertible
- Bus
- Other

### C. Vehicle Price

Include:

- Minimum price.
- Maximum price.
- Currency selection or clear currency label.
- Optional price presets.

Confirm the company's actual supported currency before launch.

### D. Year

Include:

- Minimum year.
- Maximum year.

Prevent invalid ranges.

### E. Mileage

Include:

- Minimum mileage.
- Maximum mileage.
- Clearly labelled unit (km or miles).

### F. Stock ID / Keywords

Allow users to search using:

- Vehicle stock ID.
- Make/model keywords.
- Other supported vehicle keywords.

### G. Search Button

When the user clicks Search:

- Apply all selected filters together.
- Navigate to the results page.
- Show matching vehicles.
- Preserve selected filters.
- Display a helpful empty state when no vehicles match.

Provide a Reset/Clear option.

---

## 7. Vehicle Listing Cards

Each vehicle card should display available information such as:

- Vehicle image.
- Make.
- Model.
- Year.
- Price.
- Mileage.
- Fuel type.
- Transmission.
- Stock ID.
- Favourite button.
- View Details action.

Cards should have consistent dimensions and responsive layouts.

Never show fake stock counts, availability, or prices as real information.

---

## 8. Responsive Design Requirements

### Desktop

- Full website navigation.
- Spacious hero section.
- Multi-column search layout.
- Multi-column vehicle grid.
- Clear content sections.

### Tablet

- Adapted navigation.
- Search fields arranged in fewer columns.
- Responsive vehicle grid.
- Comfortable spacing.

### Mobile

- Compact responsive website header.
- Mobile navigation menu.
- Search fields stacked or opened in a selection panel.
- Readable vehicle cards.
- Properly sized buttons.
- No horizontal overflow.

Do not use a fixed app-style bottom navigation as the main website navigation.

---

## 9. Customer Features

Potential customer features:

- Sign in.
- Register.
- Password recovery.
- Save favourite vehicles.
- Remove favourites.
- Submit vehicle enquiries.

Implement these according to the client's final requirements and backend support.

Customers must NOT be able to publish their own vehicles.

This is the company's own vehicle inventory marketplace.

---

## 10. Admin Dashboard

The admin dashboard is for company staff only.

Admins should be able to:

- Add vehicles.
- Edit vehicles.
- Delete or archive vehicles according to business rules.
- Upload multiple vehicle images.
- Update prices.
- Update specifications.
- Manage stock status.
- Manage vehicle categories.
- Manage manufacturers and models.

Potential vehicle fields:

- Stock ID
- Make
- Model
- Model code
- Year
- Month
- Price
- Currency
- Mileage
- Body type
- Fuel type
- Transmission
- Steering
- Drivetrain
- Engine size
- Exterior colour
- Description
- Images
- Inventory status

Admin permissions must be enforced by the backend, not just by hiding frontend buttons.

---

## 11. Advanced Filters — Future Scope

These can be implemented after the main search system works.

- Model code.
- Registration year/month.
- Engine size.
- Fuel type.
- Transmission.
- Steering.
- Drivetrain.
- Exterior colour.
- Vehicle options.
- Truck type.
- Truck engine.
- Payload.
- Gross weight.
- Inventory location.
- Export port.

Only implement filters supported by actual vehicle data.

---

## 12. Data and Backend

The initial frontend may use mock/sample vehicle data.

However:

- Clearly identify sample data during development.
- Do not present sample vehicles as actual inventory.
- Keep mock data separate from UI components.
- Prepare the frontend for API integration.
- Confirm the backend API contract before integration.
- Keep private credentials out of frontend code.
- Protect admin operations on the server.

The client will provide or confirm actual inventory and backend/API details.

---

## 13. Technical Stack

Current project stack:

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide React
- Firebase packages are installed; confirm their intended role before implementation.

Keep the existing project structure unless there is a clear technical reason to change it.

Do not unnecessarily rewrite working code.

---

## 14. Development Phases

### Phase 1 — Website Foundation

- Inspect existing project.
- Confirm logo path.
- Set up brand colours.
- Build responsive header.
- Build footer.
- Establish shared layout.

### Phase 2 — Homepage

- Hero section.
- Search panel.
- Browse categories.
- Browse manufacturers.
- Featured vehicles.
- Company information.

### Phase 3 — Search Functionality

- Make/model selection.
- Body type selection.
- Price range.
- Year range.
- Mileage range.
- Stock ID and keyword search.
- Apply and reset functionality.

### Phase 4 — Search Results

- Vehicle cards.
- Filters.
- Sorting.
- Pagination.
- Empty states.

### Phase 5 — Vehicle Details

- Image gallery.
- Vehicle specifications.
- Description.
- Enquiry form.

### Phase 6 — Backend Integration

- Connect actual inventory API.
- Replace mock data.
- Connect enquiry submission.
- Add authentication if required.

### Phase 7 — Admin Dashboard

- Admin login.
- Inventory management.
- Vehicle forms.
- Image uploads.
- Stock management.

### Phase 8 — Testing

Test:

- Desktop.
- Laptop.
- Tablet.
- Mobile.
- Search functionality.
- Filter combinations.
- Navigation.
- Forms.
- Loading states.
- Error states.
- Build and production readiness.

---

## 15. Development Rules

1. Build a proper responsive website, not a mobile-only app interface.
2. Use SBT Japan as a functional reference, not as a branding template.
3. Use World Motor's actual logo and colours.
4. Keep the website simple and professional.
5. Prioritize the main vehicle search experience.
6. Do not invent company information or live inventory.
7. Do not add unnecessary features before the core website works.
8. Keep frontend and backend responsibilities separate.
9. Reuse existing working code where appropriate.
10. Make changes in small, testable steps.
11. Run the production build after significant changes.
12. Keep the interface consistent across all screen sizes.

---

## 16. Information to Confirm Before Launch

The following information must be verified with the client:

- Official company email spelling.
- Official telephone and fax formatting.
- Correct address spelling and romanization.
- Corporate registration details.
- Actual vehicle inventory.
- Vehicle prices and currency.
- Mileage units.
- Shipping/export services.
- Supported destination countries.
- Customer account requirements.
- Enquiry submission destination.
- Privacy policy and terms.

Do not publish unverified contact or business information.

---

## Final Project Direction

Build a simple, professional, responsive vehicle-export website for **World Motor Company Ltd. Japan**, using **SBT Japan as the competitor/reference for core marketplace functionality**.

The main priority is:

**Homepage → Vehicle Search → Search Results → Vehicle Details → Customer Enquiry**

Everything else should support this main journey.
EOF