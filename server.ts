import express from "express";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Supabase Admin Client
const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE || ""
);

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Example API route to handle order creation and stock update atomically
app.post("/api/orders", async (req, res) => {
  const { orderData, items } = req.body;

  try {
    // 1. Create Order
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert([orderData])
      .select()
      .single();

    if (orderError) throw orderError;

    // 2. Create Order Items
    for (const item of items) {
      const { error: itemError } = await supabaseAdmin
        .from("order_items")
        .insert([{
          order_id: order.id,
          product_id: item.id,
          quantity: item.quantity,
          price_at_time: item.price
        }]);
      
      if (itemError) throw itemError;
    }

    res.status(201).json(order);
  } catch (error: any) {
    console.error("Order creation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Vite middleware for development
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupVite();
