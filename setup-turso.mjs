import { createClient } from "@libsql/client";
import fs from "fs";

const url = "libsql://pii-leak-guard-ridhima246.aws-ap-northeast-1.turso.io";
const authToken = "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3ODU4NjY3MTgsImlkIjoiMDE5ZmNkZjMtMzgwMS03YzMxLTljYjAtMTY2OTIwY2Y4N2RlIiwia2lkIjoiUklpMGZIZ3RWNFZpOHU5RUdjc1RDUTNabzVuUXZ1dnk1S01GNkdGcC14RSIsInJpZCI6IjFkNzE5NmZkLTY5NzctNDBlNS04YjFlLTNlNDk5ZjI2OWZiZiJ9.-Vm16fDLs0wJbDLn8HliNcqf6FRBpIqsa8ia6y3muTGe5XHHZE0THV6uNsP0m3P2ez6yz4e3fYbwqRjowRk8Dw";

const client = createClient({ url, authToken });

async function setup() {
  const sql = fs.readFileSync("schema.sql", "utf-8");
  const statements = sql.split(";").filter(s => s.trim().length > 0);
  
  for (const stmt of statements) {
    console.log("Executing:", stmt.trim());
    await client.execute(stmt);
  }
  
  console.log("Database schema successfully pushed to Turso!");
}

setup().catch(console.error);
