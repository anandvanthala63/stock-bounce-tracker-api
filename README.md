# Fixed API - Password Reset Bug Fixed

- GET /users returns live users
- POST /users saves password changes to live DB
- New device fetches live API first
- Admin seeded if empty

Deploy to Render Web Service Node: Build npm install, Start npm start

Live: https://stock-bounce-tracker-api.onrender.com

Test:
curl https://stock-bounce-tracker-api.onrender.com/users
curl -X POST https://stock-bounce-tracker-api.onrender.com/users -H 'Content-Type: application/json' -d '[{"id":"admin-1","email":"anandvanthala63@gmail.com"}]'
