# Web Development Intern Recruitment Test: Vacation Management Interface

## Objective

Develop a web application to manage vacation requests. The application must include two user interfaces:

1. **Requester Interface**: Allows employees to submit vacation requests.
2. **Validator Interface**: Allows managers to review, approve, or reject requests.

The project must use:
- **Vue.js** for the frontend
- **Node.js** for the backend
- A **PostgreSQL** relational database with **TypeORM**

---

## Deliverables

1. A working application running locally, with clear setup instructions.
2. Well-structured and documented code, along with a brief explanation of your approach.
3. Basic test cases (unit or integration tests).

---

## Requirements

### Requester Interface

1. A form to submit vacation requests with the following fields:
   - **Start Date** (required)
   - **End Date** (required)
   - **Reason** (optional)

2. A list displaying the user's submitted requests with their status:
   - Pending
   - Approved
   - Rejected

---

### Validator Interface

1. A dashboard displaying all vacation requests.
2. Ability to filter requests by status (Pending, Approved, Rejected).
3. Actions to:
   - **Approve** a request
   - **Reject** a request
4. A comment field required when rejecting a request.

---

### Backend API (Node.js)

Provide RESTful endpoints for:

1. Submitting a vacation request
2. Retrieving vacation requests:
   - By user (requester view)
   - All requests (validator view)
3. Approving or rejecting a request (with optional comments)

Additional requirements:
- Input validation
- Proper error handling
- RESTful best practices

---

### Database

#### Users
| Column | Type    |
|--------|---------|
| id     | integer |
| name   | varchar |
| role   | varchar (`Requester` / `Validator`) |

#### VacationRequests
| Column     | Type      |
|------------|-----------|
| id         | integer   |
| user_id    | integer   |
| start_date | date      |
| end_date   | date      |
| reason     | varchar   |
| status     | varchar (`Pending` / `Approved` / `Rejected`) |
| comments   | varchar   |
| created_at | timestamp |

---

## Additional Notes

- Use **Vue Router** for navigation between interfaces
- Use **Axios** for API calls
- UI inspiration: [https://chuibility.github.io/inspinia/](https://chuibility.github.io/inspinia/)
- The interface must be responsive and user-friendly
- Use **Git** for version control and share the repository

---

## Evaluation Criteria

### 1. Code Quality
- Clean, modular, and well-structured code
- Proper documentation
- Use of modern JavaScript (ES6+)

### 2. Functionality
- Meets all requirements
- Handles edge cases properly

### 3. Database Design
- Clean schema
- Efficient queries

### 4. Creativity
- Bonus features or improvements

### 5. Presentation
- Clear setup instructions
- Good explanation of technical choices

---

## Instructions for the Candidate

- Use a **Bitbucket repository** to host the project
- Include a **README.md** with:
  - Installation and run instructions
  - Technical decisions
  - Known limitations

---

## Estimated Time

**3 to 4 hours**
