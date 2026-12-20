import fs from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import bcrypt from "bcryptjs";
import readline from "readline";
import crypto from "node:crypto";

const { Client } = pg;

async function withDb(fn) {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await fn(client);
  } finally {
    await client.end();
  }
}

function confirm(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(`${question} (y/N) `, (answer) => {
      rl.close();
      resolve(/^y(es)?$/i.test(answer.trim()));
    });
  });
}

async function resetDb() {
  const ok = await confirm("Are you sure you want to drop all data?");
  if (!ok) {
    console.log("Aborted.");
    process.exit(1);
  }


  await withDb(async (client) => {
    const info = await client.query(`
    SELECT current_database() AS db,
            current_user AS usr,
            inet_server_addr() AS addr,
            inet_server_port() AS port
    `);
    console.log("CLI connection:", info.rows[0]);
    await client.query("DROP SCHEMA public CASCADE");
    await client.query("CREATE SCHEMA public");

    const tables = await client.query(`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    `);
    console.log("Tables after DROP:", tables.rows);

    const sql = await fs.readFile(
      path.join(process.cwd(), "sql", "init.sql"),
      "utf8"
    );
    await client.query(sql);

    console.log("♻️ Database has been reset.");
  });
}

async function seedData() {
  await withDb(async (client) => {
    const email = process.env.ADMIN_EMAIL || "admin@example.com";
    const { rows } = await client.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (rows.length === 0) {
      // Take the password from the environment; otherwise generate a random one
      // and show it once. Never hardcode it.
      const fromEnv = Boolean(process.env.ADMIN_PASSWORD);
      const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(18).toString("base64url");
      const hashedPassword = await bcrypt.hash(password, 10);
      await client.query(
        `INSERT INTO users (email, hashed_password, user_role)
         VALUES ($1, $2, $3)`,
        [email, hashedPassword, "admin"]
      );
      if (fromEnv) {
        console.log(`👤 Admin user created: ${email} (password from ADMIN_PASSWORD)`);
      } else {
        console.log(`👤 Admin user created: ${email}`);
        console.log(`   Generated password (shown once, change it after first login): ${password}`);
      }
    } else {
      console.log("ℹ️ Admin user already exists.");
    }
  });
}

async function dumpUsers() {
  await withDb(async (client) => {
    const { rows } = await client.query(
      "SELECT id, email, user_role, is_active FROM users ORDER BY id"
    );
    console.table(rows);
  });
}

async function showTables() {
  await withDb(async (client) => {
    const { rows } = await client.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name"
    );
    console.table(rows);
  });
}

async function countUsers() {
  await withDb(async (client) => {
    const { rows } = await client.query("SELECT count(*)::int AS n FROM users");
    console.log(rows[0].n);
  });
}

const commands = {
  "reset-db": resetDb,
  "seed-data": seedData,
  "dump-users": dumpUsers,
  "count-users": countUsers,
  "show-tables": showTables,
};

function printHelp() {
  console.log("usage: node cli.js <command>");
  console.log("commands:");
  for (const name of Object.keys(commands)) {
    console.log("  " + name);
  }
}

const [,, name] = process.argv;
if (!name || name === "help") {
  printHelp();
  process.exit(0);
}

const command = commands[name];
if (!command) {
  console.log("usage: node cli.js <command>");
  console.log("commands:");
  for (const name of Object.keys(commands)) {
    console.log(`  ${name}`);
  }
  process.exit(1);
}
await command();