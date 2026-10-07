import bcrypt from "bcrypt";
import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  await db.query(`
    INSERT INTO products (title, description, price)
    VALUES
      ('Laptop', 'A powerful laptop for everyday use.', 899.99),
      ('Headphones', 'Wireless headphones with noise cancellation.', 149.99),
      ('Keyboard', 'Mechanical keyboard with RGB lighting.', 79.99),
      ('Mouse', 'Wireless ergonomic computer mouse.', 39.99),
      ('Monitor', '27-inch high-resolution monitor.', 299.99),
      ('Webcam', '1080p webcam for video calls.', 69.99),
      ('USB Cable', 'Durable USB-C charging cable.', 14.99),
      ('Microphone', 'USB microphone for recording and streaming.', 99.99),
      ('Desk Lamp', 'Adjustable LED desk lamp.', 34.99),
      ('Phone Stand', 'Adjustable stand for smartphones.', 24.99);
  `);

  const hashedPassword = await bcrypt.hash("password123", 10);

  const {
    rows: [user],
  } = await db.query(
    `
      INSERT INTO users (username, password)
      VALUES ($1, $2)
      RETURNING *;
    `,
    ["simon", hashedPassword]
  );

  const {
    rows: [order],
  } = await db.query(
    `
      INSERT INTO orders (date, note, user_id)
      VALUES ($1, $2, $3)
      RETURNING *;
    `,
    ["2026-10-07", "First market order", user.id]
  );

  await db.query(
    `
      INSERT INTO orders_products (order_id, product_id, quantity)
      VALUES
        ($1, 1, 1),
        ($1, 2, 2),
        ($1, 3, 1),
        ($1, 4, 1),
        ($1, 5, 1);
    `,
    [order.id]
  );
}
