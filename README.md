# 🚀 AI Full-Stack Cursor (v4.0)

An **Autonomous AI Full-Stack Engineer** that generates complete web applications from natural language prompts.

This system leverages **LLMs (Gemma via Ollama)** to automate the entire development lifecycle — from project setup to API testing — significantly reducing manual effort.

---

## ✨ Features

- 🤖 AI-powered full-stack project generation  
- 📁 Automatic folder & file creation  
- ⚙️ Command execution (npm, node, etc.)  
- 🧪 Built-in API testing  
- 🌱 MongoDB data seeding  
- 📊 Live dashboard with real-time logs  
- 🔌 Automatic port management  
- 📦 Project registry tracking  

---

## 🛠️ Tech Stack

- **Runtime:** Node.js  
- **Framework:** Express.js  
- **Database:** MongoDB  
- **AI Model:** Ollama (Gemma 4:31B Cloud)  
- **Frontend:** HTML, CSS, JavaScript  

---

## 📂 Project Structure

AI-CURSOR/
│
├── src/
│ ├── agent.js
│ ├── commandRunner.js
│ ├── dashboardServer.js
│ ├── fileManager.js
│ ├── model.js
│ ├── parser.js
│ ├── portManager.js
│ ├── projectRegistry.js
│ ├── prompts.js
│ ├── reporter.js
│ └── tester.js
│
├── dashboard/
│ └── index.html
│
├── index.js
├── package.json
├── projects.json
├── .port_registry.json
└── node_modules/


---

## ⚙️ Prerequisites

Ensure the following are installed on your system:

- Node.js (v18 or higher)
- MongoDB (running on default port `27017`)
- Ollama

### Start Required Services

```bash
# Start MongoDB
mongod

# Start Ollama
ollama serve

# Pull AI Model
ollama pull gemma4:31b

💻 Setup & Installation
Step 1: Clone Repository

git clone https://github.com/your-username/ai-cursor-project.git
cd ai-cursor-project

Step 2: Install Dependencies

npm install

Step 3: Run Application

npm start

🌐 Access Dashboard

Open your browser:

http://localhost:9999

🚀 Usage
🖥️ CLI Mode

> Build a blood managment system

Available Commands

Command	          Description

list     	     Show all projects
run <port>    	 Restart a project
exit	         Exit the program


📊 Dashboard Mode

Enter project idea
Click Build
Monitor live logs
View generated project

🔄 How It Works
User provides a natural language prompt
AI model generates structured development steps
System automatically:
Creates project files
Executes commands
Connects database
Seeds data
Tests APIs
Project is registered and displayed on dashboard

📦 Generated Project Example

Each generated project includes:

project-name/
├── .env
├── server.js
├── models/
├── routes/
├── public/
├── tests/

⚠️ Important Notes
Ensure MongoDB is always running
Ensure ollama serve is active
Do not manually change assigned ports
Recommended environment: Windows 11 + VS Code

🐛 Troubleshooting
❌ Ollama Error

    ollama serve

❌ MongoDB Connection Issue

Check:

    mongodb://127.0.0.1:27017

❌ Port Conflict

    Ports are automatically managed (3000–9000 range)

📈 Future Improvements

Support multiple AI models
Add authentication system
Docker containerization
Cloud deployment support

👨‍💻 Author

Gajanand Pidge
B.Tech Computer Science Engineering

