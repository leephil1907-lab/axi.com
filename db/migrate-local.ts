import { sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { getDb } from "../api/_lib/queries/connection";

/**
 * Creates every table the account service needs. Run it once against the
 * database before the first sign-up: npm run db:migrate-local
 *
 * No sample clients, balances or transactions are inserted. The only row it
 * creates is the admin login, and only when ADMIN_EMAIL and ADMIN_PASSWORD are
 * set in the environment.
 */
async function main() {
  const db = getDb();

  await db.execute(sql`CREATE TABLE IF NOT EXISTS local_users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(320) NOT NULL UNIQUE,
    passwordHash VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    country VARCHAR(10),
    language VARCHAR(10) DEFAULT 'en',
    currency VARCHAR(10) DEFAULT 'EUR',
    role ENUM('user','admin') NOT NULL DEFAULT 'user',
    isActive TINYINT(1) NOT NULL DEFAULT 1,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    lastSignInAt TIMESTAMP NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(sql`CREATE TABLE IF NOT EXISTS trading_accounts (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    userId BIGINT UNSIGNED NOT NULL,
    accountNumber VARCHAR(50) NOT NULL UNIQUE,
    accountType ENUM('standard','pro','demo') NOT NULL DEFAULT 'standard',
    balance DECIMAL(18,8) NOT NULL DEFAULT 0,
    equity DECIMAL(18,8) NOT NULL DEFAULT 0,
    marginUsed DECIMAL(18,8) NOT NULL DEFAULT 0,
    marginAvailable DECIMAL(18,8) NOT NULL DEFAULT 0,
    leverage INT NOT NULL DEFAULT 100,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    isActive TINYINT(1) NOT NULL DEFAULT 1,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_account_user (userId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  // Catalogue and trade tables. The admin console reads them; no row is
  // inserted here, so the Trades tab stays empty until real trading exists.
  await db.execute(sql`CREATE TABLE IF NOT EXISTS instruments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    symbol VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    category ENUM('forex','crypto','metals','indices','commodities','shares','etfs') NOT NULL,
    baseAsset VARCHAR(50) NOT NULL,
    quoteAsset VARCHAR(50) NOT NULL,
    pipSize DECIMAL(18,8) NOT NULL DEFAULT 0.0001,
    lotSize DECIMAL(18,8) NOT NULL DEFAULT 100000,
    minLot DECIMAL(18,8) NOT NULL DEFAULT 0.01,
    maxLot DECIMAL(18,8) NOT NULL DEFAULT 100,
    leverageMax INT NOT NULL DEFAULT 100,
    isActive TINYINT(1) NOT NULL DEFAULT 1,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(sql`CREATE TABLE IF NOT EXISTS positions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    userId BIGINT UNSIGNED NOT NULL,
    accountId BIGINT UNSIGNED NOT NULL,
    instrumentId BIGINT UNSIGNED NOT NULL,
    direction ENUM('buy','sell') NOT NULL,
    volume DECIMAL(18,8) NOT NULL,
    openPrice DECIMAL(18,8) NOT NULL,
    currentPrice DECIMAL(18,8) NOT NULL,
    stopLoss DECIMAL(18,8),
    takeProfit DECIMAL(18,8),
    commission DECIMAL(18,8) NOT NULL DEFAULT 0,
    swap DECIMAL(18,8) NOT NULL DEFAULT 0,
    realizedPnl DECIMAL(18,8) NOT NULL DEFAULT 0,
    status ENUM('open','closed','liquidated') NOT NULL DEFAULT 'open',
    openedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    closedAt TIMESTAMP NULL,
    INDEX idx_pos_user (userId),
    INDEX idx_pos_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(sql`CREATE TABLE IF NOT EXISTS trade_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    userId BIGINT UNSIGNED NOT NULL,
    accountId BIGINT UNSIGNED NOT NULL,
    instrumentId BIGINT UNSIGNED NOT NULL,
    positionId BIGINT UNSIGNED,
    direction ENUM('buy','sell') NOT NULL,
    volume DECIMAL(18,8) NOT NULL,
    openPrice DECIMAL(18,8) NOT NULL,
    closePrice DECIMAL(18,8) NOT NULL,
    grossPnl DECIMAL(18,8) NOT NULL,
    commission DECIMAL(18,8) NOT NULL DEFAULT 0,
    swap DECIMAL(18,8) NOT NULL DEFAULT 0,
    netPnl DECIMAL(18,8) NOT NULL,
    duration INT,
    closedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_th_user (userId),
    INDEX idx_th_closed (closedAt)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(sql`CREATE TABLE IF NOT EXISTS transactions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    userId BIGINT UNSIGNED NOT NULL,
    accountId BIGINT UNSIGNED NOT NULL,
    type ENUM('deposit','withdrawal','transfer_in','transfer_out','commission','swap') NOT NULL,
    amount DECIMAL(18,8) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    status ENUM('pending','completed','failed','cancelled') NOT NULL DEFAULT 'pending',
    paymentMethod VARCHAR(100),
    reference VARCHAR(255),
    metadata JSON,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completedAt TIMESTAMP NULL,
    INDEX idx_tx_user (userId),
    INDEX idx_tx_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(sql`CREATE TABLE IF NOT EXISTS kyc_submissions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    userId BIGINT UNSIGNED NOT NULL,
    fullName VARCHAR(255) NOT NULL,
    dateOfBirth VARCHAR(20) NOT NULL,
    country VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    idType ENUM('passport','national_id','drivers_license') NOT NULL,
    idNumber VARCHAR(120) NOT NULL,
    document LONGTEXT,
    status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    reviewNote TEXT,
    reviewedBy BIGINT UNSIGNED,
    submittedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewedAt TIMESTAMP NULL,
    INDEX idx_kyc_user (userId),
    INDEX idx_kyc_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(sql`CREATE TABLE IF NOT EXISTS email_log (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    userId BIGINT UNSIGNED,
    toEmail VARCHAR(320) NOT NULL,
    template VARCHAR(80) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    status ENUM('sent','failed','skipped') NOT NULL,
    providerId VARCHAR(255),
    error TEXT,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email_created (createdAt)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(sql`CREATE TABLE IF NOT EXISTS password_resets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    userId BIGINT UNSIGNED NOT NULL,
    tokenHash VARCHAR(64) NOT NULL UNIQUE,
    expiresAt TIMESTAMP NOT NULL,
    usedAt TIMESTAMP NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_reset_user (userId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(sql`CREATE TABLE IF NOT EXISTS system_settings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`key\` VARCHAR(255) NOT NULL UNIQUE,
    value TEXT,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  console.log("Account tables are ready.");

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const hash = await bcrypt.hash(password, 12);
    await db.execute(sql`INSERT INTO local_users (email, passwordHash, name, role)
      VALUES (${email.trim().toLowerCase()}, ${hash}, 'Administrator', 'admin')
      ON DUPLICATE KEY UPDATE passwordHash = VALUES(passwordHash), role = 'admin'`);
    console.log(`Admin login ready: ${email}`);
  } else {
    console.log("No admin created. Set ADMIN_EMAIL and ADMIN_PASSWORD, then run this script again.");
  }

  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
