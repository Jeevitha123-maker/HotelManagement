import express from "express";
import { upload } from "../middleware/upload.js";

import {
    createHotel,
    getHotels,
    getHotelById,
    updateHotel,
    deleteHotel
} from "../controllers/hotelController.js";

const router = express.Router();

router.get("/", getHotels);

router.post("/", upload.single("image"), createHotel);

router.put("/:id", upload.single("image"), updateHotel);

router.delete("/:id", deleteHotel);
router.get("/:id", getHotelById);
export default router;