# PayVault frontend (static HTML/CSS/JS, no build step)

## Install into the API Gateway
Copy everything in this folder into:
  ApiGateway/src/main/resources/static/
Restart ApiGateway, then open http://localhost:8080/

## IMPORTANT: let the gateway serve these files without a JWT
Your gateway's JWT filter must skip: "/", "/index.html", "/*.html", "/css/**", "/js/**",
"/api/auth/login" and "/api/auth/register". Otherwise the pages return 401.

## Pages
index.html (sign in / create account) -> dashboard.html -> send.html, transactions.html, profile.html

## Notes
- Login uses POST /api/auth/login. Your API returns only a token, so the sign-in form asks for User ID
  (it is skipped automatically if the JWT contains userId / uid / id).
- Wallet id is assumed to equal user id (as in GET /api/wallets/20).
- If Transaction Service falls back (circuit breaker), the Send page shows "Transfer failed" and no money moves - good for your fault-tolerance demo.
- Running from another origin needs CORS on the gateway; the pages call http://localhost:8080 in that case.
