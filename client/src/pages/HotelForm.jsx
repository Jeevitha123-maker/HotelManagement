import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios.js";
import { Helmet } from "react-helmet-async";
function HotelForm() {

    const navigate = useNavigate();
    const { id } = useParams();

    const isEditMode = Boolean(id);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        latitude: "",
        longitude: "",
        price: "",
        image: null
    });

    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (!isEditMode) return;

        const fetchHotel = async () => {
            try {
                setLoading(true);

                const response = await api.get(`/hotels/${id}`);

                const hotel = response.data.hotel ?? response.data;

                setFormData({
                    title: hotel.title,
                    description: hotel.description,
                    latitude: hotel.latitude,
                    longitude: hotel.longitude,
                    price: hotel.price,
                    image: null
                });

                if (hotel.image) {
                    setPreview(
                        `http://localhost:5000${hotel.image}`
                    );
                }

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load hotel details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchHotel();

    }, [id, isEditMode]);
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };
    const handleImageChange = (event) => {

        const file = event.target.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WEBP images are allowed!");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must not exceed 5 MB!");
            event.target.value = "";
            return;
        }

        setError("");

        setFormData((previous) => ({
            ...previous,
            image: file
        }));

        setPreview(URL.createObjectURL(file));
    };
    const validateForm = () => {

        if (!formData.title.trim()) {
            return "Hotel title is required!";
        }

        if (!formData.description.trim()) {
            return "Description is required!";
        }

        if (formData.latitude === "" || formData.longitude === "") {
            return "Latitude and longitude are required!";
        }

        const latitude = Number(formData.latitude);
        const longitude = Number(formData.longitude);
        const price = Number(formData.price);

        if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
            return "Invalid latitude!";
        }

        if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
            return "Invalid longitude!";
        }

        if (formData.price === "" || !Number.isFinite(price) || price <= 0) {
            return "Price must be greater than zero!";
        }

        if (!isEditMode && !formData.image) {
            return "Please select a hotel image!";
        }

        return "";
    };

    const handleSubmit = async (event) => {

        event.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        const data = new FormData();

        data.append("title", formData.title.trim());
        data.append("description", formData.description.trim());
        data.append("latitude", formData.latitude);
        data.append("longitude", formData.longitude);
        data.append("price", formData.price);

        if (formData.image) {
            data.append("image", formData.image);
        }

        try {

            setLoading(true);
            setError("");

            if (isEditMode) {
                await api.put(`/hotels/${id}`, data);
                alert("Hotel updated successfully!");
            } else {
                await api.post("/hotels", data);
                alert("Hotel added successfully!");
            }

            navigate("/");

        } catch (error) {

            setError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Unable to save hotel details."
            );

        } finally {
            setLoading(false);
        }
    };

    if (loading && isEditMode && !formData.title) {
        return <p>Loading hotel details...</p>;
    }

    return (
        <main className="hotel-form-container">

            <h1>{isEditMode ? "Edit Hotel" : "Add Hotel"}</h1>

            <form
                className="hotel-form"
                onSubmit={handleSubmit}
            >

                <div className="form-group">
                    <label>Hotel Title</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        maxLength="150"
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Latitude</label>
                    <input
                        type="number"
                        name="latitude"
                        value={formData.latitude}
                        onChange={handleChange}
                        min="-90"
                        max="90"
                        step="any"
                    />
                </div>

                <div className="form-group">
                    <label>Longitude</label>
                    <input
                        type="number"
                        name="longitude"
                        value={formData.longitude}
                        onChange={handleChange}
                        min="-180"
                        max="180"
                        step="any"
                    />
                </div>

                <div className="form-group">
                    <label>Price</label>
                    <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        min="0.01"
                        step="0.01"
                    />
                </div>

                <div className="form-group">
                    <label>Hotel Image</label>
                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                    />
                </div>

                {preview && (
                    <img
                        src={preview}
                        alt="Hotel preview"
                        className="image-preview"
                    />
                )}

                {error && (
                    <p className="form-error">{error}</p>
                )}

                <button type="submit" disabled={loading}>
                    {loading
                        ? "Saving..."
                        : isEditMode
                            ? "Update Hotel"
                            : "Save Hotel"}
                </button>

            </form>
            <Helmet>
    <title>
        {isEditMode ? "Edit Hotel" : "Add Hotel"} | Hotel Management System
    </title>
    <meta
        name="description"
        content="Add or update hotel information."
    />
</Helmet>
        </main>
    );
}

export default HotelForm;
