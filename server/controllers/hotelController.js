import { pool } from "../config/db.js";
import { unlink } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
export const createHotel = async (req, res) => {
    try {
        const {
            title,
            description,
            latitude,
            longitude,
            price
        } = req.body;

        const image = req.file;

        if (!title || !description || !latitude ||
            !longitude || !price || !image) {
            return res.status(400).json({
                message: "All fields and an image are required"
            });
        }

        const lat = Number(latitude);
        const lon = Number(longitude);
        const hotelPrice = Number(price);

        if (
            !title?.trim() ||
    !description?.trim() ||
    latitude === undefined ||
    longitude === undefined ||
    price === undefined ||
    latitude === "" ||
    longitude === "" ||
    price === "" ||
    !image
        ) {
            return res.status(400).json({
                message: "All fields and an image are required"
            });
        }

        if (lat < -90 || lat > 90) {
            return res.status(400).json({
                message: "Latitude must be between -90 and 90"
            });
        }

        if (lon < -180 || lon > 180) {
            return res.status(400).json({
                message: "Longitude must be between -180 and 180"
            });
        }

        if (hotelPrice <= 0) {
            return res.status(400).json({
                message: "Price must be greater than zero"
            });
        }

        const imagePath = `/uploads/${image.filename}`;

        const result = await pool.query(
            `INSERT INTO hotels
            (image, title, description, latitude, longitude, price)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                imagePath,
                title.trim(),
                description.trim(),
                lat,
                lon,
                hotelPrice
            ]
        );

        res.status(201).json({
            message: "Hotel created successfully!",
            hotel: result.rows[0]
        });

    } catch (error) {
        console.error("Error creating hotel:", error.message);

        res.status(500).json({
            message: "Failed to create hotel"
        });
    }
};


export const getHotels = async (req, res) => {
    try {
        const {
            search,
            minPrice,
            maxPrice,
            limit = 6,
            offset = 0
        } = req.query;

        const conditions = [];
        const values = [];

        if (search && search.trim() !== "") {
            values.push(`%${search.trim()}%`);
            conditions.push(`title ILIKE $${values.length}`);
        }

        if (minPrice !== undefined && minPrice !== "") {
            const min = Number(minPrice);

            if (!Number.isFinite(min) || min < 0) {
                return res.status(400).json({
                    message: "Invalid minimum price"
                });
            }

            values.push(min);
            conditions.push(`price >= $${values.length}`);
        }

        if (maxPrice !== undefined && maxPrice !== "") {
            const max = Number(maxPrice);

            if (!Number.isFinite(max) || max < 0) {
                return res.status(400).json({
                    message: "Invalid maximum price"
                });
            }

            values.push(max);
            conditions.push(`price <= $${values.length}`);
        }

        if (
            minPrice !== undefined &&
            minPrice !== "" &&
            maxPrice !== undefined &&
            maxPrice !== "" &&
            Number(minPrice) > Number(maxPrice)
        ) {
            return res.status(400).json({
                message: "Minimum price cannot exceed maximum price"
            });
        }

        const pageLimit = Number(limit);
        const pageOffset = Number(offset);

        if (
            !Number.isInteger(pageLimit) ||
            pageLimit < 1 ||
            pageLimit > 100 ||
            !Number.isInteger(pageOffset) ||
            pageOffset < 0
        ) {
            return res.status(400).json({
                message: "Invalid pagination values"
            });
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        const countQuery = `
            SELECT COUNT(*) 
            FROM hotels
            ${whereClause}
        `;

        const countResult = await pool.query(
            countQuery,
            values
        );

        const totalHotels = Number(countResult.rows[0].count);

        const dataValues = [...values];

        dataValues.push(pageLimit);
        const limitPosition = dataValues.length;

        dataValues.push(pageOffset);
        const offsetPosition = dataValues.length;

        const hotelsQuery = `
            SELECT *
            FROM hotels
            ${whereClause}
            ORDER BY id DESC
            LIMIT $${limitPosition}
            OFFSET $${offsetPosition}
        `;

        const hotelsResult = await pool.query(
            hotelsQuery,
            dataValues
        );

        return res.status(200).json({
            totalHotels,
            limit: pageLimit,
            offset: pageOffset,
            hotels: hotelsResult.rows
        });

    } catch (error) {
        console.error("Get hotels error:", error);

        return res.status(500).json({
            message: "Failed to fetch hotels"
        });
    }
};


export const updateHotel = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            latitude,
            longitude,
            price
        } = req.body;

        if (
            !title?.trim() ||
            !description?.trim() ||
            latitude === undefined ||
            longitude === undefined ||
            price === undefined ||
            latitude === "" ||
            longitude === "" ||
            price === ""
        ) {
            return res.status(400).json({
                message: "All hotel details are required"
            });
        }

        const lat = Number(latitude);
        const lon = Number(longitude);
        const hotelPrice = Number(price);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            !Number.isFinite(hotelPrice)
        ) {
            return res.status(400).json({
                message: "Invalid numeric values"
            });
        }

        if (lat < -90 || lat > 90) {
            return res.status(400).json({
                message: "Invalid latitude"
            });
        }

        if (lon < -180 || lon > 180) {
            return res.status(400).json({
                message: "Invalid longitude"
            });
        }

        if (hotelPrice <= 0) {
            return res.status(400).json({
                message: "Price must be greater than zero"
            });
        }

        const existingHotel = await pool.query(
            "SELECT * FROM hotels WHERE id = $1",
            [id]
        );

        if (existingHotel.rows.length === 0) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        const imagePath = req.file
            ? `/uploads/${req.file.filename}`
            : existingHotel.rows[0].image;

        const result = await pool.query(
            `UPDATE hotels
             SET image = $1,
                 title = $2,
                 description = $3,
                 latitude = $4,
                 longitude = $5,
                 price = $6
             WHERE id = $7
             RETURNING *`,
            [
                imagePath,
                title.trim(),
                description.trim(),
                lat,
                lon,
                hotelPrice,
                id
            ]
        );

        res.status(200).json({
            message: "Hotel updated successfully!",
            hotel: result.rows[0]
        });

    } catch (error) {
        console.error("Error updating hotel:", error.message);

        res.status(500).json({
            message: "Failed to update hotel"
        });
    }
};
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const deleteHotel = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid hotel ID"
            });
        }

        const existingHotel = await pool.query(
            "SELECT * FROM hotels WHERE id = $1",
            [id]
        );

        if (existingHotel.rows.length === 0) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        await pool.query(
            "DELETE FROM hotels WHERE id = $1",
            [id]
        );

        const imageName = path.basename(existingHotel.rows[0].image);

        const imagePath = path.resolve(
            __dirname,
            "../uploads",
            imageName
        );

        try {
            await unlink(imagePath);
        } catch (error) {
            if (error.code !== "ENOENT") {
                console.error("Image deletion failed:", error.message);
            }
        }

        res.status(200).json({
            message: "Hotel deleted successfully!"
        });

    } catch (error) {
        console.error("Error deleting hotel:", error.message);

        res.status(500).json({
            message: "Failed to delete hotel"
        });
    }
};
export const getHotelById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid hotel ID"
            });
        }

        const result = await pool.query(
            "SELECT * FROM hotels WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        res.status(200).json({
            message: "Hotel retrieved successfully",
            hotel: result.rows[0]
        });

    } catch (error) {
        console.error("Error fetching hotel:", error.message);

        res.status(500).json({
            message: "Failed to fetch hotel"
        });
    }
};