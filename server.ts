import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import * as xlsx from "xlsx";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("inventory.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS shops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT,
    admin_id INTEGER,
    ceo_id INTEGER,
    rssp_name TEXT,
    supervisor_name TEXT,
    FOREIGN KEY (admin_id) REFERENCES users(id),
    FOREIGN KEY (ceo_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('ceo', 'admin', 'manager')) NOT NULL,
    shop_id INTEGER,
    profile_photo TEXT,
    name TEXT,
    phone TEXT,
    username TEXT,
    parent_id INTEGER,
    ceo_id INTEGER,
    otp TEXT,
    otp_expiry TEXT,
    is_verified INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active',
    FOREIGN KEY (shop_id) REFERENCES shops(id),
    FOREIGN KEY (ceo_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    timestamp TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL,
    brand TEXT NOT NULL DEFAULT 'Custom',
    name TEXT NOT NULL,
    wholesale_price REAL NOT NULL,
    retail_price REAL NOT NULL,
    payout_rate REAL DEFAULT 0,
    stock INTEGER DEFAULT 0,
    agent_stock INTEGER DEFAULT 0,
    rfo_stock INTEGER DEFAULT 0,
    settled_stock INTEGER DEFAULT 0,
    settled_agent_stock INTEGER DEFAULT 0,
    settled_rfo_stock INTEGER DEFAULT 0,
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    profit REAL NOT NULL,
    date TEXT NOT NULL,
    is_credit INTEGER DEFAULT 0,
    customer_name TEXT,
    sale_source TEXT DEFAULT 'total',
    base_price REAL DEFAULT 0,
    recharge_amount REAL DEFAULT 0,
    FOREIGN KEY (shop_id) REFERENCES shops(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL,
    notes TEXT,
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  );

  CREATE TABLE IF NOT EXISTS payment_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    amount REAL NOT NULL,
    source TEXT DEFAULT 'total',
    base_price REAL DEFAULT 0,
    recharge_amount REAL DEFAULT 0,
    FOREIGN KEY (payment_id) REFERENCES payments(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );
`);

// Migrations: Ensure columns exist if tables were created before schema updates
const migrate = () => {
  const shopCols = db.prepare("PRAGMA table_info(shops)").all() as any[];
  if (!shopCols.find(c => c.name === 'admin_id')) {
    db.exec("ALTER TABLE shops ADD COLUMN admin_id INTEGER");
  }
  if (!shopCols.find(c => c.name === 'ceo_id')) {
    db.exec("ALTER TABLE shops ADD COLUMN ceo_id INTEGER");
  }
  if (!shopCols.find(c => c.name === 'rssp_name')) {
    db.exec("ALTER TABLE shops ADD COLUMN rssp_name TEXT");
  }
  if (!shopCols.find(c => c.name === 'supervisor_name')) {
    db.exec("ALTER TABLE shops ADD COLUMN supervisor_name TEXT");
  }

  const userCols = db.prepare("PRAGMA table_info(users)").all() as any[];
  if (!userCols.find(c => c.name === 'profile_photo')) {
    db.exec("ALTER TABLE users ADD COLUMN profile_photo TEXT");
  }
  if (!userCols.find(c => c.name === 'name')) {
    db.exec("ALTER TABLE users ADD COLUMN name TEXT");
  }
  if (!userCols.find(c => c.name === 'phone')) {
    db.exec("ALTER TABLE users ADD COLUMN phone TEXT");
  }
  if (!userCols.find(c => c.name === 'username')) {
    db.exec("ALTER TABLE users ADD COLUMN username TEXT");
  }
  if (!userCols.find(c => c.name === 'parent_id')) {
    db.exec("ALTER TABLE users ADD COLUMN parent_id INTEGER");
  }
  if (!userCols.find(c => c.name === 'ceo_id')) {
    db.exec("ALTER TABLE users ADD COLUMN ceo_id INTEGER");
  }
  if (!userCols.find(c => c.name === 'otp')) {
    db.exec("ALTER TABLE users ADD COLUMN otp TEXT");
  }
  if (!userCols.find(c => c.name === 'otp_expiry')) {
    db.exec("ALTER TABLE users ADD COLUMN otp_expiry TEXT");
  }
  if (!userCols.find(c => c.name === 'is_verified')) {
    db.exec("ALTER TABLE users ADD COLUMN is_verified INTEGER DEFAULT 0");
  }
  if (!userCols.find(c => c.name === 'status')) {
    db.exec("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'");
  }
  if (!userCols.find(c => c.name === 'rssp_name')) {
    db.exec("ALTER TABLE users ADD COLUMN rssp_name TEXT");
  }
  if (!userCols.find(c => c.name === 'supervisor_name')) {
    db.exec("ALTER TABLE users ADD COLUMN supervisor_name TEXT");
  }

  const productCols = db.prepare("PRAGMA table_info(products)").all() as any[];
  if (!productCols.find(c => c.name === 'brand')) {
    db.exec("ALTER TABLE products ADD COLUMN brand TEXT NOT NULL DEFAULT 'Custom'");
  }
  if (!productCols.find(c => c.name === 'payout_rate')) {
    db.exec("ALTER TABLE products ADD COLUMN payout_rate REAL DEFAULT 0");
  }
  if (!productCols.find(c => c.name === 'agent_stock')) {
    db.exec("ALTER TABLE products ADD COLUMN agent_stock INTEGER DEFAULT 0");
  }
  if (!productCols.find(c => c.name === 'rfo_stock')) {
    db.exec("ALTER TABLE products ADD COLUMN rfo_stock INTEGER DEFAULT 0");
  }
  if (!productCols.find(c => c.name === 'settled_stock')) {
    db.exec("ALTER TABLE products ADD COLUMN settled_stock INTEGER DEFAULT 0");
    db.exec("UPDATE products SET settled_stock = stock");
  }
  if (!productCols.find(c => c.name === 'settled_agent_stock')) {
    db.exec("ALTER TABLE products ADD COLUMN settled_agent_stock INTEGER DEFAULT 0");
    db.exec("UPDATE products SET settled_agent_stock = agent_stock");
  }
  if (!productCols.find(c => c.name === 'settled_rfo_stock')) {
    db.exec("ALTER TABLE products ADD COLUMN settled_rfo_stock INTEGER DEFAULT 0");
    db.exec("UPDATE products SET settled_rfo_stock = rfo_stock");
  }

  const salesCols = db.prepare("PRAGMA table_info(sales)").all() as any[];
  if (!salesCols.find(c => c.name === 'sale_source')) {
    db.exec("ALTER TABLE sales ADD COLUMN sale_source TEXT DEFAULT 'total'");
  }
  if (!salesCols.find(c => c.name === 'base_price')) {
    db.exec("ALTER TABLE sales ADD COLUMN base_price REAL DEFAULT 0");
  }
  if (!salesCols.find(c => c.name === 'recharge_amount')) {
    db.exec("ALTER TABLE sales ADD COLUMN recharge_amount REAL DEFAULT 0");
  }

  const paymentItemCols = db.prepare("PRAGMA table_info(payment_items)").all() as any[];
  if (!paymentItemCols.find(c => c.name === 'source')) {
    db.exec("ALTER TABLE payment_items ADD COLUMN source TEXT DEFAULT 'total'");
  }
  if (!paymentItemCols.find(c => c.name === 'base_price')) {
    db.exec("ALTER TABLE payment_items ADD COLUMN base_price REAL DEFAULT 0");
  }
  if (!paymentItemCols.find(c => c.name === 'recharge_amount')) {
    db.exec("ALTER TABLE payment_items ADD COLUMN recharge_amount REAL DEFAULT 0");
  }

  db.exec(`CREATE TABLE IF NOT EXISTS payment_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    amount REAL NOT NULL,
    source TEXT DEFAULT 'total',
    FOREIGN KEY (payment_id) REFERENCES payments(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  )`);
};
migrate();

// Seed initial data if empty
const logActivity = (userId: number, action: string, details?: string) => {
  db.prepare("INSERT INTO activity_logs (user_id, action, details, timestamp) VALUES (?, ?, ?, ?)")
    .run(userId, action, details || null, new Date().toISOString());
};

const seedData = () => {
  // Ensure CEO account exists
  let ceoId: number;
  const ceo = db.prepare("SELECT id FROM users WHERE email = ?").get("ceo@robi.com") as any;
  if (!ceo) {
    const res = db.prepare("INSERT INTO users (email, password, role, shop_id, is_verified, name) VALUES (?, ?, ?, ?, ?, ?)")
      .run("ceo@robi.com", "ceo123", "ceo", null, 1, "CEO Admin");
    ceoId = res.lastInsertRowid as number;
    db.prepare("UPDATE users SET ceo_id = ? WHERE id = ?").run(ceoId, ceoId);
  } else {
    ceoId = ceo.id;
  }

  // Ensure Admin account exists
  let adminId: number;
  const admin = db.prepare("SELECT id FROM users WHERE email = ?").get("admin@robi.com") as any;
  if (!admin) {
    const res = db.prepare("INSERT INTO users (email, password, role, shop_id, is_verified, name, parent_id, ceo_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run("admin@robi.com", "admin123", "admin", null, 1, "System Admin", ceoId, ceoId);
    adminId = res.lastInsertRowid as number;
  } else {
    adminId = admin.id;
  }

  const shopCount = db.prepare("SELECT COUNT(*) as count FROM shops").get() as { count: number };
  if (shopCount.count === 0) {
    const insertShop = db.prepare("INSERT INTO shops (name, location, admin_id, ceo_id) VALUES (?, ?, ?, ?)");
    insertShop.run("Robi Care - Dhaka North", "Dhaka", adminId, ceoId);
    insertShop.run("Robi Care - Dhaka South", "Dhaka", adminId, ceoId);
  }
};
seedData();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth APIs
  app.post("/api/auth/signup-ceo", (req, res) => {
    const { email, phone, name, username, password } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    try {
      // Check if user exists
      const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
      if (existing) return res.status(400).json({ error: "Email already exists" });

      const result = db.prepare("INSERT INTO users (email, phone, name, username, password, role, otp, otp_expiry, is_verified) VALUES (?, ?, ?, ?, ?, 'ceo', ?, ?, 0)")
        .run(email, phone, name, username, password, otp, expiry);
      
      const userId = result.lastInsertRowid;
      // Root CEO's ceo_id is their own id
      db.prepare("UPDATE users SET ceo_id = ? WHERE id = ?").run(userId, userId);

      console.log(`OTP for ${email}: ${otp}`); // Mock email sending
      res.json({ success: true, message: "OTP sent to email" });
    } catch (err: any) {
      console.error("Signup error:", err);
      res.status(400).json({ error: err.message });
    }
  });

  app.post("/api/auth/verify-otp", (req, res) => {
    const { email, otp } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND otp = ?").get(email, otp) as any;
    
    if (!user) return res.status(400).json({ error: "Invalid OTP" });
    if (new Date() > new Date(user.otp_expiry)) return res.status(400).json({ error: "OTP expired" });

    db.prepare("UPDATE users SET is_verified = 1, otp = NULL, otp_expiry = NULL WHERE id = ?").run(user.id);
    res.json({ success: true, user });
  });

  app.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    if (!user) return res.status(404).json({ error: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    db.prepare("UPDATE users SET otp = ?, otp_expiry = ? WHERE id = ?").run(otp, expiry, user.id);
    console.log(`Reset OTP for ${email}: ${otp}`);
    res.json({ success: true, message: "OTP sent to email" });
  });

  app.post("/api/auth/reset-password", (req, res) => {
    const { email, otp, newPassword } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND otp = ?").get(email, otp) as any;
    if (!user) return res.status(400).json({ error: "Invalid OTP" });
    if (new Date() > new Date(user.otp_expiry)) return res.status(400).json({ error: "OTP expired" });

    db.prepare("UPDATE users SET password = ?, otp = NULL, otp_expiry = NULL WHERE id = ?").run(newPassword, user.id);
    res.json({ success: true });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare(`
      SELECT u.*, s.name as shop_name 
      FROM users u 
      LEFT JOIN shops s ON u.shop_id = s.id 
      WHERE u.email = ? AND u.password = ?
    `).get(email, password) as any;
    
    if (user) {
      if (user.status === 'disabled') return res.status(401).json({ error: "Account disabled. Contact CEO." });
      if (user.role === 'ceo' && !user.is_verified) return res.status(401).json({ error: "Account not verified" });
      
      logActivity(user.id, "LOGIN", `User ${user.email} logged in`);
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // CEO APIs
  app.get("/api/ceo/dashboard", (req, res) => {
    const { ceoId } = req.query;
    if (!ceoId) return res.status(400).json({ error: "ceoId is required" });

    const totalAdmins = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin' AND ceo_id = ?").get(ceoId) as any;
    const totalManagers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'manager' AND ceo_id = ?").get(ceoId) as any;
    const totalOutlets = db.prepare("SELECT COUNT(*) as count FROM shops WHERE ceo_id = ?").get(ceoId) as any;
    const recentActivity = db.prepare(`
      SELECT l.*, u.name as user_name, u.role as user_role 
      FROM activity_logs l 
      JOIN users u ON l.user_id = u.id 
      WHERE u.ceo_id = ?
      ORDER BY l.timestamp DESC LIMIT 20
    `).all(ceoId);

    res.json({
      totalAdmins: totalAdmins.count,
      totalManagers: totalManagers.count,
      totalOutlets: totalOutlets.count,
      recentActivity
    });
  });

  app.get("/api/ceo/admins/:ceoId", (req, res) => {
    const admins = db.prepare("SELECT * FROM users WHERE role = 'admin' AND ceo_id = ?").all(req.params.ceoId);
    res.json(admins);
  });

  app.post("/api/ceo/update-admin", (req, res) => {
    const { adminId, status, name, phone, email, ceoId } = req.body;
    try {
      db.prepare("UPDATE users SET status = ?, name = ?, phone = ?, email = ? WHERE id = ?")
        .run(status, name, phone, email, adminId);
      logActivity(ceoId, "UPDATE_ADMIN", `Updated admin ${email} (Status: ${status})`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.delete("/api/ceo/admins/:adminId", (req, res) => {
    const { ceoId } = req.query;
    try {
      const adminId = req.params.adminId;
      const admin = db.prepare("SELECT email FROM users WHERE id = ?").get(adminId) as any;
      db.prepare("DELETE FROM users WHERE id = ?").run(adminId);
      if (ceoId) logActivity(Number(ceoId), "DELETE_ADMIN", `Deleted admin ${admin?.email}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/ceo/outlets/:adminId", (req, res) => {
    const outlets = db.prepare(`
      SELECT u.*, s.name as shop_name, s.location as shop_location 
      FROM users u 
      JOIN shops s ON u.shop_id = s.id 
      WHERE u.role = 'manager' AND u.parent_id = ?
    `).all(req.params.adminId);
    res.json(outlets);
  });

  app.post("/api/ceo/create-admin", (req, res) => {
    const { email, password, name, phone, ceoId } = req.body;
    try {
      db.prepare("INSERT INTO users (email, password, role, name, phone, parent_id, ceo_id, is_verified) VALUES (?, ?, 'admin', ?, ?, ?, ?, 1)")
        .run(email, password, name, phone, ceoId, ceoId);
      logActivity(ceoId, "CREATE_ADMIN", `Created new admin ${email}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post("/api/ceo/create-manager", (req, res) => {
    const { email, password, name, phone, parentId, shopName, shopLocation } = req.body;
    try {
      const admin = db.prepare("SELECT ceo_id FROM users WHERE id = ?").get(parentId) as any;
      if (!admin) throw new Error("Admin not found");

      const transaction = db.transaction(() => {
        const shopResult = db.prepare("INSERT INTO shops (name, location, admin_id, ceo_id) VALUES (?, ?, ?, ?)")
          .run(shopName, shopLocation, parentId, admin.ceo_id);
        const shopId = shopResult.lastInsertRowid;
        db.prepare("INSERT INTO users (email, password, role, name, phone, parent_id, shop_id, ceo_id, is_verified) VALUES (?, ?, 'manager', ?, ?, ?, ?, ?, 1)")
          .run(email, password, name, phone, parentId, shopId, admin.ceo_id);
        return shopId;
      });
      transaction();
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/ceo/all-outlets", (req, res) => {
    const outlets = db.prepare(`
      SELECT u.*, s.name as shop_name, s.location as shop_location, a.name as admin_name
      FROM users u 
      JOIN shops s ON u.shop_id = s.id 
      JOIN users a ON s.admin_id = a.id
      WHERE u.role = 'manager'
    `).all();
    res.json(outlets);
  });

  app.get("/api/activity-logs", (req, res) => {
    const logs = db.prepare(`
      SELECT l.*, u.name as user_name, u.role as user_role 
      FROM activity_logs l 
      JOIN users u ON l.user_id = u.id 
      ORDER BY l.timestamp DESC LIMIT 100
    `).all();
    res.json(logs);
  });

  app.get("/api/ceo/ceos", (req, res) => {
    const { ceoId } = req.query;
    // A CEO can only see CEOs they created (parent_id = ceoId)
    const ceos = db.prepare("SELECT id, email, name, phone, status FROM users WHERE role = 'ceo' AND parent_id = ?").all(ceoId);
    res.json(ceos);
  });

  app.post("/api/ceo/create-ceo", (req, res) => {
    const { email, password, name, phone, ceoId } = req.body;
    try {
      if (!ceoId) throw new Error("Creator CEO ID is required");
      const result = db.prepare("INSERT INTO users (email, password, role, name, phone, parent_id, is_verified) VALUES (?, ?, 'ceo', ?, ?, ?, 1)")
        .run(email, password, name, phone, ceoId);
      const newCeoId = result.lastInsertRowid;
      // Each CEO is independent, so their ceo_id is their own id
      db.prepare("UPDATE users SET ceo_id = ? WHERE id = ?").run(newCeoId, newCeoId);
      
      logActivity(Number(ceoId), "CREATE_CEO", `Created new CEO ${email}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.delete("/api/ceo/ceos/:id", (req, res) => {
    const { ceoId } = req.query;
    try {
      const id = req.params.id;
      const target = db.prepare("SELECT email FROM users WHERE id = ?").get(id) as any;
      db.prepare("DELETE FROM users WHERE id = ?").run(id);
      if (ceoId) logActivity(Number(ceoId), "DELETE_CEO", `Deleted CEO ${target?.email}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post("/api/ceo/update-ceo-status", (req, res) => {
    const { targetId, status, ceoId } = req.body;
    try {
      db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, targetId);
      logActivity(ceoId, "UPDATE_CEO_STATUS", `Updated CEO status to ${status} for user ID ${targetId}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post("/api/admin/shops/update", (req, res) => {
    const { shopId, name, location, managerName, managerEmail, rsspName, supervisorName, adminId } = req.body;
    try {
      const transaction = db.transaction(() => {
        db.prepare("UPDATE shops SET name = ?, location = ?, rssp_name = ?, supervisor_name = ? WHERE id = ?").run(name, location, rsspName, supervisorName, shopId);
        db.prepare("UPDATE users SET name = ?, email = ? WHERE shop_id = ? AND role = 'manager'").run(managerName, managerEmail, shopId);
      });
      transaction();
      if (adminId) logActivity(adminId, "UPDATE_SHOP", `Updated shop ${name} and its config`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post("/api/admin/shops/update-config", (req, res) => {
    const { shopId, rsspName, supervisorName, adminId } = req.body;
    try {
      db.prepare("UPDATE shops SET rssp_name = ?, supervisor_name = ? WHERE id = ?")
        .run(rsspName, supervisorName, shopId);
      if (adminId) logActivity(adminId, "UPDATE_SHOP_CONFIG", `Updated RSSP/Supervisor for shop ${shopId}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post("/api/manager/update-report-settings", (req, res) => {
    const { userId, rsspName, supervisorName } = req.body;
    try {
      db.prepare("UPDATE users SET rssp_name = ?, supervisor_name = ? WHERE id = ?").run(rsspName, supervisorName, userId);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post("/api/users/change-password", (req, res) => {
    const { userId, newPassword } = req.body;
    db.prepare("UPDATE users SET password = ? WHERE id = ?").run(newPassword, userId);
    res.json({ success: true });
  });

  app.post("/api/shops/update-name", (req, res) => {
    const { shopId, newName } = req.body;
    db.prepare("UPDATE shops SET name = ? WHERE id = ?").run(newName, shopId);
    res.json({ success: true });
  });

  app.post("/api/users/update-profile", (req, res) => {
    const { userId, profilePhoto } = req.body;
    db.prepare("UPDATE users SET profile_photo = ? WHERE id = ?").run(profilePhoto, userId);
    res.json({ success: true });
  });

  app.post("/api/admin/create-outlet", (req, res) => {
    const { name, location, email, password: providedPassword, adminId } = req.body;
    const password = providedPassword || Math.random().toString(36).slice(-8); // Use provided or auto-generate
    
    try {
      const transaction = db.transaction(() => {
        const shopResult = db.prepare("INSERT INTO shops (name, location, admin_id) VALUES (?, ?, ?)").run(name, location, adminId);
        const shopId = shopResult.lastInsertRowid;
        db.prepare("INSERT INTO users (email, password, role, shop_id, parent_id, is_verified) VALUES (?, ?, 'manager', ?, ?, 1)").run(email, password, shopId, adminId);
        return { shopId, password };
      });
      
      const result = transaction();
      logActivity(adminId, "CREATE_OUTLET", `Created outlet ${name} with manager ${email}`);
      res.json({ success: true, password: result.password });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/admin/shops/:id", (req, res) => {
    try {
      const transaction = db.transaction(() => {
        const shopId = req.params.id;
        // Delete related data first
        db.prepare("DELETE FROM sales WHERE shop_id = ?").run(shopId);
        db.prepare("DELETE FROM payment_items WHERE payment_id IN (SELECT id FROM payments WHERE shop_id = ?)").run(shopId);
        db.prepare("DELETE FROM payments WHERE shop_id = ?").run(shopId);
        db.prepare("DELETE FROM products WHERE shop_id = ?").run(shopId);
        db.prepare("DELETE FROM users WHERE shop_id = ?").run(shopId);
        db.prepare("DELETE FROM shops WHERE id = ?").run(shopId);
      });
      transaction();
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/reports/selling-update/:shopId", (req, res) => {
    const stats = db.prepare(`
      SELECT 
        p.id,
        p.name,
        p.brand,
        p.wholesale_price,
        p.retail_price,
        COALESCE(SUM(CASE WHEN s.sale_source = 'total' THEN s.quantity ELSE 0 END), 0) as main_sold_qty,
        COALESCE(SUM(CASE WHEN s.sale_source = 'agent' THEN s.quantity ELSE 0 END), 0) as agent_sold_qty,
        COALESCE(SUM(CASE WHEN s.sale_source = 'rfo' THEN s.quantity ELSE 0 END), 0) as rfo_sold_qty,
        COALESCE(SUM(s.quantity), 0) as total_sold_qty,
        COALESCE(SUM(s.total_amount), 0) as total_sold_amount,
        COALESCE((
          SELECT SUM(pi.quantity) 
          FROM payment_items pi 
          JOIN payments pay ON pi.payment_id = pay.id 
          WHERE pi.product_id = p.id AND pay.shop_id = p.shop_id
        ), 0) as total_paid_qty,
        COALESCE((
          SELECT SUM(pi.amount) 
          FROM payment_items pi 
          JOIN payments pay ON pi.payment_id = pay.id 
          WHERE pi.product_id = p.id AND pay.shop_id = p.shop_id
        ), 0) as total_paid_amount
      FROM products p
      LEFT JOIN sales s ON p.id = s.product_id
      WHERE p.shop_id = ?
      GROUP BY p.id
    `).all(req.params.shopId);
    res.json(stats);
  });

  // Inventory API
  app.get("/api/shops/:id", (req, res) => {
    const shop = db.prepare("SELECT * FROM shops WHERE id = ?").get(req.params.id);
    res.json(shop);
  });

  app.get("/api/inventory/:shopId", (req, res) => {
    const products = db.prepare("SELECT * FROM products WHERE shop_id = ?").all(req.params.shopId);
    res.json(products);
  });

  app.post("/api/inventory", (req, res) => {
    const { shop_id, brand, name, wholesale_price, retail_price, payout_rate, stock } = req.body;
    
    // Check if product exists for this shop with same brand and name
    const existing = db.prepare("SELECT id FROM products WHERE shop_id = ? AND brand = ? AND name = ?")
      .get(shop_id, brand, name) as any;

    if (existing) {
      db.prepare("UPDATE products SET stock = stock + ?, settled_stock = settled_stock + ?, wholesale_price = ?, retail_price = ?, payout_rate = ? WHERE id = ?")
        .run(stock, stock, wholesale_price, retail_price, payout_rate || 0, existing.id);
      res.json({ id: existing.id, merged: true });
    } else {
      const result = db.prepare("INSERT INTO products (shop_id, brand, name, wholesale_price, retail_price, payout_rate, stock, settled_stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
        .run(shop_id, brand, name, wholesale_price, retail_price, payout_rate || 0, stock, stock);
      res.json({ id: result.lastInsertRowid, merged: false });
    }
  });

  app.put("/api/inventory/:id", (req, res) => {
    const { brand, name, wholesale_price, retail_price, payout_rate, stock, settled_stock, role } = req.body;
    
    if (role === 'admin') {
      db.prepare("UPDATE products SET brand = ?, name = ?, wholesale_price = ?, retail_price = ?, payout_rate = ?, stock = ?, settled_stock = ? WHERE id = ?")
        .run(brand || 'Custom', name, wholesale_price, retail_price, payout_rate || 0, stock, settled_stock, req.params.id);
    } else {
      db.prepare("UPDATE products SET brand = ?, name = ?, wholesale_price = ?, retail_price = ?, payout_rate = ?, stock = ? WHERE id = ?")
        .run(brand || 'Custom', name, wholesale_price, retail_price, payout_rate || 0, stock, req.params.id);
    }
    res.json({ success: true });
  });

  // Sales API
  app.post("/api/sales", (req, res) => {
    const { shop_id, product_id, quantity, is_credit, customer_name, sale_source, is_new_sim_recharge, recharge_amount } = req.body;
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(product_id) as any;
    
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const source = sale_source || 'total';
    const wholesale_price = product.wholesale_price;
    const sellingPrice = product.retail_price;
    
    const actualQuantity = is_new_sim_recharge ? recharge_amount : quantity;
    
    // Check stock based on source
    if (source === 'agent') {
      if (product.agent_stock < actualQuantity) return res.status(400).json({ error: "Insufficient Agent stock" });
    } else if (source === 'rfo') {
      if (product.rfo_stock < actualQuantity) return res.status(400).json({ error: "Insufficient RFO stock" });
    } else {
      const mainStock = product.stock - (product.agent_stock || 0) - (product.rfo_stock || 0);
      if (mainStock < actualQuantity) return res.status(400).json({ error: "Insufficient Main stock" });
    }

    const total_amount = is_new_sim_recharge ? recharge_amount : (sellingPrice * quantity);
    const profit = is_new_sim_recharge ? 0 : (sellingPrice - wholesale_price) * quantity;
    const date = new Date().toISOString();

    const transaction = db.transaction(() => {
      // Record the sale
      db.prepare("INSERT INTO sales (shop_id, product_id, quantity, total_amount, profit, date, is_credit, customer_name, sale_source, recharge_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .run(shop_id, product_id, actualQuantity, total_amount, profit, date, is_credit ? 1 : 0, customer_name, source, is_new_sim_recharge ? recharge_amount : 0);
      
      // Update stock - Always reduce stock now as per user request
      if (source === 'agent') {
        db.prepare("UPDATE products SET agent_stock = agent_stock - ?, stock = stock - ? WHERE id = ?").run(actualQuantity, actualQuantity, product_id);
      } else if (source === 'rfo') {
        db.prepare("UPDATE products SET rfo_stock = rfo_stock - ?, stock = stock - ? WHERE id = ?").run(actualQuantity, actualQuantity, product_id);
      } else {
        db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(actualQuantity, product_id);
      }
    });

    transaction();
    res.json({ success: true });
  });

  app.get("/api/sales/:shopId", (req, res) => {
    const { shopId } = req.params;
    const sales = db.prepare(`
      SELECT s.*, p.name as product_name, p.brand as product_brand
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE s.shop_id = ?
      ORDER BY s.date DESC
    `).all(shopId);
    res.json(sales);
  });

  app.post("/api/inventory/distribute", (req, res) => {
    const { product_id, quantity, target, source } = req.body; // target: 'agent' or 'rfo' or 'main', source: 'main' or 'agent' or 'rfo'
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(product_id) as any;

    if (!product) return res.status(404).json({ error: "Product not found" });

    // Restriction: Only Robi Sim and Airtel Sim can distribute between Agent and RFO
    const isSim = product.name === 'Robi Sim' || product.name === 'Airtel Sim';
    
    if ((source === 'agent' && target === 'rfo') || (source === 'rfo' && target === 'agent')) {
      if (!isSim) return res.status(400).json({ error: "Only Sim items can be distributed between Agent and RFO" });
    }

    const mainStock = product.stock - (product.agent_stock || 0) - (product.rfo_stock || 0);

    // Check source stock
    if (source === 'main') {
      if (mainStock < quantity) return res.status(400).json({ error: "Insufficient Main stock" });
    } else if (source === 'agent') {
      if (product.agent_stock < quantity) return res.status(400).json({ error: "Insufficient Agent stock" });
    } else if (source === 'rfo') {
      if (product.rfo_stock < quantity) return res.status(400).json({ error: "Insufficient RFO stock" });
    }

    const transaction = db.transaction(() => {
      // Deduct from source
      if (source === 'main') {
        // No separate column for main, it's calculated
      } else if (source === 'agent') {
        db.prepare("UPDATE products SET agent_stock = agent_stock - ? WHERE id = ?").run(quantity, product_id);
      } else if (source === 'rfo') {
        db.prepare("UPDATE products SET rfo_stock = rfo_stock - ? WHERE id = ?").run(quantity, product_id);
      }

      // Add to target
      if (target === 'agent') {
        db.prepare("UPDATE products SET agent_stock = agent_stock + ? WHERE id = ?").run(quantity, product_id);
      } else if (target === 'rfo') {
        db.prepare("UPDATE products SET rfo_stock = rfo_stock + ? WHERE id = ?").run(quantity, product_id);
      } else if (target === 'main') {
        // No separate column for main
      }
    });

    transaction();
    res.json({ success: true });
  });

  app.put("/api/sales/:id", (req, res) => {
    const { quantity, customer_name, is_credit } = req.body;
    const saleId = req.params.id;
    
    try {
      const transaction = db.transaction(() => {
        const oldSale = db.prepare("SELECT * FROM sales WHERE id = ?").get(saleId) as any;
        if (!oldSale) throw new Error("Sale not found");
        
        const product = db.prepare("SELECT * FROM products WHERE id = ?").get(oldSale.product_id) as any;
        const qtyDiff = quantity - oldSale.quantity;
        
        // Update stock
        if (oldSale.sale_source === 'agent') {
          db.prepare("UPDATE products SET agent_stock = agent_stock - ?, stock = stock - ? WHERE id = ?").run(qtyDiff, qtyDiff, oldSale.product_id);
        } else if (oldSale.sale_source === 'rfo') {
          db.prepare("UPDATE products SET rfo_stock = rfo_stock - ?, stock = stock - ? WHERE id = ?").run(qtyDiff, qtyDiff, oldSale.product_id);
        } else {
          db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(qtyDiff, oldSale.product_id);
        }

        const newTotal = product.retail_price * quantity;
        const newProfit = (product.retail_price - product.wholesale_price) * quantity;

        db.prepare("UPDATE sales SET quantity = ?, total_amount = ?, profit = ?, customer_name = ?, is_credit = ? WHERE id = ?")
          .run(quantity, newTotal, newProfit, customer_name, is_credit ? 1 : 0, saleId);
      });
      transaction();
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/admin/dashboard/:adminId", (req, res) => {
    const { adminId } = req.params;
    const shops = db.prepare("SELECT * FROM shops WHERE admin_id = ?").all(adminId) as any[];
    const stats = shops.map(shop => {
      const stockValue = db.prepare("SELECT SUM(settled_stock * wholesale_price) as value FROM products WHERE shop_id = ?").get(shop.id) as any;
      const totalSales = db.prepare("SELECT SUM(total_amount) as total FROM sales WHERE shop_id = ?").get(shop.id) as any;
      const totalProfit = db.prepare("SELECT SUM(profit) as profit FROM sales WHERE shop_id = ?").get(shop.id) as any;
      
      const totalPayouts = db.prepare("SELECT SUM(amount) as total FROM payments WHERE shop_id = ?").get(shop.id) as any;
      
      return {
        ...shop,
        stockValue: stockValue.value || 0,
        totalSales: totalSales.total || 0,
        totalProfit: totalProfit.profit || 0,
        totalPayouts: totalPayouts.total || 0
      };
    });

    const globalStats = {
      totalStockValue: stats.reduce((acc, s) => acc + s.stockValue, 0),
      totalProfit: stats.reduce((acc, s) => acc + s.totalProfit, 0),
      totalPayouts: stats.reduce((acc, s) => acc + s.totalPayouts, 0),
      shopStats: stats
    };

    res.json(globalStats);
  });

  // Payouts API
  app.get("/api/payments/:shopId", (req, res) => {
    const payments = db.prepare(`
      SELECT * FROM payments WHERE shop_id = ? ORDER BY date DESC
    `).all(req.params.shopId) as any[];

    const paymentsWithItems = payments.map(pay => {
      const items = db.prepare(`
        SELECT pi.*, p.name as product_name, p.brand as product_brand
        FROM payment_items pi
        JOIN products p ON pi.product_id = p.id
        WHERE pi.payment_id = ?
      `).all(pay.id);
      return { ...pay, items };
    });

    res.json(paymentsWithItems);
  });

  app.post("/api/payments", (req, res) => {
    const { shop_id, items, amount, notes } = req.body;
    const date = new Date().toISOString();
    
    const transaction = db.transaction(() => {
      const result = db.prepare("INSERT INTO payments (shop_id, amount, date, notes) VALUES (?, ?, ?, ?)")
        .run(shop_id, amount, date, notes);
      const paymentId = result.lastInsertRowid;
      
      if (items && Array.isArray(items)) {
        items.forEach((item: any) => {
          if (item.product_id && item.quantity) {
            // Record item settlement
            db.prepare("INSERT INTO payment_items (payment_id, product_id, quantity, amount, source) VALUES (?, ?, ?, ?, ?)")
              .run(paymentId, item.product_id, item.quantity, item.amount, item.source || 'total');

            // Reduce settled_stock on payout
            const qty = item.quantity;
            const source = item.source || 'total';
            if (source === 'agent') {
              db.prepare("UPDATE products SET settled_agent_stock = settled_agent_stock - ?, settled_stock = settled_stock - ? WHERE id = ?").run(qty, qty, item.product_id);
            } else if (source === 'rfo') {
              db.prepare("UPDATE products SET settled_rfo_stock = settled_rfo_stock - ?, settled_stock = settled_stock - ? WHERE id = ?").run(qty, qty, item.product_id);
            } else {
              db.prepare("UPDATE products SET settled_stock = settled_stock - ? WHERE id = ?").run(qty, item.product_id);
            }
          }
        });
      }
      return paymentId;
    });

    const id = transaction();
    // Fetch the full payment with items for the receipt
    const payment = db.prepare("SELECT * FROM payments WHERE id = ?").get(id) as any;
    const paymentItems = db.prepare(`
      SELECT pi.*, p.name as product_name, p.brand as product_brand
      FROM payment_items pi
      JOIN products p ON pi.product_id = p.id
      WHERE pi.payment_id = ?
    `).all(id);
    
    res.json({ ...payment, items: paymentItems });
  });

  app.get("/api/reports/payout-summary/:shopId", (req, res) => {
    const shopId = req.params.shopId;
    const today = new Date().toISOString().split('T')[0];
    const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

    const totalRevenue = db.prepare("SELECT SUM(total_amount) as total FROM sales WHERE shop_id = ?").get(shopId) as any;
    const totalPayouts = db.prepare("SELECT SUM(amount) as total FROM payments WHERE shop_id = ?").get(shopId) as any;
    const totalProfit = db.prepare("SELECT SUM(profit) as total FROM sales WHERE shop_id = ?").get(shopId) as any;
    
    const dailySales = db.prepare("SELECT SUM(total_amount) as total FROM sales WHERE shop_id = ? AND date LIKE ?").get(shopId, `${today}%`) as any;
    const monthlySales = db.prepare("SELECT SUM(total_amount) as total FROM sales WHERE shop_id = ? AND date >= ?").get(shopId, firstDayOfMonth) as any;
    const monthlyPayouts = db.prepare("SELECT SUM(amount) as total FROM payments WHERE shop_id = ? AND date >= ?").get(shopId, firstDayOfMonth) as any;
    
    const stockValue = db.prepare("SELECT SUM(settled_stock * retail_price) as value FROM products WHERE shop_id = ?").get(shopId) as any;

    // Auto Sales Payout Calculation
    const products = db.prepare("SELECT * FROM products WHERE shop_id = ?").all(shopId) as any[];
    const autoPayoutBreakdown = products.map(p => {
      const qtySold = Math.max(0, p.settled_stock - p.stock);
      const rate = p.payout_rate || p.wholesale_price;
      return {
        product_id: p.id,
        name: p.name,
        brand: p.brand,
        opening_stock: p.settled_stock,
        current_stock: p.stock,
        quantity_sold: qtySold,
        rate: rate,
        total_amount: qtySold * rate
      };
    }).filter(item => item.quantity_sold > 0);

    const totalAutoPayout = autoPayoutBreakdown.reduce((acc, item) => acc + item.total_amount, 0);

    // Get source-wise summary
    const sources = ['total', 'agent', 'rfo'];
    const sourceSummary = sources.map(source => {
      const sold = db.prepare("SELECT SUM(quantity) as qty, SUM(total_amount) as amount, SUM(profit) as profit FROM sales WHERE shop_id = ? AND sale_source = ?").get(shopId, source) as any;
      const paid = db.prepare(`
        SELECT SUM(pi.quantity) as qty, SUM(pi.amount) as amount 
        FROM payment_items pi 
        JOIN payments pay ON pi.payment_id = pay.id 
        WHERE pay.shop_id = ? AND pi.source = ?
      `).get(shopId, source) as any;
      
      return {
        source,
        soldQty: sold.qty || 0,
        soldAmount: sold.amount || 0,
        soldProfit: sold.profit || 0,
        paidQty: paid.qty || 0,
        paidAmount: paid.amount || 0,
        dueQty: Math.max(0, (sold.qty || 0) - (paid.qty || 0)),
        dueAmount: Math.max(0, (sold.amount || 0) - (paid.amount || 0))
      };
    });

    // Get sales summary with paid out quantities for product selection
    const salesSummary = db.prepare(`
      SELECT 
        p.id as product_id, 
        p.name as product_name, 
        p.brand as product_brand,
        p.retail_price,
        p.wholesale_price,
        s.sale_source,
        SUM(s.total_amount) as sale_total_amount,
        SUM(s.quantity) as total_sold_quantity,
        (SELECT SUM(pi.quantity) FROM payment_items pi JOIN payments pay ON pi.payment_id = pay.id WHERE pi.product_id = p.id AND pi.source = s.sale_source AND pay.shop_id = ?) as total_paid_quantity
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE s.shop_id = ?
      GROUP BY p.id, s.sale_source
    `).all(shopId, shopId) as any[];

    const availableProfit = salesSummary.reduce((acc, s) => {
      const unpaidQty = Math.max(0, s.total_sold_quantity - (s.total_paid_quantity || 0));
      return acc + (unpaidQty * (s.retail_price - s.wholesale_price));
    }, 0);

    const totalUnpaidAmount = sourceSummary.reduce((acc, s) => acc + s.dueAmount, 0);

    res.json({
      salesSummary,
      sourceSummary,
      autoPayoutBreakdown,
      totalAutoPayout,
      totalRevenue: totalRevenue.total || 0,
      totalPayouts: totalPayouts.total || 0,
      totalProfit: totalProfit.total || 0,
      dailySales: dailySales.total || 0,
      monthlySales: monthlySales.total || 0,
      monthlyPayouts: monthlyPayouts.total || 0,
      stockValue: stockValue.value || 0,
      balance: (totalRevenue.total || 0) - (totalPayouts.total || 0),
      availableProfit,
      totalUnpaidAmount
    });
  });

  // Excel Export API
  app.get("/api/reports/export/:shopId", (req, res) => {
    const { shopId } = req.params;
    const { type } = req.query; // 'daily' or 'lifetime'

    let query = `
      SELECT s.date, p.name as product_name, s.quantity, s.total_amount, s.profit, s.is_credit, s.customer_name
      FROM sales s
      JOIN products p ON s.product_id = p.id
    `;
    
    const params: any[] = [];
    if (shopId !== 'all') {
      query += ` WHERE s.shop_id = ?`;
      params.push(shopId);
    } else {
      query += ` WHERE 1=1`;
    }

    if (type === 'daily') {
      const today = new Date().toISOString().split('T')[0];
      query += ` AND s.date LIKE '${today}%'`;
    }

    const data = db.prepare(query).all(...params);
    
    const wb = xlsx.utils.book_new();
    const ws = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(wb, ws, "Report");
    
    const buf = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
    
    res.setHeader('Content-Disposition', `attachment; filename=report_${type}_${shopId}.xlsx`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buf);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  // Automatic Weekly Backup (every 7 days)
setInterval(async () => {
  console.log("Starting automatic weekly backup...");
  try {
    const shops = db.prepare("SELECT id FROM shops").all() as { id: number }[];
    for (const shop of shops) {
      // In a real app, we might email these or save to a specific backup folder
      // For now, we just log that the backup process is running
      console.log(`Auto-backup triggered for shop ${shop.id}`);
    }
  } catch (error) {
    console.error("Auto-backup failed:", error);
  }
}, 7 * 24 * 60 * 60 * 1000);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
