# Legend Cables Backend API (MySQL Version)

Complete backend API for the Legend Cables QR Scanning System using **MySQL** database.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MySQL 8.0+
- npm or yarn

### Installation

```bash
# 1. Navigate to backend directory
cd legend-cables-backend

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.example .env

# 4. Edit .env with your configuration
nano .env

# 5. Setup MySQL database
# Create database manually:
mysql -u root -p -e "CREATE DATABASE legend_cables;"

# Or use Docker (recommended)
docker-compose up -d mysql

# 6. Run migrations
mysql -u root -p legend_cables < src/database/migrations/001_initial_schema.sql

# 7. (Optional) Seed test data
mysql -u root -p legend_cables < src/database/seeds/dev_data.sql

# 8. Start development server
npm run dev
```

## 🐳 Docker Setup (Recommended)

**Quick Start:**
```bash
# 1. Copy environment file
cp .env.example .env

# 2. Edit .env and set JWT_SECRET and DB_PASSWORD
nano .env

# 3. Start services
./docker-start.sh
```

**Manual Start:**
```bash
# Start all services (MySQL + API + Redis)
docker-compose up --build -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down

# Stop and remove volumes (fresh start)
docker-compose down -v
```

**See `SETUP.md` for complete Docker setup guide.**

## 📡 API Endpoints

Base URL: `http://localhost:5000/api/v1`

### Authentication

#### POST `/auth/login`
Login or create user account

**Request:**
```json
{
  "phoneNumber": "+250788777777"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "phoneNumber": "+250788777777"
    },
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  },
  "timestamp": "2025-11-08T10:30:00.000Z"
}
```

#### POST `/auth/refresh`
Refresh access token

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### GET `/auth/verify`
Verify if token is valid

**Headers:**
```
Authorization: Bearer <token>
```

### Scans (Protected Routes)

All scan endpoints require authentication header:
```
Authorization: Bearer <your-jwt-token>
```

#### POST `/scans`
Record a new QR scan

**Request:**
```json
{
  "scannedPhone": "+250799999999"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Scan recorded successfully",
  "data": {
    "id": 123,
    "loggedInPhone": "+250788777777",
    "scannedPhone": "+250799999999",
    "scannedAt": "2025-11-08T10:30:00.000Z"
  }
}
```

#### GET `/scans`
Get user's scan history

**Query Parameters:**
- `limit` (optional): Number of records (default: 50)
- `offset` (optional): Pagination offset (default: 0)

#### GET `/scans/stats`
Get user statistics

#### GET `/scans/filter`
Get scans with filters (for reports)

#### GET `/scans/:id`
Get specific scan by ID

#### DELETE `/scans/:id`
Delete a scan record

## 🔧 Environment Variables

See `.env.example` for all configuration options.

**Required:**
- `JWT_SECRET`: Secret key for JWT tokens
- `DB_PASSWORD`: MySQL password

**MySQL Specific:**
- `DB_HOST`: localhost (default)
- `DB_PORT`: 3306 (default)
- `DB_NAME`: legend_cables (default)
- `DB_USER`: root (default)

## 📊 Database Schema

### Users
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Scans
```sql
CREATE TABLE scans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    logged_in_phone VARCHAR(20) NOT NULL,
    scanned_phone VARCHAR(20) NOT NULL,
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (logged_in_phone) REFERENCES users(phone_number)
);
```

## 🧪 Testing

### Test Backend API
```bash
# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+250788777777"}'

# Record scan
curl -X POST http://localhost:5000/api/v1/scans \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"scannedPhone": "+250799999999"}'
```

## 🗄️ MySQL Commands

```bash
# Connect to MySQL
mysql -u root -p legend_cables

# View users
SELECT * FROM users;

# View scans
SELECT * FROM scans ORDER BY scanned_at DESC LIMIT 10;

# Count scans per user
SELECT logged_in_phone, COUNT(*) as total
FROM scans 
GROUP BY logged_in_phone;

# Get user stats
SELECT 
    logged_in_phone,
    COUNT(*) as total_scans,
    COUNT(DISTINCT scanned_phone) as unique_phones,
    MIN(scanned_at) as first_scan,
    MAX(scanned_at) as last_scan
FROM scans 
GROUP BY logged_in_phone;
```

## 🐛 Troubleshooting

### MySQL Connection Issues
```bash
# Check if MySQL is running
mysqladmin -u root -p ping

# Check connection
mysql -u root -p -e "SELECT 1"

# Start MySQL (Mac with Homebrew)
brew services start mysql

# Start MySQL (Linux)
sudo systemctl start mysql

# Start MySQL (Windows)
net start MySQL80
```

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Reset Database
```bash
# Drop and recreate
mysql -u root -p -e "DROP DATABASE IF EXISTS legend_cables; CREATE DATABASE legend_cables;"

# Run migrations again
mysql -u root -p legend_cables < src/database/migrations/001_initial_schema.sql
```

### "Access denied" Error
```bash
# Reset MySQL root password (if needed)
# Stop MySQL service first, then:
mysqld --skip-grant-tables &
mysql -u root
mysql> ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
mysql> FLUSH PRIVILEGES;
```

## 🔒 Security Features

- JWT authentication
- Rate limiting (100 req/15min general, 5 req/15min auth)
- Helmet.js security headers
- CORS protection
- Input validation with Joi
- SQL injection protection (parameterized queries)
- Error handling middleware

## 🚢 Deployment

### Manual Deployment

```bash
# Build
npm run build

# Start production server
NODE_ENV=production npm start
```

### Docker Deployment

```bash
# Build and run
docker-compose up -d --build

# Or build image separately
docker build -t legend-cables-api .
docker run -p 5000:5000 legend-cables-api
```

## 📝 MySQL vs PostgreSQL

**Why MySQL?**
- ✅ Widely used and well-supported
- ✅ Great for web applications
- ✅ Excellent performance for read-heavy workloads
- ✅ Easy to use and configure
- ✅ Available on most hosting providers
- ✅ Great community support

**Key Differences in This Implementation:**
- Uses `mysql2` package instead of `pg`
- AUTO_INCREMENT instead of SERIAL
- Different query syntax
- Different connection pooling

## 🔄 Migration from PostgreSQL

If you want to switch from PostgreSQL to MySQL:

1. Export PostgreSQL data:
```bash
pg_dump legend_cables > backup.sql
```

2. Convert SQL (adjust syntax differences)
3. Import to MySQL:
```bash
mysql -u root -p legend_cables < converted_backup.sql
```

## 📚 Additional Resources

- [MySQL Documentation](https://dev.mysql.com/doc/)
- [mysql2 Package](https://github.com/sidorares/node-mysql2)
- [Express.js Documentation](https://expressjs.com/)
- [JWT Best Practices](https://jwt.io/introduction)

## 🤝 Support

For issues or questions:
1. Check existing documentation
2. Review API endpoints
3. Check MySQL logs: `docker-compose logs mysql`
4. Contact development team

## 📄 License

MIT License - See LICENSE file for details