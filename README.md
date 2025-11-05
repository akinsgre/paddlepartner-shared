# @paddlepartner/shared

Shared TypeScript types and interfaces for Paddle Partner applications.

## Installation

### Local Development (npm link)

```bash
# In the shared package directory
npm install
npm run build
npm link

# In your project (web or mobile)
npm link @paddlepartner/shared
```

### Using in Projects

```typescript
import { Activity, User, SharedWaterBodySection } from '@paddlepartner/shared'

const activity: Activity = {
  name: 'Morning Paddle',
  type: 'Kayaking',
  sportType: 'kayaking',
  startDate: new Date().toISOString(),
  distance: 5000,
  movingTime: 3600
}
```

## Development

```bash
# Build once
npm run build

# Watch mode (auto-rebuild on changes)
npm run watch

# Clean build artifacts
npm run clean
```

## Structure

```
paddlepartner-shared/
├── src/
│   ├── types.ts      # All shared types
│   └── index.ts      # Package entry point
├── dist/             # Compiled output
├── package.json
├── tsconfig.json
└── README.md
```

## Types Included

- **User**: User profile and authentication
- **Activity**: Paddle activity data
- **SharedWaterBody**: Water body locations
- **SharedWaterBodySection**: Specific sections of water bodies
- **PaddleType**: Types of paddle sports
- **InvitedUser**: User invitation system
- **API Responses**: Standardized API response types
