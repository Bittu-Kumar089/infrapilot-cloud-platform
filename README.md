# InfraPilot – Cloud Operations & Self-Healing Platform

InfraPilot is a cloud operations and infrastructure management platform designed to monitor Docker containers, automate infrastructure tasks, and support service recovery through a web-based dashboard.

The platform integrates AWS EC2, Docker, Nagios, Ansible, Nginx, React.js, and Node.js to provide infrastructure visibility and operational automation.

## Features

### 1. Infrastructure Monitoring
- Monitor Docker container status.
- View running and stopped services.
- Check Docker connectivity.
- Display infrastructure health information.
- Refresh service information through the dashboard.

### 2. Docker Container Management
- View Docker container information.
- Monitor container health and running status.
- Simulate container failure by stopping a container.
- Perform manual service recovery.

### 3. Ansible Automation
- Automate Nginx deployment.
- Execute infrastructure health checks.
- Automate service restart operations.
- Integrate Ansible playbooks with the Node.js backend.

### 4. Nagios Monitoring
- Monitor infrastructure services using Nagios.
- Monitor Nginx service health.
- Support service recovery workflows.
- Integrate monitoring information into the platform.

### 5. Self-Healing Dashboard
- Display service health status.
- Simulate service failures.
- Perform manual recovery operations.
- View recovery activity and status updates.

### 6. Admin Authentication & Guest Access
- Admin login and logout functionality.
- Guest read-only dashboard access.
- Password hashing using Node.js crypto scrypt.
- HttpOnly session cookies.
- Session expiration.
- Login rate limiting.
- Request-origin validation.
- Protected infrastructure-changing API endpoints.

## Technology Stack

| Category | Technologies |
|---|---|
| Cloud Platform | AWS EC2 |
| Operating System | Ubuntu 24.04 |
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Containerization | Docker, Docker Compose |
| Web Server | Nginx |
| Monitoring | Nagios |
| Automation | Ansible |
| Version Control | Git, GitHub |

## Architecture

```text
                 User
                   |
                   v
          React.js Dashboard
                   |
                   v
             Nginx Server
                   |
                   v
          Node.js / Express API
                   |
          +--------+--------+
          |        |        |
          v        v        v
        Docker   Ansible   Authentication
          |
          v
    Infrastructure Services
          |
          v
       Nagios
      Monitoring
```

## Project Structure

```text
infrapilot-cloud-platform/
│
├── ansible/
│   └── Ansible playbooks and automation
│
├── backend/
│   ├── auth.js
│   ├── server.js
│   ├── Dockerfile
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── terraform/
│
├── docker-compose.yml
└── README.md
```

Note: The `.env` file contains local environment variables and should not be committed to GitHub.

## Local Installation and Setup

### Prerequisites

- Node.js and npm
- Docker Desktop
- Git
- Ansible (for automation functionality)
- Nagios (for monitoring integration)

### 1. Clone the Repository

```bash
git clone https://github.com/Bittu-Kumar089/infrapilot-cloud-platform.git

cd infrapilot-cloud-platform
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory.

Configure the required environment variables:

```env
PORT=5000
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=your_generated_scrypt_hash
NAGIOS_RECOVERY_SECRET=your_recovery_secret
```

Generate the admin password hash using Node.js crypto scrypt. Never store the plain-text admin password in the hash variable.

Start the backend:

```bash
npm start
```

Backend URL:

```text
http://localhost:5000
```

### 3. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### 4. Docker Deployment

Build the backend Docker image:

```bash
docker build -t infrapilot-backend ./backend
```

Start the application using the project's Docker Compose configuration:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker ps
```

## Authentication and Security

InfraPilot implements application-level authentication for administrative operations.

- Password verification uses scrypt hashing.
- Session identifiers are generated using cryptographically secure random bytes.
- Session cookies use HttpOnly and SameSite protection.
- Secure cookies are enabled when the backend runs in production mode.
- Login attempts are rate-limited.
- Administrative APIs require an authenticated session.
- Guest users can access read-only dashboard functionality.

**Production security note:** HTTPS and production environment configuration must be completed before enabling public admin login. Do not expose admin credentials over plain HTTP.

## Validation Performed

The following development checks have been performed:

- Frontend production build completed successfully.
- Backend Docker image built successfully.
- Authentication module verified inside the Docker image.
- Confirmed backend `.env` was excluded from the Docker image.
- Local admin authentication and guest access tested.
- Logout functionality tested.
- Unauthorized protected API request returned HTTP 401.
- Self-Healing authenticated requests corrected and frontend build verified.
- Authentication implementation merged into the GitHub `main` branch.

## Current Deployment

The project has been deployed on an AWS EC2 Ubuntu instance using Docker-based deployment.

Current EC2 access is through a public IP over HTTP. Production HTTPS and secure public authentication deployment are not yet completed.

## Future Improvements

The following are planned enhancements, not currently completed features:

- Jenkins-based CI/CD pipeline.
- Terraform-based infrastructure provisioning.
- HTTPS and SSL configuration.
- Prometheus and Grafana integration.
- Automated testing.
- Enhanced monitoring and self-healing workflows.

## Author

**Bittu Kumar**

B.Tech – Computer Science and Engineering

Specialization: Cloud Computing and DevOps

GitHub: https://github.com/Bittu-Kumar089

## License

This project is currently maintained as a personal learning and development project.
