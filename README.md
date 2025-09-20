Team name- HACKSTREET BOYS
Team Members - 1. mihir mehta
               2. varun jain 
               3. vedant bhamare
               
               
Problem Statement: Underserved populations (rural households, students, women, elderly) often lack trust and practical financial literacy, making it difficult to adopt digital financial services effectively.   




rustWise2 - Tech Stack & Setup Guide

🛠️ TECH STACK

Core Framework
•  React 18.3.1 - Frontend JavaScript library
•  TypeScript 5.8.3 - Static type checking
•  Vite 5.4.19 - Build tool and development server
•  React Router DOM 6.30.1 - Client-side routing

UI & Styling
•  Tailwind CSS 3.4.17 - CSS framework
•  shadcn/ui - Component library
•  Framer Motion 12.23.16 - Animation library
•  Lucide React 0.462.0 - Icon library
•  Next Themes 0.3.0 - Theme management

Radix UI Components
•  @radix-ui/react-accordion
•  @radix-ui/react-dialog 
•  @radix-ui/react-dropdown-menu
•  @radix-ui/react-progress
•  @radix-ui/react-tabs
•  @radix-ui/react-tooltip
•  @radix-ui/react-avatar
•  @radix-ui/react-checkbox
•  @radix-ui/react-select
•  @radix-ui/react-slider
•  @radix-ui/react-switch

Data & Charts
•  Recharts 2.15.4 - Chart library
•  @tanstack/react-query 5.83.0 - Data fetching
•  Axios 1.12.2 - HTTP client

Voice & AI
•  @vapi-ai/web 2.3.10 - Voice AI integration
•  RecordRTC 5.6.2 - Audio recording

Forms & Validation
•  React Hook Form 7.61.1 - Form handling
•  @hookform/resolvers 3.10.0 - Form validation
•  Zod 3.25.76 - Schema validation

Utilities
•  class-variance-authority 0.7.1 - Component variants
•  clsx 2.1.1 - Conditional classes
•  tailwind-merge 2.6.0 - Tailwind class merging
•  date-fns 3.6.0 - Date utilities
•  uuid 13.0.0 - UUID generation
•  cmdk 1.1.1 - Command menu
•  input-otp 1.4.2 - OTP input
•  sonner 1.7.4 - Toast notifications
•  vaul 0.9.9 - Drawer component
•  embla-carousel-react 8.6.0 - Carousel
•  react-day-picker 8.10.1 - Date picker
•  react-resizable-panels 2.1.9 - Resizable panels

Development Tools
•  ESLint 9.32.0 - Linting
•  TypeScript ESLint 8.38.0 - TypeScript linting
•  @vitejs/plugin-react-swc 3.11.0 - React plugin
•  Autoprefixer 10.4.21 - CSS prefixing
•  PostCSS 8.5.6 - CSS processing
•  @tailwindcss/typography 0.5.16 - Typography plugin
•  globals 15.15.0 - Global variables



🚀 PROJECT SETUP INSTRUCTIONS

git clone <YOUR_GIT_URL>
cd trustwise2

npm install

# VAPI Configuration - Your actual credentials
VITE_VAPI_API_KEY=67028da2-644d-4aa9-9916-121d0821c9ff
VITE_VAPI_ASSISTANT_ID=
VITE_VAPI_BASE_URL=https://api.vapi.ai
VITE_VAPI_VOICE_ID=
VITE_VAPI_MODEL=gpt-3.5-turbo

npm run dev

npm run build
npm run build:dev
npm run preview
