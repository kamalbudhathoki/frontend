# SocialHub Frontend - Complete File Structure

## Project Directory Tree

```
frontend1/react/
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.jsx              (Reusable button component)
│   │   │   ├── input.jsx               (Text input field)
│   │   │   ├── textarea.jsx            (Multi-line text input)
│   │   │   ├── card.jsx                (Card container with sub-components)
│   │   │   ├── avatar.jsx              (User avatar component)
│   │   │   ├── loader.jsx              (Loading spinner)
│   │   │   └── alert.jsx               (Alert/notification component)
│   │   ├── Header.jsx                  (Navigation header with search)
│   │   ├── PostCard.jsx                (Individual post display card)
│   │   └── CreatePostForm.jsx          (Form to create new posts)
│   ├── pages/
│   │   ├── Feed.jsx                    (Main feed page with posts)
│   │   ├── Login.jsx                   (User login page)
│   │   ├── Register.jsx                (User registration page)
│   │   ├── Profile.jsx                 (User profile with edits)
│   │   └── Search.jsx                  (Search results page)
│   ├── store/
│   │   ├── store.js                    (Redux store configuration)
│   │   └── slices/
│   │       ├── authSlice.js            (Auth state management)
│   │       ├── postSlice.js            (Posts state management)
│   │       └── userSlice.js            (Users state management)
│   ├── services/
│   │   ├── api.js                      (Axios HTTP client)
│   │   ├── authService.js              (Auth API calls)
│   │   ├── postService.js              (Posts API operations)
│   │   └── userService.js              (Users API operations)
│   ├── lib/
│   │   └── utils.js                    (Utility functions - cn)
│   ├── App.jsx                         (Main app component with routing)
│   ├── main.jsx                        (React DOM entry point)
│   └── index.css                       (Global styles with Tailwind)
├── public/
│   └── vite.svg                        (Vite logo)
├── .env.local                          (Environment variables)
├── .env.example                        (Environment template)
├── vite.config.js                      (Vite configuration)
├── tailwind.config.js                  (Tailwind CSS config)
├── postcss.config.js                   (PostCSS configuration)
├── eslint.config.js                    (ESLint rules)
├── package.json                        (Dependencies)
├── package-lock.json                   (Dependency lock file)
├── index.html                          (HTML entry point)
├── README.md                           (Original project README)
├── FRONTEND_README.md                  (Complete frontend documentation)
├── QUICK_START.md                      (5-minute quick start guide)
├── PROJECT_SUMMARY.md                  (Project overview and status)
├── API_INTEGRATION_GUIDE.md            (Backend integration specifications)
├── COMPONENT_REFERENCE.md              (Component usage guide)
└── FILE_STRUCTURE.md                   (This file)
```

## File Descriptions

### Configuration Files

#### `vite.config.js`
- Vite build configuration
- React plugin setup
- Development server settings

#### `tailwind.config.js`
- Tailwind CSS configuration
- Color scheme definitions
- Dark mode setup
- Custom theme extensions

#### `postcss.config.js`
- PostCSS plugin configuration
- Tailwind CSS processing
- Autoprefixer setup

#### `.env.local` & `.env.example`
- API base URL configuration
- Environment variables
- Local development settings

#### `package.json`
- Project metadata
- NPM scripts (dev, build, lint, preview)
- Dependencies list
- Dev dependencies

### Core Application Files

#### `src/App.jsx`
- Main React application component
- Router setup with React Router
- Route definitions
- PrivateRoute component for protected routes

#### `src/main.jsx`
- React DOM entry point
- Redux Provider wrapper
- Application bootstrap

#### `src/index.css`
- Global Tailwind CSS imports
- Custom animations
- Scrollbar styling
- CSS variables

### Components (7 UI + 3 Feature Components)

#### UI Components (`src/components/ui/`)

**button.jsx**
- CVA (class-variance-authority) variants
- Size options: default, sm, lg, icon
- Style variants: default, destructive, outline, secondary, ghost, link

**input.jsx**
- Basic text input
- Tailwind styled
- Supports all HTML input attributes

**textarea.jsx**
- Multi-line text input
- Auto-sizing support
- Tailwind styled

**card.jsx**
- Container component
- Sub-components: CardHeader, CardTitle, CardDescription, CardContent, CardFooter
- Responsive padding

**avatar.jsx**
- User profile pictures
- Fallback initials
- Circle styling

**loader.jsx**
- Loading spinner
- 3 sizes: sm, md, lg
- Animated border

**alert.jsx**
- Notification component
- 3 variants: default, destructive, success
- Title and description sub-components

#### Feature Components (`src/components/`)

**Header.jsx**
- Navigation bar
- Logo with icon
- Search functionality
- User menu
- Mobile responsive hamburger menu
- Authentication-aware links

**PostCard.jsx**
- Post display component
- Author avatar and info
- Post content and images
- Like button with counter
- Comment count
- Edit/delete buttons (owner only)
- Formatted timestamps

**CreatePostForm.jsx**
- Post creation form
- Rich textarea input
- Image upload with preview
- Character counter
- Form validation
- Error handling
- Loading state

### Pages (5 Page Components)

**Feed.jsx**
- Main posts feed
- Post list with pagination
- Create post form (authenticated)
- Loading/error states
- Sign-in prompt (unauthenticated)

**Login.jsx**
- Login form
- Email and password fields
- Form validation
- Error display
- Link to register
- Redux integration

**Register.jsx**
- Registration form
- Username, email, password fields
- Password confirmation
- Validation checks
- Error handling
- Link to login

**Profile.jsx**
- User profile display
- Profile picture with upload
- Username and bio editing
- Follower/following counts
- User's posts list
- Edit mode toggle
- Image preview

**Search.jsx**
- Search results page
- Two tabs: Posts and Users
- Search results display
- User cards with quick profile access
- Loading states
- Empty states

### State Management (`src/store/`)

**store.js**
- Redux store configuration
- Combines all reducers
- Middleware setup

**authSlice.js**
- User authentication state
- Actions: login, register, logout
- Manages user and token
- Loading and error states
- LocalStorage persistence ready

**postSlice.js**
- Posts and feed state
- Actions for CRUD operations
- Like/unlike functionality
- Pagination state
- Search results

**userSlice.js**
- User profile state
- Search results
- Loading and error states
- Profile update actions

### Services (`src/services/`)

**api.js**
- Axios HTTP client
- Base URL configuration
- Authorization header injection
- Token management
- Request/response interceptors

**authService.js**
- login() - User login API call
- register() - User registration
- getCurrentUser() - Fetch current user
- logout() - Clear local token

**postService.js**
- getAllPosts() - Get posts with pagination
- getPostById() - Get single post
- createPost() - Create new post
- updatePost() - Edit post
- deletePost() - Remove post
- likePost() / unlikePost() - Like functionality
- getUserPosts() - Get user's posts
- searchPosts() - Search posts

**userService.js**
- getUserProfile() - Get user data
- updateProfile() - Update user info
- searchUsers() - Search users
- followUser() / unfollowUser() - Follow functionality
- getFollowers() / getFollowing() - Get user lists

### Utilities (`src/lib/`)

**utils.js**
- cn() function for Tailwind class merging
- Uses clsx and tailwind-merge
- Prevents class conflicts

### Documentation Files

**FRONTEND_README.md**
- Complete project documentation
- Features overview
- Installation instructions
- API integration guide
- State management explanation
- Troubleshooting guide
- Development guidelines

**QUICK_START.md**
- 5-minute setup guide
- Available pages and routes
- Feature testing checklist
- Project structure overview
- Common commands
- Troubleshooting tips

**PROJECT_SUMMARY.md**
- Project overview
- File structure summary
- Key features checklist
- Dependencies list
- API integration points
- Redux state structure
- Getting started
- Architecture overview

**API_INTEGRATION_GUIDE.md**
- Complete API specifications
- Request/response formats
- All endpoint documentation
- Error handling guide
- Authorization details
- CORS configuration
- Testing examples
- Data validation requirements

**COMPONENT_REFERENCE.md**
- UI component documentation
- Props interfaces
- Usage examples
- Component hierarchy
- Styling classes
- Best practices
- Performance tips
- Accessibility notes

**FILE_STRUCTURE.md**
- This file
- Directory tree
- File descriptions
- Purpose of each file

## File Statistics

```
Total Files: 40+
Total Components: 10
Total Pages: 5
Total Store Slices: 3
Total Services: 4
Total UI Components: 7
Total Documentation: 6
Lines of Code: ~3,500+
```

## Installation & Setup Files

```
node_modules/          - Installed dependencies (created by npm install)
package.json           - Project manifest
package-lock.json      - Dependency lock file
```

## How to Find What You Need

### Looking for UI Components?
→ Check `src/components/ui/` directory

### Looking for Pages?
→ Check `src/pages/` directory

### Looking for State Management?
→ Check `src/store/slices/` directory

### Looking for API Calls?
→ Check `src/services/` directory

### Looking for How to Use Components?
→ Read `COMPONENT_REFERENCE.md`

### Looking for Backend Integration?
→ Read `API_INTEGRATION_GUIDE.md`

### Looking for Quick Setup?
→ Read `QUICK_START.md`

### Looking for Complete Documentation?
→ Read `FRONTEND_README.md`

## File Modification Guide

### To Add a New Page
1. Create file in `src/pages/YourPage.jsx`
2. Add route in `src/App.jsx`
3. Add navigation link in `src/components/Header.jsx`

### To Add a New Component
1. Create file in `src/components/YourComponent.jsx`
2. Import and use in pages
3. Document in `COMPONENT_REFERENCE.md`

### To Add State Management
1. Create slice in `src/store/slices/yourSlice.js`
2. Add to store in `src/store/store.js`
3. Use with `useDispatch` and `useSelector`

### To Add API Integration
1. Create service in `src/services/yourService.js`
2. Use in components with `try/catch`
3. Dispatch Redux actions

## Maintenance Notes

### Regular Updates
- Update `package.json` dependencies monthly
- Review `eslint` rules quarterly
- Update Tailwind CSS when new versions available

### Performance
- Monitor component re-renders
- Keep Redux selectors optimized
- Lazy load heavy components

### Security
- Keep dependencies updated
- Review authentication flow regularly
- Validate all user inputs

---

This file structure follows React best practices and scalable project organization. All files are properly organized by feature and type for easy maintenance and future expansion.

Last Updated: January 24, 2026
