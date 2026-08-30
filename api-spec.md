# API Specification: DebateLive Platform

Base URL: `/api`

## 1. Motions Endpoints

### Get All Motions
- **Endpoint:** `GET /motions`
- **Description:** Retrieves a list of all available debate motions.
- **Response:** `200 OK`
```json
[
  {
    "id": "motion_uuid_1",
    "title": "This house believes that artificial intelligence will do more harm than good to modern education.",
    "category": "Technology",
    "createdAt": "2026-08-27T08:00:00Z"
  }
]