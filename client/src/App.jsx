import { BrowserRouter, Routes, Route } from "react-router-dom";

import HotelList from "./pages/HotelList.jsx";
import HotelForm from "./pages/HotelForm.jsx";
import HotelDetails from "./pages/HotelDetails.jsx";
import NotFound from "./pages/NotFound.jsx";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HotelList />} />

                <Route path="/add-hotel" element={<HotelForm />} />

                <Route path="/edit-hotel/:id" element={<HotelForm />} />

                <Route path="/hotel/:id" element={<HotelDetails />} />

                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;