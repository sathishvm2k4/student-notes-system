# Student Notes Upload System - Backend Guide

## Technology Stack
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Password Hashing**: bcrypt

## Folder Structure
```
backend/
├── server.js           # Main server file
├── config/
│   └── db.js          # Database connection
├── models/
│   ├── User.js        # User model (Student & Admin)
│   ├── Note.js        # Note model
│   └── Student.js     # Student details model
├── routes/
│   ├── auth.js        # Authentication routes
│   ├── notes.js       # Notes routes
│   └── admin.js       # Admin routes
├── middleware/
│   ├── auth.js        # JWT verification middleware
│   └── upload.js      # Multer configuration
└── uploads/           # Uploaded files directory
```

## Installation Steps

### 1. Initialize Project
```bash
mkdir backend
cd backend
npm init -y
```

### 2. Install Dependencies
```bash
npm install express mongoose bcryptjs jsonwebtoken multer cors dotenv
npm install nodemon --save-dev
```

### 3. Create .env File
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/edunotes
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
NODE_ENV=development
```

## Database Models

### User Model (models/User.js)
```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student'
  },
  membershipType: {
    type: String,
    enum: ['normal', 'plus'],
    default: 'normal'
  },
  uploadCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
```

### Note Model (models/Note.js)
```javascript
const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  branch: {
    type: String,
    enum: ['CSE', 'Mechanical', 'Civil', 'EEE', 'EC'],
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  uploadedByName: {
    type: String,
    required: true
  },
  downloads: {
    type: Number,
    default: 0
  },
  uploadDate: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Note', noteSchema);
```

### Student Model (models/Student.js)
```javascript
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  enrollmentNumber: {
    type: String,
    required: true,
    unique: true
  },
  branch: {
    type: String,
    enum: ['CSE', 'Mechanical', 'Civil', 'EEE', 'EC'],
    required: true
  },
  phone: String,
  joinDate: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Student', studentSchema);
```

## API Routes

### Authentication Routes (routes/auth.js)
```javascript
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'student'
    });

    await user.save();

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        membershipType: user.membershipType,
        uploadCount: user.uploadCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Find user
    const user = await User.findOne({ email, role });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        membershipType: user.membershipType,
        uploadCount: user.uploadCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
```

### Notes Routes (routes/notes.js)
```javascript
const express = require('express');
const Note = require('../models/Note');
const User = require('../models/User');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Upload note
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    const { title, description, branch } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    const note = new Note({
      title,
      description,
      branch,
      fileUrl: `/uploads/${file.filename}`,
      fileType: file.mimetype,
      uploadedBy: req.userId,
      uploadedByName: req.userName
    });

    await note.save();

    // Update user upload count
    const user = await User.findById(req.userId);
    user.uploadCount += 1;

    // Auto-assign Plus membership if upload count >= 10
    if (user.uploadCount >= 10) {
      user.membershipType = 'plus';
    }

    await user.save();

    res.status(201).json({
      message: 'Note uploaded successfully',
      note,
      userUploadCount: user.uploadCount,
      membershipType: user.membershipType
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all notes
router.get('/', auth, async (req, res) => {
  try {
    const { branch, search } = req.query;
    let query = {};

    if (branch) {
      query.branch = branch;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const notes = await Note.find(query).sort({ uploadDate: -1 });
    res.json({ notes });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Download note
router.get('/download/:id', auth, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Increment download count
    note.downloads += 1;
    await note.save();

    res.json({ 
      message: 'Download initiated',
      fileUrl: note.fileUrl,
      fileName: note.title
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
```

### Admin Routes (routes/admin.js)
```javascript
const express = require('express');
const User = require('../models/User');
const Student = require('../models/Student');
const auth = require('../middleware/auth');

const router = express.Router();

// Middleware to check admin role
const isAdmin = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' });
  }
  next();
};

// Get all students
router.get('/students', auth, isAdmin, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password')
      .sort({ createdAt: -1 });
    
    res.json({ students });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add student
router.post('/students', auth, isAdmin, async (req, res) => {
  try {
    const { name, email, enrollmentNumber, branch } = req.body;

    // Create user account
    const defaultPassword = await bcrypt.hash('student123', 12);
    
    const user = new User({
      name,
      email,
      password: defaultPassword,
      role: 'student'
    });

    await user.save();

    // Create student details
    const student = new Student({
      userId: user._id,
      enrollmentNumber,
      branch
    });

    await student.save();

    res.status(201).json({
      message: 'Student added successfully',
      student: {
        id: user._id,
        name: user.name,
        email: user.email,
        enrollmentNumber,
        branch
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Remove student
router.delete('/students/:id', auth, isAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Delete associated student details
    await Student.deleteOne({ userId: req.params.id });

    res.json({ message: 'Student removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
```

## Middleware

### Auth Middleware (middleware/auth.js)
```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No authentication token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.userId = user._id;
    req.userRole = user.role;
    req.userName = user.name;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};
```

### Upload Middleware (middleware/upload.js)
```javascript
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, DOCX, JPG, and PNG are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
});

module.exports = upload;
```

## Main Server File (server.js)
```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
const adminRoutes = require('./routes/admin');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Database connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'EduNotes API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
```

## Running the Backend

### 1. Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env with your Atlas connection string
```

### 2. Create uploads directory
```bash
mkdir uploads
```

### 3. Start the server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

### 4. Add scripts to package.json
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

## Frontend Integration

### Update frontend to connect to backend

In your React app, create an API service file:

**src/lib/api.ts**
```typescript
const API_URL = 'http://localhost:5000/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('token');

// API calls with authentication
export const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const token = getToken();
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }
  
  return data;
};

// Auth API
export const loginAPI = (email: string, password: string, role: string) =>
  apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, role }),
  });

export const registerAPI = (name: string, email: string, password: string, role: string) =>
  apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role }),
  });

// Notes API
export const uploadNoteAPI = (formData: FormData) => {
  const token = getToken();
  return fetch(`${API_URL}/notes/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  }).then(res => res.json());
};

export const getNotesAPI = (branch?: string, search?: string) => {
  const params = new URLSearchParams();
  if (branch) params.append('branch', branch);
  if (search) params.append('search', search);
  
  return apiCall(`/notes?${params.toString()}`);
};

export const downloadNoteAPI = (noteId: string) =>
  apiCall(`/notes/download/${noteId}`);

// Admin API
export const getStudentsAPI = () => apiCall('/admin/students');
export const addStudentAPI = (data: any) =>
  apiCall('/admin/students', {
    method: 'POST',
    body: JSON.stringify(data),
  });
export const removeStudentAPI = (id: string) =>
  apiCall(`/admin/students/${id}`, { method: 'DELETE' });
```

## Testing the API

### Using Postman or cURL

**1. Register a user**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@student.edu",
    "password": "password123",
    "role": "student"
  }'
```

**2. Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@student.edu",
    "password": "password123",
    "role": "student"
  }'
```

**3. Upload a note (with token)**
```bash
curl -X POST http://localhost:5000/api/notes/upload \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "title=Data Structures Notes" \
  -F "description=Complete DSA notes" \
  -F "branch=CSE" \
  -F "file=@/path/to/your/file.pdf"
```

## Deployment

### Environment Variables for Production
```env
PORT=5000
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_super_secure_production_secret_key
NODE_ENV=production
```

### Deployment Options
1. **Heroku**: Easy deployment for Node.js apps
2. **DigitalOcean**: Full control with droplets
3. **AWS EC2**: Scalable cloud hosting
4. **Vercel**: Great for serverless functions
5. **Railway**: Modern deployment platform

## Security Best Practices

1. ✅ Use environment variables for sensitive data
2. ✅ Hash passwords with bcrypt
3. ✅ Validate all input data
4. ✅ Use JWT for authentication
5. ✅ Implement rate limiting
6. ✅ Use HTTPS in production
7. ✅ Sanitize file uploads
8. ✅ Implement proper error handling
9. ✅ Use CORS properly
10. ✅ Keep dependencies updated

## Next Steps

1. Replace the mock authentication in the frontend with real API calls
2. Set up MongoDB database (local or cloud)
3. Test all API endpoints
4. Deploy backend to a cloud service
5. Update frontend API URLs for production
6. Add more features like file previews, comments, ratings, etc.

For questions or issues, refer to the Contact page in the application!
