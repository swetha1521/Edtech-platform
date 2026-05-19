# EdTech Agent

## Overview
EdTech Agent is a full-stack application designed to provide educational tools and resources. It integrates AI-powered features using the Gemini API, supports user authentication, and allows users to create and manage courses. The project is containerized using Docker for easy deployment.

## Features

### Backend
- **Framework**: FastAPI
- **AI Integration**: Gemini API for chat, quiz, roadmap, and course generation.
- **Authentication**: Role-based access with hashed passwords.
- **Database**: MongoDB for user and course data storage.
- **File Handling**: Supports file uploads for auto-generating courses.

### Frontend
- **Framework**: React with Vite.
- **Styling**: Tailwind CSS.
- **Routing**: React Router DOM.
- **State Management**: LocalStorage for user sessions.
- **UI Components**: Includes a profile dropdown and course creation forms.

### Containerization
- **Docker**: Dockerfile provided for backend containerization.

## Project Structure
```
requirements.txt
edtech_agent/
├── Dockerfile
├── README.md
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── routes/
│   ├── services/
│   └── data/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── src/
│   └── components/
├── models/
```

## Installation

### Prerequisites
- Python 3.10+
- Node.js 16+
- Docker (optional, for containerization)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd edtech_agent/backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd edtech_agent/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Docker Setup
1. Build the Docker image:
   ```bash
   docker build -t edtech-agent .
   ```
2. Run the Docker container:
   ```bash
   docker run -p 8000:8000 edtech-agent
   ```

## API Endpoints

### Authentication
- **POST** `/auth/signup`: User registration.
- **POST** `/auth/login`: User login.

### Courses
- **POST** `/courses/create`: Create a new course.
- **POST** `/courses/upload`: Upload a file to auto-generate a course.

### AI Features
- **POST** `/ai/chat`: Chat with the AI agent.
- **POST** `/ai/quiz`: Generate a quiz.
- **POST** `/ai/roadmap`: Generate a learning roadmap.

## Data Flow and Sources

### Videos
- **Source**: Videos are fetched from YouTube using the YouTube Data API.
- **Backend Service**: `youtube_service.py` handles API calls to fetch video data.
- **Frontend Integration**: The `Videos.jsx` page displays the fetched videos.

### Courses
- **Source**: Courses are created manually by users or auto-generated using uploaded files.
- **Backend Service**: `courses_service.py` manages course creation and retrieval.
- **File Uploads**: Files are processed to extract text, which is then used to generate course content via the Gemini API.
- **Frontend Integration**: The `Courses.jsx` page provides forms for manual creation and file uploads.

### Students
- **Source**: Student data is managed by the `students_service.py` backend service.
- **Frontend Integration**: The `Students.jsx` page displays student information and allows management.

### Authentication
- **Source**: User authentication is managed using hashed passwords stored in MongoDB.
- **Backend Service**: `users_service.py` handles signup, login, and user management.
- **Frontend Integration**: The `UserAuth.jsx` page provides forms for login and signup.

### AI Features
- **Source**: AI-powered functionalities are provided by the Gemini API.
- **Backend Service**: `openai_service.py` integrates with Gemini for chat, quiz, roadmap, and course generation.
- **Frontend Integration**: Pages like `Chat.jsx`, `Quiz.jsx`, and `Roadmap.jsx` interact with these features.

## Contributing
1. Fork the repository.
2. Create a new branch:
   ```bash
   git checkout -b feature-name
   ```
3. Commit your changes:
   ```bash
   git commit -m "Add feature"
   ```
4. Push to the branch:
   ```bash
   git push origin feature-name
   ```
5. Open a pull request.

## License
This project is licensed under the MIT License.
