# 5 Core AI Standards for EeZee Conceptz

Use this document to guide your AI system for professional-grade engineering.

## 🎯 Standard 1: Architecture Skill
**Applies to:** Every code change, new feature, backend design

### What it means:
- Use modular, scalable structure
- Separate concerns (routes, services, controllers)
- Design for future growth
- Avoid spaghetti code

### In Your Project:
```
backend/
├── routes/          ← API endpoints
├── middleware/      ← Authentication, validation
├── config/          ← Database, environment
└── services/        ← Business logic (future)

src/
├── components/      ← Reusable UI
├── pages/           ← Full page views
├── hooks/           ← React logic (future)
└── services/        ← API calls (future)
```

### AI Prompt Enforcement:
> "Use modular architecture. Separate routes, middleware, and services. Design for scalability."

---

## 🎨 Standard 2: UI/UX System Skill
**Applies to:** All frontend work, admin dashboard, user interfaces

### What it means:
- Consistent spacing & typography
- Follow design system (Tailwind)
- Professional visual hierarchy
- Accessible components

### In Your Project:
```
✅ Good:
- Admin dashboard: gray-900, orange accents, clear hierarchy
- Forms: consistent padding, clear labels
- Cards: uniform spacing, shadows

❌ Bad:
- Random colors/sizes
- Inconsistent spacing
- Unclear form labels
```

### AI Prompt Enforcement:
> "Design with consistent spacing, typography, and color scheme. Use Tailwind classes: bg-gray-800, text-orange-500, rounded-lg, p-6."

---

## 🔐 Standard 3: Security Skill
**Applies to:** Authentication, API protection, data handling

### What it means:
- Validate all inputs
- Protect sensitive endpoints
- Use encryption (passwords, tokens)
- Prevent common attacks

### In Your Project:
```
✅ Protected Routes:
POST /api/artists          ← Admin only (JWT required)
POST /api/releases         ← Admin only
POST /api/events           ← Admin only
POST /api/checkins/verify  ← Admin only

✅ Public Routes:
GET /api/artists           ← Anyone can view
GET /api/releases          ← Anyone can view
GET /api/events            ← Anyone can view
```

### Security Checklist:
- [x] JWT authentication
- [x] Password hashing (bcryptjs)
- [x] Protected middleware
- [ ] Rate limiting (future)
- [ ] Input sanitization (future)
- [ ] HTTPS for production (future)

### AI Prompt Enforcement:
> "Secure this endpoint: validate inputs, use JWT tokens, hash passwords with bcryptjs, check user permissions."

---

## ⚙️ Standard 4: Backend Engineering Skill
**Applies to:** API design, database queries, error handling

### What it means:
- Clean API structure (HTTP verbs, status codes)
- Proper error handling
- Database efficiency
- RESTful principles

### In Your Project:
```
✅ Good API Design:
GET    /api/artists           → Get all (200 OK)
POST   /api/artists           → Create (201 Created)
PUT    /api/artists/:id       → Update (200 OK)
DELETE /api/artists/:id       → Delete (200 OK)
POST   /api/auth/login        → Authenticate (200 OK, token)

❌ Bad API Design:
/api/getArtists
/api/createArtist
/api/updateArtistById
```

### Error Handling:
```javascript
// Good
if (!name) {
  return res.status(400).json({ error: 'Name required' });
}

// Bad
console.log("error");
res.send("error");
```

### AI Prompt Enforcement:
> "Use RESTful API structure. Return proper HTTP status codes (200, 201, 400, 401, 404, 500). Handle errors with meaningful messages."

---

## 🚀 Standard 5: DevOps/Production Skill
**Applies to:** Configuration, deployment, monitoring, optimization

### What it means:
- Environment-aware code
- Production-ready defaults
- Logging & monitoring
- Performance optimization
- Easy deployment

### In Your Project:
```
✅ Environment Config:
Backend reads from .env:
  PORT (configurable)
  NODE_ENV (development/production)
  JWT_SECRET (secure)
  DB_PATH (flexible)

✅ Database:
  Local: SQLite (development)
  Production: PostgreSQL (scalable)

✅ Logging:
  console.log() with context
  Error tracking
  Request logging (future)
```

### Deployment Checklist:
- [x] Environment variables (.env)
- [x] Database setup script
- [ ] Docker configuration (future)
- [ ] PM2 process manager (future)
- [ ] Logging system (future)
- [ ] CDN for static assets (future)

### AI Prompt Enforcement:
> "Make this production-ready: add environment variables, logging, error handling, optimize queries, suggest deployment approach."

---

## 📋 How to Use These Standards

### When Starting a New Feature:
1. **Choose the relevant standard** (usually 2-3 apply)
2. **Add to your system prompt**
3. **Reference it in Copilot tasks**

### Example Prompts:

**Task: Add artist edit functionality**
```
Use these standards:
- Architecture: Modular structure with routes & services
- UI/UX: Consistent form design with Tailwind
- Security: Validate inputs, protect with JWT
- Backend: RESTful PUT endpoint with proper error codes
- DevOps: Use environment variables

Create:
1. PUT /api/artists/:id endpoint
2. React form component for editing
3. Input validation
4. Success/error handling
```

**Task: Fix login bug**
```
Standards to apply:
- Security: Verify JWT logic & password comparison
- Backend: Check HTTP status codes & error messages
- UI/UX: Show clear error messages to user
- DevOps: Add logging for debugging

Debug: Login token not generating
```

---

## 🧠 The Philosophy

These aren't rules to follow blindly.
They're **engineering principles** that:

✅ Save time (patterns, not chaos)
✅ Prevent bugs (security, validation)
✅ Enable scaling (modular, documented)
✅ Help teams (consistency, clarity)
✅ Impress users (UI/UX, performance)

---

## 📊 Quality Checklist

Before committing code, verify:

- [ ] **Architecture**: Modular? Scalable? DRY?
- [ ] **UI/UX**: Consistent spacing? Clear hierarchy? Professional?
- [ ] **Security**: Inputs validated? Endpoints protected? Secrets secure?
- [ ] **Backend**: RESTful? Proper error codes? Good documentation?
- [ ] **DevOps**: Environment variables? Logging? Production-ready?

If any fail → **Ask AI**: "This violates Standard #X, fix it"

---

## 🚀 Next Step

When you're ready to build new features, say:

> "Build [feature] following all 5 standards"

The AI will automatically:
1. Design modular architecture
2. Create professional UI
3. Implement security
4. Use RESTful APIs
5. Ensure production readiness

---

**Last Updated:** April 12, 2026
**Project:** EeZee Conceptz Backend + Frontend
