import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Helmet } from "react-helmet-async";
import { fetchHotels } from "../features/hotels/hotelSlice.js";
import HotelCard from "../components/HotelCard.jsx";
import { Link } from "react-router-dom";
function HotelList() {

    const dispatch = useDispatch();

    const { hotels, totalHotels, loading, error } = useSelector(
        (state) => state.hotels
    );

    const [search, setSearch] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [page, setPage] = useState(1);
    const limit = 6;

    useEffect(() => {

        const params = {
            limit: limit,
            offset: (page - 1) * limit
        };

        if (search.trim()) {
            params.search = search.trim();
        }

        if (minPrice !== "") {
            params.minPrice = minPrice;
        }

        if (maxPrice !== "") {
            params.maxPrice = maxPrice;
        }

        dispatch(fetchHotels(params));

    }, [dispatch, page]);

    const handleSearch = (event) => {
        event.preventDefault();

        setPage(1);

        const params = {
            limit: limit,
            offset: 0
        };

        if (search.trim()) {
            params.search = search.trim();
        }

        if (minPrice !== "") {
            params.minPrice = minPrice;
        }

        if (maxPrice !== "") {
            params.maxPrice = maxPrice;
        }

        dispatch(fetchHotels(params));
    };

    const handleReset = () => {
        setSearch("");
        setMinPrice("");
        setMaxPrice("");
        setPage(1);

        dispatch(fetchHotels({
            limit: limit,
            offset: 0
        }));
    };

    const totalPages = Math.ceil(totalHotels / limit);

    return (
        <main className="hotel-list-container">

            <h1>Hotel Listing</h1>
                <div className="add-hotel-section">
                    <Link to="/add-hotel" className="add-hotel-button">
                        + Add Hotel
                    </Link>
                </div>
            <form
                className="filter-section"
                onSubmit={handleSearch}
            >

                <input
                    type="text"
                    placeholder="Search hotel by title"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />

                <input
                    type="number"
                    placeholder="Minimum price"
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                    min="0"
                />

                <input
                    type="number"
                    placeholder="Maximum price"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                    min="0"
                />

                <button type="submit">
                    Search / Filter
                </button>

                <button type="button" onClick={handleReset}>
                    Reset
                </button>

            </form>

            {loading ? (

                <p>Loading hotels...</p>

            ) : error ? (

                <p>Error: {error}</p>

            ) : hotels.length === 0 ? (

                <p>No hotels found.</p>

            ) : (

                <>
                    <div className="hotel-grid">

                        {hotels.map((hotel) => (
                            <HotelCard
                                key={hotel.id}
                                hotel={hotel}
                            />
                        ))}

                    </div>

                    {/* Pagination */}
                    <div className="pagination">

                        <button
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                        >
                            Previous
                        </button>

                        <span>
                            Page {page} of {totalPages}
                        </span>

                        <button
                            disabled={page >= totalPages}
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                        </button>

                    </div>
                </>

            )}
            <Helmet>
                 <title>Hotels | Hotel Management System</title>
                 <meta
                    name="description"
                    content="Browse hotels and explore hotel information."
                />
            </Helmet>
        </main>
    );  
}

export default HotelList;
