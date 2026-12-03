
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "./config/db.js";
import hotelRoutes from "./routes/hotelRoutes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());


app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);


app.use("/api/hotels", hotelRoutes);

const PORT = process.env.PORT || 5000;


pool.query("SELECT NOW()")
    .then((result) => {
        console.log("PostgreSQL connected successfully!");
        console.log("Database time:", result.rows[0].now);
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
    });


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
