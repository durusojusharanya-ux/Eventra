## EVENTRA Platform
The platform logic and components have been successfully initialized.

### Startup Instructions

**Backend:**
1. Navigate to the `backend/` directory.
2. Edit `.env` to verify `MONGO_URI` corresponds to your running MongoDB instance.
3. Run `npm install` (already done by the automated script).
4. Run `node server.js` to start the backend on port 5000.

**Frontend:**
1. Navigate to the `frontend/` directory.
2. The dependencies are installed from `create-next-app`.
3. Run `npm run dev` to start the development server on port 3000.

### Deployment Steps
* **Database:** Provision a MongoDB Atlas Cluster and copy the URI payload to production variables.
* **Backend:** Deploy the Express API to **Render**, **AWS App Runner**, or **Heroku**. Add your environment variables (JWT_SECRET, Razorpay Keys, etc.) directly into the hosting environment's dashboard. Ensure that standard CORS is enabled correctly to point to your Next.js domain.
* **Frontend:** Deploy Next.js to **Vercel** automatically by linking your GitHub repository. Since it leverages standard App Router and server-components logic, zero build configurations are needed past installing standard npm packages.
