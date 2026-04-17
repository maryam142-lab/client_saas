# Client SaaS Backend

A production-ready Node.js Express backend with JWT authentication and MongoDB.

## Target Users

- Primary: Freelancers (Fiverr, Upwork), small agencies
- Secondary: Startups, software houses

## Core Modules

- Authentication & Authorization
- Client management
- Project management
- Task tracking
- Invoice support
- AI proposal generation

## Features

- User registration and login
- JWT token-based authentication
- Role system: Admin (Freelancer/Agency) and Client
- Password hashing with bcrypt
- MVC architecture
- Error handling middleware
- Environment variable configuration

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables:**
   Create a `.env` file in the root directory with:
   ```
  PORT=5000
  MONGO_URI=mongodb://localhost:27017/client_saas
  JWT_SECRET=your_super_secret_jwt_key_here
  CLOUDINARY_CLOUD_NAME=your_cloud_name
  CLOUDINARY_API_KEY=your_api_key
  CLOUDINARY_API_SECRET=your_api_secret
  ```

3. **MongoDB Setup:**
   Ensure MongoDB is installed and running locally on port 27017, or update `MONGO_URI` accordingly.

4. **Run the server:**
   - Development: `npm run dev`
   - Production: `npm start`

## API Endpoints

### Authentication Routes (`/api/auth`)

- **POST /api/auth/register**
  - Body: `{ "name": "string", "email": "string", "password": "string", "role": "admin"|"client" }`
  - Response: User object with JWT token

- **POST /api/auth/login**
  - Body: `{ "email": "string", "password": "string" }`
  - Response: User object with JWT token

- **GET /api/auth/me** (Protected)
  - Headers: `Authorization: Bearer <token>`
  - Response: Current user object with role and authentication metadata

### Client Management Routes (`/api/clients`) - All Protected

- **GET /api/clients**
  - Get all clients for the authenticated user

- **POST /api/clients**
  - Body: `{ "name": "string", "email": "string", "phone": "string", "company": "string" }`
  - Create a new client for the authenticated user

- **GET /api/clients/:id**
  - Get a specific client by ID (must belong to user)

- **PUT /api/clients/:id**
  - Body: `{ "name": "string", "email": "string", "phone": "string", "company": "string" }`
  - Update a client (must belong to user)

- **DELETE /api/clients/:id**
  - Delete a client (must belong to user)

### Project Management Routes (`/api/projects`) - All Protected

- **GET /api/projects**
  - Get all projects for clients belonging to the authenticated user

- **POST /api/projects**
  - Body: `{ "name": "string", "description": "string", "status": "active"|"completed"|"on-hold", "clientId": "ObjectId" }`
  - Create a new project (client must belong to user)

- **GET /api/projects/:id**
  - Get a specific project by ID (client must belong to user)

- **PUT /api/projects/:id**
  - Body: `{ "name": "string", "description": "string", "status": "active"|"completed"|"on-hold" }`
  - Update a project (client must belong to user)

### Task Management Routes (`/api/tasks`) - All Protected

- **GET /api/tasks**
  - Query: `?projectId=<ObjectId>` (optional)
  - Get all tasks for user's projects, or filter by specific project

- **POST /api/tasks**
  - Body: `{ "title": "string", "description": "string", "status": "To Do"|"In Progress"|"Done", "projectId": "ObjectId" }`
  - Create a new task (project must belong to user)

- **GET /api/tasks/:id**
  - Get a specific task by ID (project must belong to user)

- **PUT /api/tasks/:id**
  - Body: `{ "title": "string", "description": "string", "status": "To Do"|"In Progress"|"Done" }`
  - Update a task (project must belong to user)

### Invoice Management Routes (`/api/invoices`) - All Protected

- **GET /api/invoices**
  - Get all invoices for projects belonging to the authenticated user

- **POST /api/invoices**
  - Body: `{ "projectId": "ObjectId", "amount": number, "dueDate": "YYYY-MM-DD", "status": "Paid"|"Unpaid" (optional) }`
  - Create a new invoice (project must belong to user)

- **PUT /api/invoices/:id**
  - Body: `{ "status": "Paid"|"Unpaid" }`
  - Mark invoice as paid or unpaid (must belong to user)

### File Management Routes (`/api/files`) - All Protected

- **GET /api/files?projectId=<ObjectId>**
  - Get all files for a specific project

- **POST /api/files**
  - Content-Type: `multipart/form-data`
  - Fields: `projectId` (text), `file` (binary)
  - Upload and attach a file to a project

### AI Features Routes (`/api/ai`) - All Protected

- **POST /api/ai/generate-proposal**
  - Body: `{ "projectTitle": "string", "description": "string", "budget": "string", "timeline": "string" }`
  - Generate a professional freelance proposal using OpenAI
  - Response: Structured JSON with proposal text, milestones, and pricing breakdown

## Project Structure

```
├── config/
│   └── db.js              # MongoDB connection
├── controllers/
│   ├── authController.js  # Authentication logic
│   ├── clientController.js # Client CRUD operations
│   ├── projectController.js # Project CRUD operations
│   └── taskController.js   # Task CRUD operations
├── middleware/
│   ├── auth.js            # JWT protection middleware
│   └── error.js           # Error handling middleware
├── models/
│   ├── User.js            # User schema
│   ├── Client.js          # Client schema
│   ├── Project.js         # Project schema
│   ├── Task.js            # Task schema
│   ├── Message.js         # Chat message schema
│   └── Invoice.js         # Invoice schema
├── routes/
│   ├── auth.js            # Auth routes
│   ├── client.js          # Client routes
│   ├── project.js         # Project routes
│   └── task.js            # Task routes
├── .env                   # Environment variables
├── package.json           # Dependencies and scripts
├── server.js              # Main server file
└── README.md              # This file
```

## Testing

Use tools like Postman or curl to test the endpoints. Example curl commands:

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# Get current user (replace TOKEN with actual token)
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer TOKEN"
```

## Database Relationships

- **User → Clients**: One-to-Many relationship. Each user can have multiple clients.
- **Client → User**: Many-to-One relationship. Each client belongs to exactly one user.
- **Client → Projects**: One-to-Many relationship. Each client can have multiple projects.
- **Project → Client**: Many-to-One relationship. Each project belongs to exactly one client.
- **Project → Tasks**: One-to-Many relationship. Each project can have multiple tasks.
- **Task → Project**: Many-to-One relationship. Each task belongs to exactly one project.
Frontend Kanban Board Integration

The task management API is designed to support a Kanban board frontend:

### Data Fetching
- **Fetch Tasks by Project**: `GET /api/tasks?projectId=<projectId>`
- Returns all tasks for a specific project, grouped by status on the frontend

### Board Structure
- **Columns**: "To Do", "In Progress", "Done"
- **Cards**: Each task displayed as a card with title, description, and metadata

### Drag & Drop Implementation
- When moving a task between columns, update status via `PUT /api/tasks/:id`
- Body: `{ "status": "In Progress" }` (or new status)
- Optimistic updates on frontend for smooth UX

### Real-time Updates (Future Enhancement)
- Consider WebSocket integration for live board updates
- Or polling for task changes across users

### Example Frontend Flow
1. Select a project
2. Fetch tasks: `GET /api/tasks?projectId=selectedProjectId`
3. Render Kanban board with tasks grouped by status
4. On drag: Update task status via API
5. Refresh board or update locally
- **MongoDB connection error:** Ensure MongoDB is running and `MONGO_URI` is correct
- **Port already in use:** Change `PORT` in `.env`
- **JWT errors:** Verify `JWT_SECRET` is set and tokens are valid
