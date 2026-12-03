import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import api from "../api/axios.js";
import {MapContainer,TileLayer,Marker,Popup} from "react-leaflet";
function HotelMap({ hotel, userLocation }) {
    const hotelPosition = [
        Number(hotel.latitude),
        Number(hotel.longitude)
    ];
    const userPosition = userLocation
        ? [userLocation.latitude, userLocation.longitude]
        : null;

    return (
        <MapContainer
            center={[11.0168, 76.9558]}
            zoom={12}
            minZoom={11}
            maxZoom={16}
            maxBounds={[
                [10.85, 76.75],
                [11.25, 77.15]
            ]}
            maxBoundsViscosity={1.0}
            scrollWheelZoom={true}
            style={{ height: "400px", width: "100%" }}
        >

            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker position={hotelPosition}>
                <Popup>
                    {hotel.title}
                </Popup>
            </Marker>

            {userPosition && (
                <Marker position={userPosition}>
                    <Popup>
                        Your current location
                    </Popup>
                </Marker>
            )}

        </MapContainer>
    );
}


function HotelDetails() {

    const { id } = useParams();

    const [hotel, setHotel] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [userLocation, setUserLocation] = useState(null);
    const [locationError, setLocationError] = useState("");

    useEffect(() => {

        const fetchHotelDetails = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await api.get(`/hotels/${id}`);

                const hotelData = response.data.hotel ?? response.data;

                setHotel(hotelData);

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Unable to fetch hotel details."
                );

            } finally {

                setLoading(false);

            }
        };

        fetchHotelDetails();

    }, [id]);


    const getCurrentLocation = () => {

        if (!navigator.geolocation) {

            setLocationError(
                "Geolocation is not supported by your browser."
            );

            return;
        }

        navigator.geolocation.getCurrentPosition(

            (position) => {

                setUserLocation({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });

                setLocationError("");

            },

            (error) => {

                setLocationError(error.message);

            }

        );
    };


    if (loading) {
        return <p>Loading hotel details...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!hotel) {
        return <p>Hotel not found.</p>;
    }


    return (

        <main className="hotel-details-container">

            <Helmet>
                <title>
                    {hotel.title} | Hotel Management System
                </title>

                <meta
                    name="description"
                    content={hotel.description.slice(0, 155)}
                />
            </Helmet>

            <Link to="/" className="back-button">
                ← Back to Hotels
            </Link>

            <div className="hotel-details-card">

                <img
                    src={`http://localhost:5000${hotel.image}`}
                    alt={hotel.title}
                    className="details-image"
                />

                <div className="hotel-details-info">

                    <h1>{hotel.title}</h1>

                    <p>{hotel.description}</p>

                    <h2>Price: ₹{hotel.price}</h2>

                    <p>
                        <strong>Latitude:</strong> {hotel.latitude}
                    </p>

                    <p>
                        <strong>Longitude:</strong> {hotel.longitude}
                    </p>

                    <Link
                        to={`/edit-hotel/${hotel.id}`}
                        className="edit-button"
                    >
                        Edit Hotel
                    </Link>

                </div>

            </div>

            <section className="hotel-map-section">

                <h2>Hotel Location - Coimbatore</h2>

                <button
                    type="button"
                    onClick={getCurrentLocation}
                >
                    Get My Current Location
                </button>

                {locationError && (
                    <p className="form-error">
                        {locationError}
                    </p>
                )}

                <HotelMap
                    hotel={hotel}
                    userLocation={userLocation}
                />

            </section>

        </main>

    );
}

export default HotelDetails;
