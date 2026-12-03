
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import { fetchHotels } from "../features/hotels/hotelSlice.js";

function HotelCard({ hotel }) {

    const dispatch = useDispatch();

    const handleDelete = async () => {

        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${hotel.title}?`
        );

        if (!confirmDelete) return;

        try {

            await api.delete(`/hotels/${hotel.id}`);

            alert("Hotel deleted successfully!");

            dispatch(fetchHotels());

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Failed to delete hotel!"
            );

        }
    };

    return (
        <article className="hotel-card">

            <img
                src={`http://localhost:5000${hotel.image}`}
                alt={hotel.title}
                className="hotel-image"
            />

            <div className="hotel-info">

                <h2>{hotel.title}</h2>

                <p>{hotel.description}</p>

                <h3>₹{hotel.price}</h3>

                <div className="hotel-actions">
                      <Link
                        to={`/hotel/${hotel.id}`}
                        className="details-button"
                    >
                        View Details
                    </Link>


                    <Link
                        to={`/edit-hotel/${hotel.id}`}
                        className="edit-button"
                    >
                        Edit
                    </Link>

                    <button
                        className="delete-button"
                        onClick={handleDelete}
                    >
                        Delete
                    </button>

                </div>

            </div>

        </article>
    );
}

export default HotelCard;
