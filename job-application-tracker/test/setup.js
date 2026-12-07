import dotenv from "dotenv";

dotenv.config({
  path: ".env.test",
  override: true,
});

// Prevent tests from running against the wrong database.
if (process.env.NODE_ENV !== "test") {
  throw new Error("Tests must run in the test environment.");
}

const databaseUrl = new URL(process.env.DATABASE_URL);

if (databaseUrl.pathname !== "/job_application_tracker_test") {
  throw new Error("Tests are not connected to the test database.");
}