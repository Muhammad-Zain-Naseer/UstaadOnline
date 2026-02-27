import React, { useState, useEffect } from "react";
import { FaSearch, FaGraduationCap } from "react-icons/fa";
import { Link } from "react-router-dom";
import logo from './ustaadonlinelogo.png';

const PublicBrowseTutors = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [tutors, setTutors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const API_URL = import.meta.env.VITE_API_URL;

    useEffect(() => {
        const fetchTutors = async () => {
            setLoading(true);
            try {
                let url = `${API_URL}/public/tutors`;
                if (searchQuery) {
                    const params = new URLSearchParams();
                    params.append("query", searchQuery);
                    url = `${url}?${params.toString()}`;
                }

                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error("Failed to fetch tutors");
                }

                const data = await response.json();
                setTutors(data);
                setError(null);
            } catch (error) {
                console.error("Error fetching tutors:", error);
                setError("Failed to load tutors. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchTutors();
    }, [searchQuery]);

    const highlightText = (text, query) => {
        if (!query) return text;
        const regex = new RegExp(`(${query})`, "gi");
        return text.split(regex).map((part, index) =>
            part.toLowerCase() === query.toLowerCase() ? (
                <span key={index} className="bg-yellow-100">{part}</span>
            ) : (
                part
            )
        );
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm">
                <div className="max-w-6xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center">
                            <Link to="/" className="flex items-center">
                                <img src={logo} alt="UstaadOnline Logo" className="h-10 w-10 mr-2" />
                                <span className="text-3xl font-bold text-indigo-700">UstaadOnline</span>
                            </Link>
                        </div>

                        <div className="flex items-center space-x-4">
                            <Link to="/login" className="text-gray-700 hover:text-indigo-700">Login</Link>
                            <Link to="/signup" className="bg-indigo-700 text-white px-4 py-2 rounded-md hover:bg-indigo-800 transition duration-200">Sign Up</Link>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Browse Our Expert Tutors</h1>
                    <p className="text-gray-600 mt-2">
                        Find qualified tutors in your subject area. Sign up to book sessions and view detailed profiles.
                    </p>
                </div>

                <div className="mb-8">
                    <div className="bg-white flex items-center rounded-lg shadow-sm border border-gray-200 px-4 py-3 max-w-xl mx-auto">
                        <FaSearch className="text-gray-400 mr-3" />
                        <input
                            type="text"
                            placeholder="Search by name or subject..."
                            className="flex-1 outline-none text-gray-700"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {loading && (
                    <div className="text-center py-10">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-indigo-500 border-t-transparent"></div>
                        <p className="mt-2 text-gray-600">Loading tutors...</p>
                    </div>
                )}

                {error && (
                    <div className="text-center py-10">
                        <p className="text-red-500">{error}</p>
                    </div>
                )}

                {!loading && !error && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tutors.length > 0 ? (
                            tutors.map((tutor) => (
                                <div
                                    key={tutor.user_id}
                                    className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100"
                                >
                                    <div className="p-6">
                                        <div className="flex items-center mb-4">
                                            <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xl font-semibold mr-3">
                                                {tutor.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-lg text-gray-800">
                                                    {highlightText(tutor.name, searchQuery)}
                                                </h3>
                                            </div>
                                        </div>

                                        <div className="mb-4">
                                            <h4 className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">
                                                Subjects
                                            </h4>
                                            <p className="text-gray-700">
                                                {highlightText(tutor.subjects, searchQuery)}
                                            </p>
                                        </div>


                                        <div className="pt-2 border-t border-gray-100 mt-auto">
                                            <div className="flex flex-col gap-2">
                                                <Link
                                                    to="/login"
                                                    className="bg-indigo-600 text-white text-center py-2 px-4 rounded hover:bg-indigo-700 transition w-full"
                                                >
                                                    Login to Book Session
                                                </Link>
                                                <Link
                                                    to="/signup"
                                                    className="text-indigo-600 hover:text-indigo-800 text-center text-sm"
                                                >
                                                    Don't have an account? Sign up
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-3 text-center py-10">
                                <p className="text-gray-500">No tutors found matching your search criteria.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12 mt-16">
                <div className="max-w-4xl mx-auto text-center px-4">
                    <h2 className="text-2xl md:text-3xl font-bold mb-4">Ready to Start Learning?</h2>
                    <p className="text-lg mb-8 text-blue-100 max-w-2xl mx-auto">
                        Create an account to book sessions with our expert tutors and track your progress.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            to="/signup"
                            className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-md font-semibold transition duration-200"
                        >
                            Sign Up Now
                        </Link>
                    </div>
                </div>
            </div>

            <footer className="bg-gray-800 text-gray-300">
                <div className="max-w-6xl mx-auto px-6 py-12">
                    <div className="grid md:grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-white text-lg font-semibold mb-4">UstaadOnline</h3>
                            <p className="text-sm">
                                Connecting students with expert tutors to achieve academic excellence together.
                            </p>
                        </div>
                        <div>
                            <h4 className="text-white font-medium mb-4">Quick Links</h4>
                            <ul className="space-y-2 text-sm">
                                <li><Link to="/" className="hover:text-white">Home</Link></li>
                                <li><Link to="/tutors" className="hover:text-white">Find Tutors</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
                        <p className="text-sm">© 2025 UstaadOnline. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default PublicBrowseTutors;