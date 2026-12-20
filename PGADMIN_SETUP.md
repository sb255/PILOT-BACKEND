
# pgAdmin 4 Setup (Docker)

This project uses **pgAdmin 4** as a graphical database management tool to view and manage the PostgreSQL database running inside a Docker container.

## 1. Prerequisites

Make sure you have:

- Docker installed and running.
- PostgreSQL container (`my-postgres`) already running.
- PostgreSQL database configured.

## 2. Download and Run pgAdmin Docker Container

Run the following command to download and start pgAdmin:

```bash
docker run --name my-pgadmin \
  -e PGADMIN_DEFAULT_EMAIL=admin@example.com \
  -e PGADMIN_DEFAULT_PASSWORD=admin123 \
  -p 5050:80 \
  -d dpage/pgadmin4
```

### pgAdmin Configuration

| Configuration | Value | Description |
|---|---|---|
| Container name | `my-pgadmin` | pgAdmin container name |
| Image | `dpage/pgadmin4` | Official pgAdmin Docker image |
| Email | `admin@example.com` | Login email |
| Password | `admin123` | Login password |
| Local port | `5050` | Browser access port |
| Container port | `80` | pgAdmin web server port |

## 3. Access pgAdmin

Open your browser and visit:

```text
http://localhost:5050
```

Login using:

- Email: `admin@example.com`
- Password: `admin123`

## 4. Configure Docker Network

Since PostgreSQL and pgAdmin are running in separate Docker containers, connect them using a shared Docker network.

### Create Docker Network

```bash
docker network create my-network
```

### Connect PostgreSQL Container

```bash
docker network connect my-network my-postgres
```

### Connect pgAdmin Container

```bash
docker network connect my-network my-pgadmin
```

**Note:** Execute these commands only once. If the network or container connection already exists, Docker may report that it already exists.

## 5. Register PostgreSQL Server in pgAdmin

After logging into pgAdmin:

1. Right-click **Servers**.
2. Select **Register → Server**.
3. Enter the following details.

### General Tab

| Field | Value |
|---|---|
| Name | Local PostgreSQL |

### Connection Tab

| Field | Value |
|---|---|
| Host name/address | `my-postgres` |
| Port | `5432` |
| Maintenance database | `myapp` |
| Username | `admin` |
| Password | `secret123` |

Enable **Save password** and click **Save**.

## 6. View Database Tables

After successfully connecting, navigate through:

```text
Servers
  └── Local PostgreSQL
       └── Databases
            └── myapp
                 └── Schemas
                      └── public
                           └── Tables
```

Right-click the **Tables** folder and select **Refresh** to view newly created tables.

## 7. Create a Test Table

Open the Query Tool:

`myapp → Tools → Query Tool`

Execute the following SQL query:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Insert Sample Records

```sql
INSERT INTO users (name, email)
VALUES
    ('John', 'john@example.com'),
    ('Alice', 'alice@example.com');
```

### View Records

```sql
SELECT * FROM users;
```

You can also view records through:

`Tables → users → Right-click → View/Edit Data → All Rows`

## 8. Useful Docker Commands

### Stop pgAdmin

```bash
docker stop my-pgadmin
```

### Start pgAdmin

```bash
docker start my-pgadmin
```

### Check Running Containers

```bash
docker ps
```

### View pgAdmin Logs

```bash
docker logs my-pgadmin
```

### Remove pgAdmin Container

```bash
docker rm -f my-pgadmin
```

## 9. Development Environment Architecture

The project uses the following setup:

| Service | Technology | Local Access |
|---|---|---|
| Backend | Express.js | `http://localhost:3000` |
| Database | PostgreSQL 16 | `localhost:5432` |
| Database GUI | pgAdmin 4 | `http://localhost:5050` |

Express.js connects to PostgreSQL using `localhost:5432`.

pgAdmin connects to PostgreSQL using the Docker container hostname `my-postgres` on port `5432`.

Both PostgreSQL and pgAdmin containers communicate through the shared Docker network `my-network`.

## Important Notes

- Start the PostgreSQL container before using the application.
- Start pgAdmin whenever you need to manage the database visually.
- PostgreSQL and pgAdmin run independently of the Express application.
- Use Docker volumes to persist PostgreSQL data across container removal and recreation.
- Never commit actual database credentials or passwords to version control.
- Add `.env` to `.gitignore` and use `.env.example` for sharing configuration templates.
