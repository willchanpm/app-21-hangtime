# 🧗 Hangtime

Hangtime is a modern web application that helps climbers discover and connect with climbing gyms. Built with Next.js and Tailwind CSS, it provides a seamless experience for finding, rating, and tracking your favorite climbing spots.

## ✨ Features

### ⭐ Hangtime+

Premium membership with exclusive perks:

- 🎟️ Free monthly day pass to partner gyms
- ☕ Monthly coffee or snack at gym cafes
- 🧗 25% off private coaching sessions
- 📚 Discounted climbing courses
- 📊 Advanced climbing stats and trends
- 🏅 Custom profile badges
- 🚀 Early access to new features

Flexible pricing:

- Monthly: $4.99
- Yearly: $49.99 (Save 17%)
- 7-day free trial
- Cancel anytime

### 🏢 Gym Directory

- Browse a comprehensive list of climbing gyms
- Search by name or location
- Filter by available facilities
- View detailed information about each gym

### 🏠 Home Gym

- Set your preferred climbing gym as your "Home Gym"
- Quick access to your home gym's information
- Easily identifiable with a home badge

### 👤 Profile

- Track your climbing progress
- View your climbing stats
- See your recent activity
- Manage your home gym preference

### 🏪 Gym Profiles

- Detailed information about each gym
- High-quality images and facility listings
- Operating hours and location details
- Interactive features:
  - Set as home gym
  - Rate the gym
  - Mark as visited

## 🛠️ Technical Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Heroicons
- **State Management**: React Hooks
- **Data Persistence**: Local Storage (for demo)

## 🎨 Design System

### Colors

- Primary: `#50BFEF`
- Accent: `#F06EAA`
- Background Soft: `#F3CFEF`
- Text Dark: `#2B2B2B`
- Text Muted: `#6B7280`

### Components

- Modern, clean UI
- Responsive design
- Consistent spacing and typography
- Interactive elements with hover states
- Loading states and error handling

## 🚀 Getting Started

1. Clone the repository:

   ```bash
   git clone [repository-url]
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📱 Mobile-First Design

The app is built with a mobile-first approach, featuring:

- Responsive layouts
- Touch-friendly interface
- Bottom navigation for mobile users
- Adaptive content display

## 🔜 Future Enhancements

- User authentication
- Real-time gym capacity
- Class schedules and booking
- Social features for climbers
- Route tracking and grading
- Community reviews and ratings
- Integration with climbing apps
- Additional Hangtime+ perks and rewards

## 📄 License

MIT License - feel free to use this project for learning or building your own applications!

## Gym directory

The directory is a static snapshot. Search, straight-line distance ranking and optional browser geolocation run locally. Without location access the reference point is Brisbane CBD. The illustrations are abstract, and facility filters match only recorded features. A missing feature does not imply the gym lacks it.

The modified database in [public/gyms.json](public/gyms.json) is available under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). It uses [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and nearest-city labels adapted from [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Map coverage varies. Names, hours and facilities can change. Nearby city and country labels are estimates when addresses are missing.

The 1 January 2027 snapshot includes 77 Australian listings. The 73 entries in [scripts/au.tsv](scripts/au.tsv) link to the operators used for the manual review. The checked flag indicates an operator match, not a guarantee of current hours or facilities. Four other leads need direct confirmation (Albury, Cootamundra, Defy Gravity and Rocket Climbing). Crank and Wall Walkers use approximate property pins from OSM. Brisbane hours reflect regular schedules only.

To refresh, run `python3 scripts/directory.py "$(mktemp -d)"` from the project root with curl installed. The importer retrieves Overpass and GeoNames data once per cache directory. Reuse an existing cache path for offline review. Check removals and new venues, recheck operator details, and review the diff before committing the snapshot. No live queries to Overpass are made by visitors.
