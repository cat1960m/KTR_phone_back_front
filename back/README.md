1) >npm init -y
2) > npm install express
3) > npm install -D typescript ts-node-dev @types/node @types/express
4) > npx tsc --init

{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true
  }
}

5) > npm run dev

6) > npm install dotenv

7) > npm install -D eslint prettier eslint-config-prettier eslint-plugin-prettier @typescript-eslint/parser @typescript-eslint/eslint-plugin

8) > npm install zod

9) jwt token
   > npm install jsonwebtoken
   > npm install -D @types/jsonwebtoken

10) hash for password:
   > npm install bcrypt
   > npm install -D @types/bcrypt

11) ORM drizzle:
   > npm install drizzle-orm drizzle-kit@latest
   > npm install pg
   > npm i --save-dev @types/pg

   generate migration:
    > npx drizzle-kit generate

    push migration to db:
    > npx drizzle-kit push

12) helmet
------------
    > npm install helmet

13) cors
-------
> npm install cors
> npm i --save-dev @types/cors


Docker
------
1) Start: 
   > colima start (if hang up before >colima stop)
   > docker compose up -d
2) Stop: 
   > docker compose down
   or 
   >docker stop <name>

working with db (In container_name: my_postgres)
-----------------------------------------------
1) > docker ps
2) > docker exec -it my_postgres bash
3) (Data from docker-compose.yaml)
   > psql -U myuser -d mydb
4) look all tables:
   > \dt
5) create table:
   > CREATE TABLE users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );


testing
--------
1) > npm install --save-dev jest supertest