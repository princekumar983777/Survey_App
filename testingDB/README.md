# MongoDB Test App

Simple Express app to test MongoDB connection.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Update `MONGO_URI` in `.env` with your MongoDB connection string.

## Run

```bash
npm start
```

## Test Endpoints

- `GET /` - Check API status
- `GET /test-connection` - Test database write
- `GET /test-read` - Test database read
