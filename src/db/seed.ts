import bcrypt from "bcrypt";
import { findUserByEmail, createUser } from "../repositories/userRepository.js";
import { createResource } from "../repositories/resourceRepository";
import { endPool } from "../config/database";
import type { ResourceInput } from "../types/resource";

const BCRYPT_ROUNDS = 10;
const DEFAULT_USER = { email: "admin@example.com", password: "admin123" };
const SEED_RESOURCES: ResourceInput[] = [
  { name: "Resource 1", description: "First resource", metadata: { priority: 1 } },
  { name: "Resource 2", description: "Second resource", metadata: { priority: 2 } },
  { name: "Resource 3", description: "Third resource", metadata: { priority: 3 } },
  { name: "Resource 4", description: "Fourth resource" },
  { name: "Resource 5", description: "Fifth resource", metadata: { tags: ["tag1", "tag2"] } },
];

async function seed() {
  console.log("Seeding users...");
  const existing = await findUserByEmail(DEFAULT_USER.email);
  if (existing) {
    console.log(`  User ${DEFAULT_USER.email} already exists, skipping.`);
  } else {
    const hash = await bcrypt.hash(DEFAULT_USER.password, BCRYPT_ROUNDS);
    const user = await createUser(DEFAULT_USER.email, hash);
    console.log(`  Created user: ${user.email} (${user.id})`);
  }

  console.log("Seeding resources...");
  for (const input of SEED_RESOURCES) {
    const resource = await createResource(input);
    console.log(`  Created: ${resource.name} (${resource.id})`);
  }

  await endPool();
  console.log("Users and resources seed completed.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
