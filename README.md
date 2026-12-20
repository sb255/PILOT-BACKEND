
# PostgreSQL Database Setup (Docker)

This project uses **PostgreSQL 16** as its database, running inside a Docker container.

## 1. Prerequisites

Make sure you have installed:

- Docker
- Node.js and npm

## 2. Start PostgreSQL Container

Run the following command to create and start the PostgreSQL container:

```bash
docker run --name my-postgres \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=secret123 \
  -e POSTGRES_DB=myapp \
  -p 5432:5432 \
  -d postgres:16
```

### Docker Configuration

| Configuration | Value | Description |
|---|---|---|
| Container name | `my-postgres` | PostgreSQL container name |
| PostgreSQL version | `16` | PostgreSQL Docker image version |
| Username | `admin` | Database username |
| Password | `secret123` | Database password |
| Database | `myapp` | Default database |
| Port | `5432` | Exposed PostgreSQL port |

## 3. Verify Container

Check whether the PostgreSQL container is running:

```bash
docker ps
```

## 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=admin
DB_PASSWORD=secret123
DB_NAME=myapp
```

## 5. Start the Express Application

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm run dev
```

## 6. Useful Docker Commands

**Stop the PostgreSQL container:**

```bash
docker stop my-postgres
```

**Start the existing container:**

```bash
docker start my-postgres
```

**Remove the container:**

```bash
docker rm -f my-postgres
```

## Note

The PostgreSQL container runs independently of the Express application.

Express connects to PostgreSQL through `localhost:5432` because the database port is exposed to the local machine.

**Important:** Make sure the PostgreSQL container is running before starting the Express application. Do not commit your `.env` file to version control.
