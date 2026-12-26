### Description
* This is a Node.js-based web microservice application.  
* Node.js is the main web interface. A second Node.js service is the game engine.  
* The FastAPI service is for AI services.  
* The database service is Postgres.  
* The web servce is Nginx.  

Docker compose is used to manage the services.  

### Getting started  
1. clone the repo: https://github.com/emuhlestein/edmuhlestein.git  
2. Initialize the database: docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev run --rm cli reset-db  
3. Add the admin user: docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev run --rm cli seed-data  
4. Run the website: docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev up -d --build

### Useful commands
 **To bring it down in development:**  

 docker compose -f docker-compose.dev.yml down --remove-orphans  

 **To run the web app in production:**  

 docker compose -f docker-compose.prod.yml up [-d] [--build] [--no-cache] --profile prod  

**To bring it down in production:**  

docker compose -f docker-compose.prod.yml down --profile prod --remove-orphans  

**One-time manual cert issuance (e.g., initial setup in prod):**  

docker compose -f docker-compose.prod.yml run --rm certbot certonly --webroot -w /var/www/certbot -d example.com

## CLI
### When a new command is added to CLI, must rebuild service
```
docker compose -f docker-compose.dev.yml --env-file .env.dev build cli
```

### To show all CLI commands
docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev run --rm cli

docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev run --rm cli dump-users

**example**
docker compose -f docker-compose.dev.yml run --rm cli show-env

docker compose -f docker-compose.dev.yml build cli

docker compose -f docker-compose.dev.yml run fastapi bash

### Up Dev Local
docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev up -d --build

### Up Dev Local for node_app (could be any service)
docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev up -d --build node_app

### Rebuild with no cache
docker --context default compose -f docker-compose.dev.yml --env-file .env.dev build --no-cache node_app

### Up dev
docker --context default compose -f docker-compose.dev.yml --env-file .env.dev up -d --force-recreate node_app

### Down Dev Local
docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev down --remove-orphans

### Restart node_app serivce
docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev restart node_app

### Show log for node_app service
docker --context default compose -f docker-compose.dev.yml  --env-file .env.dev logs -f node_app

### Show which containers are running
docker --context default compose -f docker-compose.dev.yml ps

### Up dev VM with build
docker --context remote-prod compose -f docker-compose.dev.yml --env-file .env.dev up -d --build

### Run Redis inside container
docker compose -f docker-compose.dev.yml exec redis redis-cli   
**Commands**  
- ping
- keys *
- keys sess:*


**Down Dev VM**
	docker --context remote-prod compose -f docker-compose.dev.yml  --env-file .env.dev down --remove-orphans


**Up Prod Local**
	docker --context default compose -f docker-compose.prod.yml  --env-file .env.prod up -d --build

### Down Prod Local
	docker --context default compose -f docker-compose.prod.yml  --env-file .env.prod down --remove-orphans

### Up Prod VM
	docker --context remote-prod compose -f docker-compose.prod.yml  --env-file .env.prod up -d --build

**Down Prod VM**
	docker --context remote-prod compose -f docker-compose.prod.yml  --env-file .env.prod down --remove-orphans

### To run a sql script on postgres. Must run in bash.
docker --context default compose -f docker-compose.dev.yml exec -T postgres psql -U postgres -d appdb -f - < node_app/sql/1.1.sql

`1.1.sql` drops and recreates the progress tracker tables. On a database with data to keep, run `1.2.sql` instead: it only adds what is missing.

** Network **
The `remote-prod` Docker context points at the deployment VM over SSH. Create it locally with
`docker context create remote-prod --docker "host=ssh://<user>@<vm-host>"`.


### Cookie
- **secure**  
	- true — the browser will only attach the cookie to HTTPS requests.
	- false — the cookie is sent over both HTTP and HTTPS.  
	In production (behind nginx with HTTPS) you want true. In local development on plain HTTP you need false, otherwise the browser never sends the cookie and sessions never work.  
	Cookie is encrypted in transit (because it only travels over HTTPS).  
- **httpOnly**
	- true — the cookie is not accessible from JavaScript (document.cookie cannot see it).  
	- This is the normal setting. It reduces the damage if an XSS bug exists in your frontend, because an attacker cannot steal the session cookie with script.  
	Cookie is hidden from client-side script.  
- **sameSite**  
	Controls when the browser includes the cookie on cross-site requests.  
	- "lax" (recommended default) — the cookie is sent on top-level navigations (clicking a link to your site) but not on cross-site AJAX/fetch/form posts. Good balance of security and usability.  
	- "strict" — cookie is only sent when the request originates from the same site. Slightly safer, but can break some login-return flows.  
	- "none" — cookie is always sent (requires secure: true). Needed only for cross-site embedding (rare).  
	Cookie is mostly limited to same-site requests.  

### app.set("trust proxy", 1);  

nginx terminates HTTPS and forwards the request to your Node container over plain HTTP. Without trust proxy, Express thinks every request is HTTP, so a secure: true cookie is never set and the browser never receives a session.  
trust proxy: 1 tells Express to look at the X-Forwarded-Proto header that nginx already sends and treat the original request as HTTPS when that header says https.Place the line anywhere before app.use(session(...)) and it will take effect.

